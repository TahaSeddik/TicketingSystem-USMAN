using System.Data;
using Dapper;
using LegalDesk.API.Configuration;
using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Repositories.Interfaces;

namespace LegalDesk.API.Repositories;

public class AttachmentRepository : BaseRepository, IAttachmentRepository
{
    public AttachmentRepository(DatabaseSettings dbSettings) : base(dbSettings) { }

    public async Task<IEnumerable<AttachmentDTO>> GetByWorkOrderIdAsync(long workOrderId)
    {
        using var connection = CreateConnection();
        return await connection.QueryAsync<AttachmentDTO>(
            "Sp_get_attchment_list",
            new { WOID = workOrderId, Con_ID = 0 },
            commandType: CommandType.StoredProcedure
        );
    }

    public async Task<IEnumerable<AttachmentDTO>> GetByConversationIdAsync(long workOrderId, long conversationId)
    {
        using var connection = CreateConnection();
        return await connection.QueryAsync<AttachmentDTO>(
            "Sp_get_attchment_list",
            new { WOID = workOrderId, Con_ID = conversationId },
            commandType: CommandType.StoredProcedure
        );
    }

    public async Task SaveAttachmentAsync(long workOrderId, string originalName, string attachmentPath)
    {
        using var connection = CreateConnection();
        await connection.ExecuteAsync(
            "usp_Attachment_Insert",
            new { WOID = workOrderId, Original_Name = originalName, Attachment_Path = attachmentPath },
            commandType: CommandType.StoredProcedure
        );
    }

    public async Task SaveConversationAttachmentAsync(long conversationId, long workOrderId, string originalName, string attachmentPath)
    {
        using var connection = CreateConnection();
        await connection.ExecuteAsync(
            "usp_ConversationAttachment_Insert",
            new { ConversationId = conversationId, WoId = workOrderId, AttachmentPath = attachmentPath, OriginalPath = originalName },
            commandType: CommandType.StoredProcedure
        );
    }
}
