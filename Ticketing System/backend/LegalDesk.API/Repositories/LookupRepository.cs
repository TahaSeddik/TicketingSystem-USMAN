using LegalDesk.API.Configuration;
using LegalDesk.API.Models.Entities;
using LegalDesk.API.Repositories.Interfaces;

namespace LegalDesk.API.Repositories;

public class LookupRepository : BaseRepository, ILookupRepository
{
    public LookupRepository(DatabaseSettings dbSettings) : base(dbSettings) { }

    public async Task<IEnumerable<StatusDefinition>> GetStatusesAsync()
    {
        return await QueryAsync<StatusDefinition>("usp_Status_List");
    }

    public async Task<IEnumerable<StatusDefinition>> GetActiveStatusesAsync()
    {
        return await QueryAsync<StatusDefinition>(
            "usp_Status_List",
            new { ActiveOnly = 1 }
        );
    }

    public async Task<IEnumerable<StatusReasonDefinition>> GetStatusReasonsByStatusAsync(long statusId)
    {
        return await QueryAsync<StatusReasonDefinition>(
            "usp_StatusReason_ListByStatus",
            new { StatusId = statusId }
        );
    }

    public async Task<IEnumerable<PriorityDefinition>> GetPrioritiesAsync()
    {
        return await QueryAsync<PriorityDefinition>("usp_Priority_List");
    }

    public async Task<IEnumerable<CategoryDefinition>> GetCategoriesAsync()
    {
        return await QueryAsync<CategoryDefinition>("usp_Category_List");
    }

    public async Task<IEnumerable<SubCategoryDefinition>> GetSubCategoriesByCategoryAsync(long categoryId)
    {
        return await QueryAsync<SubCategoryDefinition>(
            "usp_SubCategory_ListByCategory",
            new { CategoryId = categoryId }
        );
    }

    public async Task<IEnumerable<Technician>> GetTechniciansAsync()
    {
        return await QueryAsync<Technician>("usp_Technician_List");
    }

    public async Task<IEnumerable<Technician>> GetTechniciansByCategoryAsync(long categoryId)
    {
        return await QueryAsync<Technician>(
            "usp_Technician_ListByCategory",
            new { CategoryId = categoryId }
        );
    }

    public async Task<IEnumerable<TechnicianGroupDefinition>> GetTechnicianGroupsAsync()
    {
        return await QueryAsync<TechnicianGroupDefinition>("usp_TechnicianGroup_List");
    }

    public async Task<IEnumerable<Requester>> SearchRequestersAsync(string searchTerm)
    {
        return await QueryAsync<Requester>(
            "usp_Requester_Search",
            new { SearchTerm = searchTerm },
            commandTimeout: 120
        );
    }

    public async Task<IEnumerable<Requester>> GetAllRequestersAsync()
    {
        return await QueryAsync<Requester>("usp_Requester_List");
    }

    public async Task<Requester?> GetRequesterByIdAsync(long requesterId)
    {
        return await QueryFirstOrDefaultAsync<Requester>(
            "usp_Requester_GetById",
            new { RequesterId = requesterId }
        );
    }

    public async Task<Requester?> GetRequesterByEmailAsync(string email)
    {
        return await QueryFirstOrDefaultAsync<Requester>(
            "usp_Requester_GetByEmail",
            new { Email = email }
        );
    }

    public async Task<IEnumerable<SiteDefinition>> GetSitesAsync()
    {
        return await QueryAsync<SiteDefinition>("usp_Site_List");
    }

    public async Task<IEnumerable<RequestTypeDefinition>> GetRequestTypesAsync()
    {
        return await QueryAsync<RequestTypeDefinition>("usp_RequestType_List");
    }

    public async Task<IEnumerable<ModeDefinition>> GetModesAsync()
    {
        return await QueryAsync<ModeDefinition>("usp_Mode_List");
    }
}
