using System.Data;
using Dapper;
using LegalDesk.API.Configuration;
using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Repositories.Interfaces;

namespace LegalDesk.API.Repositories;

public class AuthRepository : BaseRepository, IAuthRepository
{
    public AuthRepository(DatabaseSettings dbSettings) : base(dbSettings) { }

    public async Task<TokenRedirectResult?> ValidateTokenAsync(string tokenId)
    {
        using var connection = CreateConnection();
        return await connection.QueryFirstOrDefaultAsync<TokenRedirectResult>(
            "intranet_live.dbo.sp_token_redirect",
            new { action = "read", tokenid = tokenId },
            commandType: CommandType.StoredProcedure
        );
    }
}
