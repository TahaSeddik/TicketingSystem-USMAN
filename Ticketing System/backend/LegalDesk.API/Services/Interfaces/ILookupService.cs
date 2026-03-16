using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Services.Interfaces;

public interface ILookupService
{
    Task<IEnumerable<LookupItem>> GetStatusesAsync();
    Task<IEnumerable<LookupItem>> GetActiveStatusesAsync();
    Task<IEnumerable<StatusReasonDefinition>> GetStatusReasonsAsync(long statusId);
    Task<IEnumerable<LookupItem>> GetPrioritiesAsync();
    Task<IEnumerable<LookupItem>> GetCategoriesAsync();
    Task<IEnumerable<LookupItem>> GetSubCategoriesAsync(long categoryId);
    Task<IEnumerable<Technician>> GetTechniciansAsync();
    Task<IEnumerable<LookupItem>> GetTechnicianGroupsAsync();
    Task<IEnumerable<Requester>> SearchRequestersAsync(string searchTerm);
    Task<IEnumerable<Requester>> GetAllRequestersAsync();
    Task<Requester?> GetRequesterByEmailAsync(string email);
    Task<IEnumerable<LookupItem>> GetSitesAsync();
    Task<IEnumerable<LookupItem>> GetRequestTypesAsync();
    Task<IEnumerable<LookupItem>> GetModesAsync();
}
