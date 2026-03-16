using LegalDesk.API.Middleware;
using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Repositories.Interfaces;
using LegalDesk.API.Services.Interfaces;

namespace LegalDesk.API.Services;

public class SLAService : ISLAService
{
    private readonly ISLARepository _slaRepository;

    public SLAService(ISLARepository slaRepository)
    {
        _slaRepository = slaRepository;
    }

    public async Task<IEnumerable<SLAListItemDTO>> GetAllAsync()
    {
        var slaList = await _slaRepository.GetAllAsync();

        return slaList.Select(sla => new SLAListItemDTO
        {
            SLAId = sla.SLAId,
            SLAName = sla.SLAName,
            CategoryId = sla.CategoryId,
            CategoryName = sla.CategoryName,
            SubCategoryId = sla.SubCategoryId,
            SubCategoryName = sla.SubCategoryName,
            ResolutionDays = sla.ResolutionDays,
            ResolutionHours = sla.ResolutionHours,
            IsActive = sla.IsActive
        });
    }

    public async Task<SLAListItemDTO?> GetByIdAsync(long slaId)
    {
        var sla = await _slaRepository.GetByIdAsync(slaId);
        if (sla == null)
            return null;

        return new SLAListItemDTO
        {
            SLAId = sla.SLAId,
            SLAName = sla.SLAName,
            CategoryId = sla.CategoryId,
            CategoryName = sla.CategoryName,
            SubCategoryId = sla.SubCategoryId,
            SubCategoryName = sla.SubCategoryName,
            ResolutionDays = sla.ResolutionDays,
            ResolutionHours = sla.ResolutionHours,
            IsActive = sla.IsActive
        };
    }

    public async Task<SLAListItemDTO?> GetByCategoryAsync(long categoryId, long? subCategoryId = null)
    {
        var sla = await _slaRepository.GetByCategoryAsync(categoryId, subCategoryId);
        if (sla == null)
            return null;

        return new SLAListItemDTO
        {
            SLAId = sla.SLAId,
            SLAName = sla.SLAName,
            CategoryId = sla.CategoryId,
            CategoryName = sla.CategoryName,
            SubCategoryId = sla.SubCategoryId,
            SubCategoryName = sla.SubCategoryName,
            ResolutionDays = sla.ResolutionDays,
            ResolutionHours = sla.ResolutionHours,
            IsActive = sla.IsActive
        };
    }

    public async Task<long> CreateAsync(CreateSLARequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SLAName))
            throw new ValidationException("SLA name is required");

        if (request.CategoryId <= 0)
            throw new ValidationException("Category is required");

        if (request.ResolutionDays <= 0 && request.ResolutionHours <= 0)
            throw new ValidationException("Resolution time must be greater than 0 (specify days and/or hours)");

        return await _slaRepository.CreateAsync(request);
    }

    public async Task<bool> UpdateAsync(long slaId, UpdateSLARequest request)
    {
        var existing = await _slaRepository.GetByIdAsync(slaId);
        if (existing == null)
            throw new NotFoundException($"SLA {slaId} not found");

        return await _slaRepository.UpdateAsync(slaId, request);
    }

    public async Task<bool> DeleteAsync(long slaId)
    {
        var existing = await _slaRepository.GetByIdAsync(slaId);
        if (existing == null)
            throw new NotFoundException($"SLA {slaId} not found");

        return await _slaRepository.DeleteAsync(slaId);
    }
}
