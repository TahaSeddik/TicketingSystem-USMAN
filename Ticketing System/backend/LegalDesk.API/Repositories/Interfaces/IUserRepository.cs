using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Repositories.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByIdAsync(int userId);
    Task<bool> ValidateCredentialsAsync(string username, string passwordHash);
    Task<(IEnumerable<UserListItemDTO> Items, int TotalCount)> GetListAsync(UserListRequest request);
    Task<int> CreateAsync(string username, string passwordHash, string? email, string? fullName, int roleId);
    Task<bool> UpdateAsync(int userId, UpdateUserRequest request);
    Task<bool> ResetPasswordAsync(int userId, string newPasswordHash);
    Task<bool> ToggleActiveAsync(int userId, bool isActive);
}
