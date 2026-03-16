using LegalDesk.API.Models.DTOs;

namespace LegalDesk.API.Services.Interfaces;

public interface ISLAService
{
    Task<IEnumerable<SLAListItemDTO>> GetAllAsync();
    Task<SLAListItemDTO?> GetByIdAsync(long slaId);
    Task<SLAListItemDTO?> GetByCategoryAsync(long categoryId, long? subCategoryId = null);
    Task<long> CreateAsync(CreateSLARequest request);
    Task<bool> UpdateAsync(long slaId, UpdateSLARequest request);
    Task<bool> DeleteAsync(long slaId);
}
