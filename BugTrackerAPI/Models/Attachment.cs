namespace BugTrackerAPI.Models
{
    public class Attachment
    {
        public int AttachmentId { get; set; }
        public int BugId { get; set; }
        public Bug? Bug { get; set; }
        public string FilePath { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public DateTime UploadedDate { get; set; } = DateTime.UtcNow;
    }
}
