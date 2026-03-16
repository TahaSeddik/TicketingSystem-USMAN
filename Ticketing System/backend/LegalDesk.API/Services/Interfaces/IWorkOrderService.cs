using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;

namespace LegalDesk.API.Services.Interfaces;

public interface IWorkOrderService
{
    Task<WorkOrderListResponse> GetListAsync(WorkOrderListRequest request);
    Task<WorkOrderDetailDTO?> GetByIdAsync(long workOrderId);
    Task<long> CreateAsync(CreateWorkOrderRequest request);
    Task<bool> UpdateAsync(long workOrderId, UpdateWorkOrderRequest request);
    Task<bool> UpdateStatusAsync(long workOrderId, UpdateStatusRequest request);
    Task<IEnumerable<WorkOrderUpdateHistoryDetail>> GetUpdateHistoryAsync(long workOrderId);
    Task<IEnumerable<WorkOrderOnHoldHistoryDetail>> GetOnHoldHistoryAsync(long workOrderId);
}
