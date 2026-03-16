using BugTrackerAPI.Data;
using BugTrackerAPI.DTOs;
using BugTrackerAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BugTrackerAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BugController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;

        public BugController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet]
        public async Task<IActionResult> GetBugs()
        {
            var bugs = await _context.Bugs
                .Include(b => b.Project)
                .Include(b => b.AssignedUser)
                .Include(b => b.Comments).ThenInclude(c => c.User)
                .Include(b => b.Attachments)
                .OrderByDescending(b => b.CreatedDate)
                .ToListAsync();

            return Ok(bugs.Select(b => MapToBugDTO(b)));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetBug(int id)
        {
            var b = await _context.Bugs
                .Include(b => b.Project)
                .Include(b => b.AssignedUser)
                .Include(b => b.Comments).ThenInclude(c => c.User)
                .Include(b => b.Attachments)
                .FirstOrDefaultAsync(b => b.BugId == id);

            if (b == null) return NotFound();
            return Ok(MapToBugDTO(b));
        }

        [HttpPost]
        public async Task<IActionResult> CreateBug(CreateBugDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var bug = new Bug
            {
                Title = dto.Title,
                Description = dto.Description,
                Priority = dto.Priority,
                ProjectId = dto.ProjectId,
                AssignedTo = dto.AssignedTo,
                CreatedBy = userId
            };
            _context.Bugs.Add(bug);
            await _context.SaveChangesAsync();
            return Ok(new { bugId = bug.BugId, message = "Bug created successfully" });
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin,Developer,Tester")]
        public async Task<IActionResult> UpdateStatus(int id, UpdateBugStatusDTO dto)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null) return NotFound();

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var role = User.FindFirst(ClaimTypes.Role)!.Value;

            // Tester: can only set Open, Testing, Closed, Reopened
            if (role == "Tester")
            {
                var testerAllowed = new[] { "Open", "Testing", "Closed", "Reopened" };
                if (!testerAllowed.Contains(dto.Status))
                    return Forbid();
            }

            // Developer: only the ASSIGNED developer can update status, and only to InProgress or Fixed
            if (role == "Developer")
            {
                if (bug.AssignedTo != userId)
                    return Forbid();
                var devAllowed = new[] { "InProgress", "Fixed" };
                if (!devAllowed.Contains(dto.Status))
                    return Forbid();
            }

            // Admin: can set any status and change assignment
            bug.Status = dto.Status;
            if (role == "Admin" && dto.AssignedTo.HasValue)
                bug.AssignedTo = dto.AssignedTo;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Status updated" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteBug(int id)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null) return NotFound();
            _context.Bugs.Remove(bug);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Bug deleted" });
        }

        [HttpPost("{id}/comments")]
        public async Task<IActionResult> AddComment(int id, AddCommentDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var userName = User.FindFirst(ClaimTypes.Name)!.Value;
            var comment = new Comment
            {
                BugId = id,
                UserId = userId,
                Message = dto.Message
            };
            _context.Comments.Add(comment);
            await _context.SaveChangesAsync();
            return Ok(new CommentDTO
            {
                CommentId = comment.CommentId,
                Message = comment.Message,
                UserName = userName,
                CreatedDate = comment.CreatedDate
            });
        }

        [HttpPost("{id}/upload")]
        public async Task<IActionResult> Upload(int id, IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest("No file provided");

            var uploadsPath = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads");
            Directory.CreateDirectory(uploadsPath);

            var fileName = $"{Guid.NewGuid()}_{Path.GetFileName(file.FileName)}";
            var filePath = Path.Combine(uploadsPath, fileName);

            using var stream = new FileStream(filePath, FileMode.Create);
            await file.CopyToAsync(stream);

            var attachment = new Attachment
            {
                BugId = id,
                FilePath = $"/uploads/{fileName}",
                FileName = file.FileName
            };
            _context.Attachments.Add(attachment);
            await _context.SaveChangesAsync();

            return Ok(new AttachmentDTO
            {
                AttachmentId = attachment.AttachmentId,
                FilePath = attachment.FilePath,
                FileName = attachment.FileName
            });
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            return Ok(new
            {
                Total = await _context.Bugs.CountAsync(),
                Open = await _context.Bugs.CountAsync(b => b.Status == "Open"),
                InProgress = await _context.Bugs.CountAsync(b => b.Status == "InProgress"),
                Fixed = await _context.Bugs.CountAsync(b => b.Status == "Fixed"),
                Closed = await _context.Bugs.CountAsync(b => b.Status == "Closed"),
                Critical = await _context.Bugs.CountAsync(b => b.Priority == "Critical"),
                High = await _context.Bugs.CountAsync(b => b.Priority == "High"),
                RecentBugs = await _context.Bugs
                    .Include(b => b.Project)
                    .OrderByDescending(b => b.CreatedDate)
                    .Take(5)
                    .Select(b => new
                    {
                        b.BugId, b.Title, b.Status, b.Priority, b.CreatedDate,
                        ProjectName = b.Project != null ? b.Project.ProjectName : ""
                    })
                    .ToListAsync(),

                // Admin: bugs raised by each tester with counts
                BugsByTester = await _context.Bugs
                    .Join(_context.Users,
                        b => b.CreatedBy,
                        u => u.UserId,
                        (b, u) => new { b, u })
                    .Where(x => x.u.Role == "Tester")
                    .GroupBy(x => new { x.u.UserId, x.u.Name })
                    .Select(g => new
                    {
                        TesterName = g.Key.Name,
                        TesterId = g.Key.UserId,
                        BugCount = g.Count(),
                        Open = g.Count(x => x.b.Status == "Open"),
                        Fixed = g.Count(x => x.b.Status == "Fixed"),
                        Closed = g.Count(x => x.b.Status == "Closed")
                    })
                    .OrderByDescending(x => x.BugCount)
                    .ToListAsync(),

                // Admin: full list of bugs with reporter name + date
                TesterActivity = await _context.Bugs
                    .Include(b => b.Project)
                    .Join(_context.Users,
                        b => b.CreatedBy,
                        u => u.UserId,
                        (b, u) => new { b, u })
                    .Where(x => x.u.Role == "Tester")
                    .OrderByDescending(x => x.b.CreatedDate)
                    .Select(x => new
                    {
                        x.b.BugId,
                        x.b.Title,
                        x.b.Priority,
                        x.b.Status,
                        x.b.CreatedDate,
                        TesterName = x.u.Name,
                        TesterEmail = x.u.Email,
                        ProjectName = x.b.Project != null ? x.b.Project.ProjectName : ""
                    })
                    .ToListAsync()
            });
        }

        private static BugResponseDTO MapToBugDTO(Bug b) => new()
        {
            BugId = b.BugId,
            Title = b.Title,
            Description = b.Description,
            Priority = b.Priority,
            Status = b.Status,
            ProjectName = b.Project?.ProjectName ?? "",
            ProjectId = b.ProjectId,
            AssignedToName = b.AssignedUser?.Name,
            AssignedTo = b.AssignedTo,
            CreatedBy = b.CreatedBy,
            CreatedDate = b.CreatedDate,
            Comments = b.Comments.Select(c => new CommentDTO
            {
                CommentId = c.CommentId,
                Message = c.Message,
                UserName = c.User?.Name ?? "Unknown",
                CreatedDate = c.CreatedDate
            }).ToList(),
            Attachments = b.Attachments.Select(a => new AttachmentDTO
            {
                AttachmentId = a.AttachmentId,
                FilePath = a.FilePath,
                FileName = a.FileName
            }).ToList()
        };
    }
}
