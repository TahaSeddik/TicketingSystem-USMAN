using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Repositories.Interfaces;

public interface ILookupRepository
{
    Task<IEnumerable<StatusDefinition>> GetStatusesAsync();
    Task<IEnumerable<StatusDefinition>> GetActiveStatusesAsync();
    Task<IEnumerable<StatusReasonDefinition>> GetStatusReasonsByStatusAsync(long statusId);
    Task<IEnumerable<PriorityDefinition>> GetPrioritiesAsync();
    Task<IEnumerable<CategoryDefinition>> GetCategoriesAsync();
    Task<IEnumerable<SubCategoryDefinition>> GetSubCategoriesByCategoryAsync(long categoryId);
    Task<IEnumerable<Technician>> GetTechniciansAsync();
    Task<IEnumerable<Technician>> GetTechniciansByCategoryAsync(long categoryId);
    Task<IEnumerable<TechnicianGroupDefinition>> GetTechnicianGroupsAsync();
    Task<IEnumerable<Requester>> SearchRequestersAsync(string searchTerm);
    Task<IEnumerable<Requester>> GetAllRequestersAsync();
    Task<Requester?> GetRequesterByIdAsync(long requesterId);
    Task<Requester?> GetRequesterByEmailAsync(string email);
    Task<IEnumerable<SiteDefinition>> GetSitesAsync();
    Task<IEnumerable<RequestTypeDefinition>> GetRequestTypesAsync();
    Task<IEnumerable<ModeDefinition>> GetModesAsync();
}
