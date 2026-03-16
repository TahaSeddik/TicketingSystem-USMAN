using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Repositories.Interfaces;

public interface IHolidayRepository
{
    Task<IEnumerable<Holiday>> GetAllAsync();
    Task<IEnumerable<Holiday>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<int> CreateAsync(CreateHolidayRequest request);
    Task<bool> DeleteAsync(int holidayId);
    Task<WorkingHours?> GetWorkingHoursAsync();
    Task<bool> UpdateWorkingHoursAsync(WorkingHoursDTO workingHours);
}
