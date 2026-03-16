using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Repositories.Interfaces;

public interface ISLARepository
{
    Task<IEnumerable<SLADefinition>> GetAllAsync();
    Task<SLADefinition?> GetByIdAsync(long slaId);
    Task<SLADefinition?> GetByCategoryAsync(long categoryId, long? subCategoryId = null);
    Task<long> CreateAsync(CreateSLARequest request);
    Task<bool> UpdateAsync(long slaId, UpdateSLARequest request);
    Task<bool> DeleteAsync(long slaId);
}
