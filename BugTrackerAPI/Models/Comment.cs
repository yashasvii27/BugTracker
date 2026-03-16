namespace BugTrackerAPI.Models
{
    public class Comment
    {
        public int CommentId { get; set; }
        public int BugId { get; set; }
        public Bug? Bug { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }
        public string Message { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    }
}
