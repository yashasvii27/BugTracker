namespace BugTrackerAPI.DTOs
{
    public class CreateBugDTO
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "Medium";
        public int ProjectId { get; set; }
        public int? AssignedTo { get; set; }
    }

    public class UpdateBugStatusDTO
    {
        public string Status { get; set; } = string.Empty;
        public int? AssignedTo { get; set; }
    }

    public class BugResponseDTO
    {
        public int BugId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string ProjectName { get; set; } = string.Empty;
        public int ProjectId { get; set; }
        public string? AssignedToName { get; set; }
        public int? AssignedTo { get; set; }
        public int CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public List<CommentDTO> Comments { get; set; } = new();
        public List<AttachmentDTO> Attachments { get; set; } = new();
    }

    public class CommentDTO
    {
        public int CommentId { get; set; }
        public string Message { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
    }

    public class AttachmentDTO
    {
        public int AttachmentId { get; set; }
        public string FilePath { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
    }

    public class AddCommentDTO
    {
        public string Message { get; set; } = string.Empty;
    }
}
