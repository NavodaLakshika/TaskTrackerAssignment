using FluentValidation;
using TaskTracker.API.DTOs;

namespace TaskTracker.API.Validators;

public class TaskCreateRequestValidator : AbstractValidator<TaskCreateRequest>
{
    public TaskCreateRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).NotEmpty();
        // Allow DueDate to be slightly in the past for edge cases, but realistically you'd validate it
        // RuleFor(x => x.DueDate).GreaterThan(DateTime.UtcNow).WithMessage("Due date must be in the future.");
    }
}

public class TaskUpdateRequestValidator : AbstractValidator<TaskUpdateRequest>
{
    public TaskUpdateRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).NotEmpty();
        RuleFor(x => x.Status).Must(s => s == "Pending" || s == "InProgress" || s == "Completed")
            .WithMessage("Status must be Pending, InProgress, or Completed.");
    }
}

public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.Username).NotEmpty().MinimumLength(3).MaximumLength(50);
        RuleFor(x => x.Password).NotEmpty().MinimumLength(6);
    }
}
