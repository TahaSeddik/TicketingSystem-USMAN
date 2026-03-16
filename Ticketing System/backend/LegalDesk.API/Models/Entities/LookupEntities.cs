namespace LegalDesk.API.Models.Entities;

public class StatusDefinition
{
    public long StatusId { get; set; }
    public string? StatusName { get; set; }
    public string? Description { get; set; }
    public int? DisplayOrder { get; set; }
    public bool IsActive { get; set; }
}

public class PriorityDefinition
{
    public long PriorityId { get; set; }
    public string? PriorityName { get; set; }
    public string? Description { get; set; }
    public string? ColorCode { get; set; }
    public int? DisplayOrder { get; set; }
    public bool IsActive { get; set; }
}

public class CategoryDefinition
{
    public long CategoryId { get; set; }
    public string? CategoryName { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
}

public class SubCategoryDefinition
{
    public long SubCategoryId { get; set; }
    public long? CategoryId { get; set; }
    public string? SubCategoryName { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
}

public class Technician
{
    public long TechnicianId { get; set; }
    public string? TechnicianName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public long? TechnicianGroupId { get; set; }
    public string? TechnicianGroupName { get; set; }
    public string? EmployeeId { get; set; }
    public bool IsActive { get; set; }
}

public class TechnicianGroupDefinition
{
    public long TechnicianGroupId { get; set; }
    public string? GroupName { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
}

public class Requester
{
    public long RequesterId { get; set; }
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Department { get; set; }
    public string? Location { get; set; }
    public string? EmployeeId { get; set; }
    public bool IsActive { get; set; }
}

public class SiteDefinition
{
    public long SiteId { get; set; }
    public string? SiteName { get; set; }
    public string? Address { get; set; }
    public bool IsActive { get; set; }
}

public class RequestTypeDefinition
{
    public long RequestTypeId { get; set; }
    public string? RequestTypeName { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
}

public class ModeDefinition
{
    public long ModeId { get; set; }
    public string? ModeName { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
}

public class CategoryConsultantMapping
{
    public int Id { get; set; }
    public long CategoryId { get; set; }
    public long TechnicianId { get; set; }
    public int AssignmentOrder { get; set; }
    public bool IsActive { get; set; }
}

public class CategoryAssignmentTracker
{
    public long CategoryId { get; set; }
    public long? LastAssignedTechnicianId { get; set; }
    public DateTime? LastAssignedDate { get; set; }
}

public class StatusReasonDefinition
{
    public long Id { get; set; }
    public long StatusId { get; set; }
    public string ReasonText { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; }
}
