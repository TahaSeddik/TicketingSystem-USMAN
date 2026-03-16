using LegalDesk.API.Models.DTOs;

namespace LegalDesk.API.Services.Interfaces;

public interface IAuthService
{
    Task<LoginResponse?> LoginWithTokenAsync(string token);
    Task<UserInfo?> GetCurrentUserAsync(int userId);
    string GenerateToken(int userId, string username, string role, List<string> permissions, string ticketScope);
}
