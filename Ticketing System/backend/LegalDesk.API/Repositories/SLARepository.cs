using System.Data;
using Dapper;
using LegalDesk.API.Configuration;
using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;
using LegalDesk.API.Repositories.Interfaces;

namespace LegalDesk.API.Repositories;

public class SLARepository : BaseRepository, ISLARepository
{
    public SLARepository(DatabaseSettings dbSettings) : base(dbSettings) { }

    public async Task<IEnumerable<SLADefinition>> GetAllAsync()
    {
        return await QueryAsync<SLADefinition>("usp_SLA_List");
    }

    public async Task<SLADefinition?> GetByIdAsync(long slaId)
    {
        return await QueryFirstOrDefaultAsync<SLADefinition>(
            "usp_SLA_GetById",
            new { SLAId = slaId }
        );
    }

    public async Task<SLADefinition?> GetByCategoryAsync(long categoryId, long? subCategoryId = null)
    {
        return await QueryFirstOrDefaultAsync<SLADefinition>(
            "usp_SLA_GetByCategory",
            new { CategoryId = categoryId, SubCategoryId = subCategoryId }
        );
    }

    public async Task<long> CreateAsync(CreateSLARequest request)
    {
        using var connection = CreateConnection();

        var parameters = new DynamicParameters();
        parameters.Add("@SLAName", request.SLAName);
        parameters.Add("@CategoryId", request.CategoryId);
        parameters.Add("@SubCategoryId", request.SubCategoryId);
        parameters.Add("@ResolutionDays", request.ResolutionDays);
        parameters.Add("@ResolutionHours", request.ResolutionHours);
        parameters.Add("@NewSLAId", dbType: DbType.Int64, direction: ParameterDirection.Output);

        await connection.ExecuteAsync(
            "usp_SLA_Create",
            parameters,
            commandType: CommandType.StoredProcedure
        );

        return parameters.Get<long>("@NewSLAId");
    }

    public async Task<bool> UpdateAsync(long slaId, UpdateSLARequest request)
    {
        var rowsAffected = await ExecuteAsync(
            "usp_SLA_Update",
            new
            {
                SLAId = slaId,
                request.SLAName,
                request.ResolutionDays,
                request.ResolutionHours,
                request.IsActive
            }
        );
        return rowsAffected > 0;
    }

    public async Task<bool> DeleteAsync(long slaId)
    {
        var rowsAffected = await ExecuteAsync(
            "usp_SLA_Delete",
            new { SLAId = slaId }
        );
        return rowsAffected > 0;
    }
}
