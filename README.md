# 🐛 BugTracker Pro

> A full-stack **Bug Tracking System** built with **ASP.NET Core 8 Web API** + **Angular 17** + **MySQL**

![.NET](https://img.shields.io/badge/.NET-8.0-512BD4?style=for-the-badge&logo=dotnet)
![Angular](https://img.shields.io/badge/Angular-17-DD0031?style=for-the-badge&logo=angular)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens)

---

## 📋 Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Role-Based Access](#role-based-access)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Default Login](#default-login)

---

## 📖 About

BugTracker Pro is a complete bug tracking and project management system developed as a **100-mark .NET course project**. It allows teams to report, assign, track, and resolve software bugs with full role-based access control.

---

## ✨ Features

### 🔐 Authentication & Security
- JWT Bearer Token authentication
- BCrypt password hashing
- Role-based access control (Admin / Developer / Tester)
- Protected routes with Angular Guards

### 🐛 Bug Management
- Create bugs with title, description, priority and project
- Assign bugs to specific developers
- 4-stage workflow: `Open → InProgress → Fixed → Closed`
- File/screenshot upload (drag & drop)
- Comment threads on every bug

### 📊 Dashboard & Analytics
- 6 stat cards (Total, Open, In Progress, Fixed, Closed, Critical)
- Chart.js doughnut chart (status breakdown)
- Chart.js bar chart (priority distribution)
- **Admin only:** Tester analytics — who raised which bug, when
- **Admin only:** Stacked bar chart per tester
- **Admin only:** Full tester activity log with timestamps

### 🔍 Search & Filtering
- Live search by bug title / description
- Filter by status dropdown
- Filter by priority dropdown
- Stackable filters with live count badge

### 📁 Project & User Management *(Admin only)*
- Create, edit and delete projects
- Create, edit and delete users
- Assign roles (Admin / Developer / Tester)
- Cannot delete own account

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | ASP.NET Core 8 Web API |
| **Database** | MySQL 8 |
| **ORM** | Entity Framework Core 8 (Code-First) |
| **Frontend** | Angular 17 + TypeScript (Standalone Components) |
| **Authentication** | JWT Bearer Tokens (7-day expiry) |
| **Password Hashing** | BCrypt.Net-Next |
| **Charts** | Chart.js |
| **API Docs** | Swagger / Swashbuckle *(optional)* |
| **HTTP Client** | Angular HttpClient with JWT Interceptor |

---

## 📁 Project Structure

```
BugTracker/
├── BugTrackerAPI/                  # ASP.NET Core 8 Backend
│   ├── Controllers/
│   │   ├── AuthController.cs       # Login & Register
│   │   ├── BugController.cs        # Bug CRUD + Dashboard
│   │   ├── ProjectController.cs    # Project management
│   │   └── UserController.cs       # User management
│   ├── Models/
│   │   ├── User.cs
│   │   ├── Bug.cs
│   │   ├── Project.cs
│   │   ├── Comment.cs
│   │   └── Attachment.cs
│   ├── Data/
│   │   ├── ApplicationDbContext.cs
│   │   └── DbInitializer.cs        # Auto-seeds admin on first run
│   ├── DTOs/
│   │   ├── AuthDTOs.cs
│   │   └── BugDTOs.cs
│   ├── appsettings.json            # DB connection string & JWT config
│   └── Program.cs                  # App startup & middleware
│
└── BugTrackerUI/                   # Angular 17 Frontend
    └── src/app/
        ├── pages/
        │   ├── login/
        │   ├── register/
        │   ├── dashboard/
        │   ├── bugs/
        │   │   ├── bug-list/
        │   │   ├── bug-create/
        │   │   └── bug-detail/
        │   ├── projects/
        │   └── users/
        ├── core/
        │   ├── services/           # Auth, Bug, Project, User services
        │   ├── guards/             # AuthGuard, AdminGuard
        │   └── interceptors/       # JWT Interceptor
        └── models/
            └── models.ts           # TypeScript interfaces
```

---

## 🚀 Getting Started

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [Angular CLI](https://angular.io/cli) — `npm install -g @angular/cli`
- [MySQL 8](https://dev.mysql.com/downloads/installer/)

---

### 1. Clone the repository

```bash
git clone https://github.com/YourUsername/BugTrackerPro.git
cd BugTrackerPro
```

---

### 2. Configure the database

Open `BugTrackerAPI/appsettings.json` and update the connection string:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Port=3306;Database=BugTrackerDB;User=root;Password=YOUR_PASSWORD"
}
```

---

### 3. Run the Backend

```bash
cd BugTrackerAPI
dotnet restore
dotnet run
```

The API starts at **http://localhost:5000**

> ✅ The database and all tables are **auto-created on first run**. An admin account is also seeded automatically.

---

### 4. Run the Frontend

Open a **new terminal**:

```bash
cd BugTrackerUI
npm install
ng serve
```

The app starts at **http://localhost:4200**

---

## 🔑 Default Login

| Field    | Value                  |
|----------|------------------------|
| Email    | `admin@bugtracker.com` |
| Password | `Admin@123`            |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Bugs
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/bug` | Get all bugs | All |
| GET | `/api/bug/{id}` | Get bug by ID | All |
| POST | `/api/bug` | Create new bug | All |
| PUT | `/api/bug/{id}/status` | Update bug status | Role-based |
| DELETE | `/api/bug/{id}` | Delete bug | Admin |
| POST | `/api/bug/{id}/comments` | Add comment | All |
| POST | `/api/bug/{id}/upload` | Upload file | All |
| GET | `/api/bug/dashboard` | Get dashboard data | All |

### Projects
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/project` | Get all projects | All |
| POST | `/api/project` | Create project | Admin |
| PUT | `/api/project/{id}` | Edit project | Admin |
| DELETE | `/api/project/{id}` | Delete project | Admin |

### Users
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/user` | Get all users | All |
| GET | `/api/user/developers` | Get developers list | All |
| POST | `/api/user` | Create user | Admin |
| PUT | `/api/user/{id}` | Edit user | Admin |
| DELETE | `/api/user/{id}` | Delete user | Admin |

---

## 👥 Role-Based Access

| Feature | Admin | Developer | Tester |
|---------|-------|-----------|--------|
| View all bugs | ✅ | ✅ | ✅ |
| Report bugs | ✅ | ✅ | ✅ |
| Update status (any) | ✅ | ❌ | ❌ |
| Update status (assigned only) | ✅ | ✅ | ❌ |
| Developer statuses | — | InProgress, Fixed | — |
| Tester statuses | — | — | Open, Testing, Closed, Reopened |
| Assign bugs | ✅ | ❌ | ❌ |
| Delete bugs | ✅ | ❌ | ❌ |
| Add comments | ✅ | ✅ | ✅ |
| Upload files | ✅ | ✅ | ✅ |
| Manage projects | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| View tester analytics | ✅ | ❌ | ❌ |

---

## 🗄️ Database Schema

```
Users          Projects       Bugs
──────────     ──────────     ──────────────────
UserId (PK)    ProjectId (PK) BugId (PK)
Name           ProjectName    Title
Email          Description    Description
Password       CreatedDate    Priority
Role                          Status
CreatedDate                   ProjectId (FK)
                              AssignedTo (FK)
                              CreatedBy
                              CreatedDate

Comments                  Attachments
──────────────────        ──────────────────
CommentId (PK)            AttachmentId (PK)
BugId (FK)                BugId (FK)
UserId (FK)               FilePath
Message                   FileName
CreatedDate               UploadedDate
```

---

## 🔧 .NET / C# Topics Covered

- ASP.NET Core 8 Web API (Controllers, Routing, Middleware)
- Entity Framework Core (Code-First, LINQ, Relationships)
- JWT Authentication & Authorization
- Role-based access with `[Authorize(Roles = "...")]`
- BCrypt password hashing
- Dependency Injection
- DTOs (Data Transfer Objects)
- `async` / `await` throughout
- `IFormFile` — file uploads
- CORS configuration
- `appsettings.json` configuration
- Angular 17 Standalone Components
- TypeScript interfaces & services
- Angular Guards & Interceptors
- Chart.js integration

---


