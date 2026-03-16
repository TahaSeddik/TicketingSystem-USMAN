namespace LegalDesk.API.Models.DTOs;

public class SLAListItemDTO
{
    public long SLAId { get; set; }
    public string? SLAName { get; set; }
    public long? CategoryId { get; set; }
    public string? CategoryName { get; set; }
    public long? SubCategoryId { get; set; }
    public string? SubCategoryName { get; set; }
    public int ResolutionDays { get; set; }
    public int ResolutionHours { get; set; }
    public bool IsActive { get; set; }
}

public class CreateSLARequest
{
    public string SLAName { get; set; } = string.Empty;
    public long CategoryId { get; set; }
    public long? SubCategoryId { get; set; }
    public int ResolutionDays { get; set; }
    public int ResolutionHours { get; set; }
}

public class UpdateSLARequest
{
    public string? SLAName { get; set; }
    public int? ResolutionDays { get; set; }
    public int? ResolutionHours { get; set; }
    public bool? IsActive { get; set; }
}

public class HolidayDTO
{
    public int HolidayId { get; set; }
    public DateTime HolidayDate { get; set; }
    public string? Description { get; set; }
}

public class CreateHolidayRequest
{
    public DateTime HolidayDate { get; set; }
    public string? Description { get; set; }
}

public class WorkingHoursDTO
{
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public bool MondayWorking { get; set; }
    public bool TuesdayWorking { get; set; }
    public bool WednesdayWorking { get; set; }
    public bool ThursdayWorking { get; set; }
    public bool FridayWorking { get; set; }
    public bool SaturdayWorking { get; set; }
    public bool SundayWorking { get; set; }
}
