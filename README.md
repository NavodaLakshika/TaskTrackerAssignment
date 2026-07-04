# Task Tracker Full-Stack Application

A full-stack task management application built for the Software Engineer (Full Stack - Backend Focused) take-home assignment. 

## Features
- **Backend API**: Built with .NET 8 Web API, C#, Entity Framework Core, and SQL Server.
- **Frontend App**: Built with React 18, Vite, TypeScript, TailwindCSS, and Axios.
- **Authentication**: JWT-based Role-Based Access Control (Admin and User roles).
- **Real-Time Updates**: ASP.NET Core SignalR instantly syncs task creations, updates, and deletions across all connected clients.
- **Task Management**: Full CRUD operations with server-side pagination, status filtering, and owner filtering.
- **Validation**: FluentValidation for robust API input validation.

## Screenshots

### Admin Dashboard (List View)
![Admin Dashboard](docs/images/AdminDashboard.png)

### User Dashboard (Grid View)
![User Dashboard](docs/images/UserDashboard.png)

### Formal System Report
![System Report](docs/images/SystemReport.png)

### Authentication
![Login Page](docs/images/LoginPage.png)
![Register Page](docs/images/RegisterPage.png)

## Prerequisites
- [.NET 9 SDK](https://dotnet.microsoft.com/download) (or .NET 8)
- [Node.js](https://nodejs.org/en/) (v18+)
- [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (Express or Developer edition)

## Setup Instructions

### 1. Database Setup
1. Ensure your SQL Server instance is running.
2. Open `Backend/appsettings.json`.
3. **Important:** You can change the backend DB connection string to point to your own local SQL Server instance. Update the `DefaultConnection` string with your SQL Server credentials:
   ```json
   "DefaultConnection": "Server=YOUR_SERVER;Database=TaskTrackerDb;User Id=sa;Password=your_password;TrustServerCertificate=True;"
   ```
4. After updating the connection string, the database schema and tables will be automatically created (restored) when you run the Entity Framework migrations in the next step.

### 2. Backend Setup
1. Open a terminal and navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Apply Entity Framework Migrations to create the database:
   ```bash
   dotnet ef database update
   ```
3. Run the API:
   ```bash
   dotnet run
   ```
   The API will typically start on `http://localhost:5223` and `https://localhost:7028`.

### 3. Frontend Setup
1. Open a separate terminal and navigate to the `Frontend` directory:
   ```bash
   cd Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser (usually `http://localhost:5173`).

### 4. Testing APIs with Postman
A pre-configured Postman Collection is included in the root directory (`TaskTracker_PostmanCollection.json`) containing all API endpoints.

Here is how to check all APIs in Postman:
1. Open Postman.
2. Click the **Import** button (usually in the top left).
3. Select the `TaskTracker_PostmanCollection.json` file from your project folder.
4. Once imported, click on the **Login** request inside the Auth folder and hit Send to get a JWT token.
5. Copy the `"token"` value from the response.
6. Click on the root folder of the imported collection (**TaskTracker API**), go to the **Variables** tab, and paste the token into the `jwt_token` variable's "Current Value". Save it.
7. Now you can hit Send on every single task endpoint, and it will automatically use your authentication token!

---

## Design Decisions & Architecture

### Backend Architecture (N-Tier approach)
- **Controllers**: Handle HTTP requests and route them appropriately. Kept thin.
- **Data (EF Core)**: Database access and schema management via Code-First migrations.
- **DTOs**: Separation between database entities and data exposed to clients, preventing over-posting and accidental data exposure.
- **SignalR Hubs**: Provides WebSocket-based real-time communication without the need for third-party polling.
- **FluentValidation**: Strongly-typed request validation outside of the controllers for cleaner code.

### Frontend Architecture
- **Vite & React 18**: Fast HMR and modern React ecosystem.
- **Tailwind CSS**: Utility-first styling for quick, beautiful, and consistent UI components.
- **Context API (`AuthContext`)**: Used for global authentication state management.
- **Axios Interceptors**: Automatically attaches the JWT bearer token to every outgoing request.

## Assumptions
- For demonstration purposes, the Registration page includes a dropdown to select the "Role" (User or Admin). In a real-world scenario, this would be locked down and managed by existing Admins.
- User passwords are securely hashed using `BCrypt.Net-Next`.

## Future Improvements
Given more time, I would implement:
1. **Refresh Tokens**: To enhance security and session management.
2. **Containerization**: Add Dockerfiles and `docker-compose.yml` to spin up the entire stack (API, Frontend, SQL Server) with a single command.
3. **Repository Pattern / MediatR**: To further decouple business logic from the controllers as the application scales.
4. **Comprehensive Unit Tests**: Complete coverage of all endpoints using xUnit and Moq.
