using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Repositories.Interfaces;

public interface IRoleRepository
{
    Task<IEnumerable<RoleDefinition>> GetAllAsync();
    Task<IEnumerable<RoleSelectDTO>> GetActiveListAsync();
    Task<RoleDefinition?> GetByIdAsync(int roleId);
    Task<int> CreateAsync(CreateRoleRequest request);
    Task<bool> UpdateAsync(int roleId, UpdateRoleRequest request);
    Task<bool> DeleteAsync(int roleId);
}
