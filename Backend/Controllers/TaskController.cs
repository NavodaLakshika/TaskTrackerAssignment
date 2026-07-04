using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using TaskTracker.API.Data;
using TaskTracker.API.DTOs;
using TaskTracker.API.Models;
using TaskTracker.API.Hubs;

namespace TaskTracker.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class TaskController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IHubContext<TaskHub> _hubContext;

    public TaskController(AppDbContext context, IHubContext<TaskHub> hubContext)
    {
        _context = context;
        _hubContext = hubContext;
    }

    [HttpPost]
    public async Task<IActionResult> CreateTask([FromBody] TaskCreateRequest request)
    {
        var userId = int.Parse(User.FindFirstValue("id")!);

        var task = new TaskItem
        {
            Title = request.Title,
            Description = request.Description,
            DueDate = request.DueDate,
            UserId = userId,
            Status = "Pending"
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var response = MapToResponse(task, User.Identity!.Name!);
        await _hubContext.Clients.All.SendAsync("TaskCreated", response);

        return CreatedAtAction(nameof(GetTask), new { id = task.Id }, response);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetTask(int id)
    {
        var task = await _context.Tasks.Include(t => t.User).FirstOrDefaultAsync(t => t.Id == id);
        
        if (task == null)
            return NotFound(new { message = "Task not found." });

        if (!IsAdmin() && task.UserId != GetCurrentUserId())
            return Forbid();

        return Ok(MapToResponse(task, task.User!.Username));
    }

    [HttpGet]
    public async Task<IActionResult> GetTasks([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string? status = null, [FromQuery] int? ownerId = null)
    {
        var query = _context.Tasks.Include(t => t.User).AsQueryable();

        // Role-based filtering
        if (!IsAdmin())
        {
            query = query.Where(t => t.UserId == GetCurrentUserId());
        }
        else if (ownerId.HasValue)
        {
            query = query.Where(t => t.UserId == ownerId.Value);
        }

        // Status filtering
        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(t => t.Status == status);
        }

        var totalCount = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        var tasks = await query
            .OrderByDescending(t => t.DueDate)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var response = new PaginatedResponse<TaskResponse>
        {
            TotalCount = totalCount,
            PageSize = pageSize,
            CurrentPage = page,
            TotalPages = totalPages,
            Items = tasks.Select(t => MapToResponse(t, t.User!.Username))
        };

        return Ok(response);
    }

    [HttpGet("report")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetReport()
    {
        var tasks = await _context.Tasks.Include(t => t.User).ToListAsync();

        var report = new TaskReportResponse
        {
            TotalTasks = tasks.Count,
            CompletedTasks = tasks.Count(t => t.Status == "Completed"),
            InProgressTasks = tasks.Count(t => t.Status == "InProgress"),
            PendingTasks = tasks.Count(t => t.Status == "Pending"),
            UserReports = tasks.GroupBy(t => t.User!.Username)
                .Select(g => new UserTaskReport
                {
                    Username = g.Key,
                    TotalTasks = g.Count(),
                    CompletedTasks = g.Count(t => t.Status == "Completed")
                })
                .ToList()
        };

        return Ok(report);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] TaskUpdateRequest request)
    {
        var task = await _context.Tasks.Include(t => t.User).FirstOrDefaultAsync(t => t.Id == id);
        
        if (task == null)
            return NotFound(new { message = "Task not found." });

        if (!IsAdmin() && task.UserId != GetCurrentUserId())
            return Forbid();

        task.Title = request.Title;
        task.Description = request.Description;
        task.Status = request.Status;
        task.DueDate = request.DueDate;

        await _context.SaveChangesAsync();
        
        var response = MapToResponse(task, task.User!.Username);
        await _hubContext.Clients.All.SendAsync("TaskUpdated", response);

        return Ok(response);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        
        if (task == null)
            return NotFound(new { message = "Task not found." });

        if (!IsAdmin() && task.UserId != GetCurrentUserId())
            return Forbid();

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        await _hubContext.Clients.All.SendAsync("TaskDeleted", id);

        return NoContent();
    }

    private int GetCurrentUserId()
    {
        return int.Parse(User.FindFirstValue("id")!);
    }

    private bool IsAdmin()
    {
        return User.IsInRole("Admin") || 
               User.FindFirstValue(ClaimTypes.Role) == "Admin" || 
               User.FindFirstValue("role") == "Admin" ;
    }

    private TaskResponse MapToResponse(TaskItem task, string username)
    {
        return new TaskResponse
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            Status = task.Status,
            DueDate = task.DueDate,
            OwnerId = task.UserId,
            OwnerUsername = username
        };
    }
}
