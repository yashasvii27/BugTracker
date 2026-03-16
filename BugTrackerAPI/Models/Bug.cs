namespace BugTrackerAPI.Models
{
    public class Bug
    {
        public int BugId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "Medium"; // Low, Medium, High, Critical
        public string Status { get; set; } = "Open";     // Open, InProgress, Fixed, Closed

        public int ProjectId { get; set; }
        public Project? Project { get; set; }

        public int? AssignedTo { get; set; }
        public User? AssignedUser { get; set; }

        public int CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();
    }
}
