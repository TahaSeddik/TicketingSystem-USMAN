using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;
using LegalDesk.API.Repositories.Interfaces;
using LegalDesk.API.Services.Interfaces;

namespace LegalDesk.API.Services;

public class LookupService : ILookupService
{
    private readonly ILookupRepository _lookupRepository;

    public LookupService(ILookupRepository lookupRepository)
    {
        _lookupRepository = lookupRepository;
    }

    public async Task<IEnumerable<LookupItem>> GetStatusesAsync()
    {
        var statuses = await _lookupRepository.GetStatusesAsync();
        return statuses.Select(s => new LookupItem
        {
            Id = s.StatusId,
            Name = s.StatusName ?? "",
            Description = s.Description,
            IsActive = s.IsActive
        });
    }

    public async Task<IEnumerable<LookupItem>> GetActiveStatusesAsync()
    {
        var statuses = await _lookupRepository.GetActiveStatusesAsync();
        return statuses.Select(s => new LookupItem
        {
            Id = s.StatusId,
            Name = s.StatusName ?? "",
            Description = s.Description,
            IsActive = s.IsActive
        });
    }

    public async Task<IEnumerable<StatusReasonDefinition>> GetStatusReasonsAsync(long statusId)
    {
        return await _lookupRepository.GetStatusReasonsByStatusAsync(statusId);
    }

    public async Task<IEnumerable<LookupItem>> GetPrioritiesAsync()
    {
        var priorities = await _lookupRepository.GetPrioritiesAsync();
        return priorities.Select(p => new LookupItem
        {
            Id = p.PriorityId,
            Name = p.PriorityName ?? "",
            Description = p.Description,
            IsActive = p.IsActive
        });
    }

    public async Task<IEnumerable<LookupItem>> GetCategoriesAsync()
    {
        var categories = await _lookupRepository.GetCategoriesAsync();
        return categories.Select(c => new LookupItem
        {
            Id = c.CategoryId,
            Name = c.CategoryName ?? "",
            Description = c.Description,
            IsActive = c.IsActive
        });
    }

    public async Task<IEnumerable<LookupItem>> GetSubCategoriesAsync(long categoryId)
    {
        var subCategories = await _lookupRepository.GetSubCategoriesByCategoryAsync(categoryId);
        return subCategories.Select(s => new LookupItem
        {
            Id = s.SubCategoryId,
            Name = s.SubCategoryName ?? "",
            Description = s.Description,
            IsActive = s.IsActive
        });
    }

    public async Task<IEnumerable<Technician>> GetTechniciansAsync()
    {
        return await _lookupRepository.GetTechniciansAsync();
    }

    public async Task<IEnumerable<LookupItem>> GetTechnicianGroupsAsync()
    {
        var groups = await _lookupRepository.GetTechnicianGroupsAsync();
        return groups.Select(g => new LookupItem
        {
            Id = g.TechnicianGroupId,
            Name = g.GroupName ?? "",
            Description = g.Description,
            IsActive = g.IsActive
        });
    }

    public async Task<IEnumerable<Requester>> SearchRequestersAsync(string searchTerm)
    {
        if (string.IsNullOrWhiteSpace(searchTerm) || searchTerm.Length < 2)
            return Enumerable.Empty<Requester>();

        return await _lookupRepository.SearchRequestersAsync(searchTerm);
    }

    public async Task<IEnumerable<Requester>> GetAllRequestersAsync()
    {
        return await _lookupRepository.GetAllRequestersAsync();
    }

    public async Task<Requester?> GetRequesterByEmailAsync(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return null;

        return await _lookupRepository.GetRequesterByEmailAsync(email);
    }

    public async Task<IEnumerable<LookupItem>> GetSitesAsync()
    {
        var sites = await _lookupRepository.GetSitesAsync();
        return sites.Select(s => new LookupItem
        {
            Id = s.SiteId,
            Name = s.SiteName ?? "",
            Description = s.Address,
            IsActive = s.IsActive
        });
    }

    public async Task<IEnumerable<LookupItem>> GetRequestTypesAsync()
    {
        var types = await _lookupRepository.GetRequestTypesAsync();
        return types.Select(t => new LookupItem
        {
            Id = t.RequestTypeId,
            Name = t.RequestTypeName ?? "",
            Description = t.Description,
            IsActive = t.IsActive
        });
    }

    public async Task<IEnumerable<LookupItem>> GetModesAsync()
    {
        var modes = await _lookupRepository.GetModesAsync();
        return modes.Select(m => new LookupItem
        {
            Id = m.ModeId,
            Name = m.ModeName ?? "",
            Description = m.Description,
            IsActive = m.IsActive
        });
    }
}
