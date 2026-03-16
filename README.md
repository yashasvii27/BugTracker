# 🐞 BugTracker Pro — Full Stack .NET + Angular Project

## Tech Stack
- **Backend**: ASP.NET Core 8 Web API
- **Database**: SQL Server (LocalDB)
- **ORM**: Entity Framework Core 8
- **Frontend**: Angular 17 + TypeScript
- **Auth**: JWT Bearer Tokens
- **Charts**: Chart.js

---

## ✅ Prerequisites (Install these first)
1. **Visual Studio 2022** (already installed ✓)
2. **Node.js LTS** → https://nodejs.org
3. **Angular CLI** → run: `npm install -g @angular/cli`

---

## 🚀 Step-by-Step Run Instructions

### STEP 1 — Open the Backend in Visual Studio

1. Open Visual Studio 2022
2. Go to **File → Open → Project/Solution**
3. Navigate to `BugTracker/BugTrackerAPI/`
4. Open `BugTrackerAPI.csproj`
5. Wait for NuGet packages to restore (bottom status bar)
6. Press **F5** or click the green **Run** button
7. A browser will open at `http://localhost:5000/swagger`

> ✅ The database is created automatically on first run!
> Default admin login: `admin@bugtracker.com` / `Admin@123`

---

### STEP 2 — Run the Angular Frontend

1. Open **Command Prompt** or **PowerShell**
2. Navigate to the frontend folder:
   ```
   cd path\to\BugTracker\BugTrackerUI
   ```
3. Install packages (first time only):
   ```
   npm install
   ```
4. Start the app:
   ```
   ng serve
   ```
5. Open browser: **http://localhost:4200**

---

## 🔑 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bugtracker.com | Admin@123 |
| Developer | Register a new account | Any password |
| Tester | Register a new account | Any password |

---

## 📁 Project Structure

```
BugTracker/
├── BugTrackerAPI/          ← ASP.NET Core Web API
│   ├── Controllers/        ← Auth, Bug, Project, User
│   ├── Models/             ← User, Bug, Project, Comment, Attachment
│   ├── Data/               ← EF DbContext + DbInitializer
│   ├── DTOs/               ← Request/Response models
│   └── Program.cs          ← App configuration
│
└── BugTrackerUI/           ← Angular 17 Frontend
    └── src/app/
        ├── core/           ← Services, Guards, Interceptors
        ├── models/         ← TypeScript interfaces
        ├── pages/          ← Login, Register, Dashboard, Bugs, Projects, Users
        └── shared/         ← Navbar component
```

---

## 🎯 Features Implemented

- ✅ JWT Authentication (Login / Register)
- ✅ Role-Based Access (Admin / Developer / Tester)
- ✅ Bug CRUD (Create, Read, Update, Delete)
- ✅ Bug Priority Levels (Critical / High / Medium / Low)
- ✅ Bug Status Workflow (Open → InProgress → Fixed → Closed)
- ✅ Assign Bugs to Developers
- ✅ Comment System on Bugs
- ✅ Screenshot / File Upload
- ✅ Dashboard with Charts (Doughnut + Bar via Chart.js)
- ✅ Project Management
- ✅ User Management (Admin only)
- ✅ Search & Filter Bugs
- ✅ Angular Route Guards
- ✅ HTTP Interceptor (auto JWT injection)

---

## ❓ Troubleshooting

**CORS error?**
Make sure the backend is running on port 5000.
In Visual Studio, check `Properties/launchSettings.json` and set `applicationUrl` to `http://localhost:5000`.

**Database error?**
The app uses LocalDB. Make sure SQL Server Express / LocalDB is installed.
You can change the connection string in `appsettings.json`.

**npm install fails?**
Run `npm install --legacy-peer-deps` instead.

**Port conflict?**
Change `5000` to another port in `appsettings.json` AND update `apiUrl` in all Angular services.
