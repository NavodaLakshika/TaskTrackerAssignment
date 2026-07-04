using Microsoft.AspNetCore.SignalR;

namespace TaskTracker.API.Hubs;

public class TaskHub : Hub
{
    // Clients connect to this hub to receive real-time task updates.
    // Methods here can be called by clients, but primarily we will broadcast from the server.
}
