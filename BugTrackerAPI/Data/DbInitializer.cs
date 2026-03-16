using BugTrackerAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerAPI.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(ApplicationDbContext context)
        {
            // Ensure DB and all tables exist
            await context.Database.EnsureCreatedAsync();

            // Seed admin user if none exists
            if (!await context.Users.AnyAsync())
            {
                context.Users.Add(new User
                {
                    Name = "Admin",
                    Email = "admin@bugtracker.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    Role = "Admin",
                    CreatedDate = DateTime.UtcNow
                });
                await context.SaveChangesAsync();
            }

            // Seed sample project if none exists
            if (!await context.Projects.AnyAsync())
            {
                context.Projects.Add(new Project
                {
                    ProjectName = "Sample Project",
                    Description = "Default project to get you started",
                    CreatedDate = DateTime.UtcNow
                });
                await context.SaveChangesAsync();
            }
        }
    }
}
