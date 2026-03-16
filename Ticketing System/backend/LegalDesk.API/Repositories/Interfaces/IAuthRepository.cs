using LegalDesk.API.Models.DTOs;

namespace LegalDesk.API.Repositories.Interfaces;

public interface IAuthRepository
{
    Task<TokenRedirectResult?> ValidateTokenAsync(string tokenId);
}
