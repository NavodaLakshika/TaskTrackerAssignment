using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using System.Security.Claims;
using TaskTracker.API.Controllers;
using TaskTracker.API.Data;
using TaskTracker.API.DTOs;
using TaskTracker.API.Models;
using Microsoft.AspNetCore.SignalR;
using TaskTracker.API.Hubs;
using Microsoft.AspNetCore.Http;

namespace TaskTracker.Tests;

public class TaskControllerTests
{
    private AppDbContext GetDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private TaskController GetController(AppDbContext context, int userId = 1, string role = "User")
    {
        var hubContextMock = new Mock<IHubContext<TaskHub>>();
        var clientsMock = new Mock<IHubClients>();
        var clientProxyMock = new Mock<IClientProxy>();
        
        hubContextMock.Setup(x => x.Clients).Returns(clientsMock.Object);
        clientsMock.Setup(x => x.All).Returns(clientProxyMock.Object);

        var controller = new TaskController(context, hubContextMock.Object);
        
        var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[]
        {
            new Claim("id", userId.ToString()),
            new Claim(ClaimTypes.Name, "testuser"),
            new Claim(ClaimTypes.Role, role),
        }, "mock"));

        controller.ControllerContext = new ControllerContext()
        {
            HttpContext = new DefaultHttpContext() { User = user }
        };

        return controller;
    }

    [Fact]
    public async Task CreateTask_ShouldReturnCreatedTask()
    {
        // Arrange
        var context = GetDbContext();
        var controller = GetController(context);
        
        var request = new TaskCreateRequest
        {
            Title = "Test Task",
            Description = "Test Desc",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        // Act
        var result = await controller.CreateTask(request);

        // Assert
        var createdResult = Assert.IsType<CreatedAtActionResult>(result);
        var response = Assert.IsType<TaskResponse>(createdResult.Value);
        Assert.Equal("Test Task", response.Title);
        Assert.Equal("Pending", response.Status);
    }
}
