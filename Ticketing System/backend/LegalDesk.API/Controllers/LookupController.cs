using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Models.Entities;
using LegalDesk.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LegalDesk.API.Controllers;

[ApiController]
[Route("api/lookup")]
[Authorize]
public class LookupController : ControllerBase
{
    private readonly ILookupService _lookupService;

    public LookupController(ILookupService lookupService)
    {
        _lookupService = lookupService;
    }

    [HttpGet("statuses")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetStatuses()
    {
        var result = await _lookupService.GetStatusesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("statuses/active")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetActiveStatuses()
    {
        var result = await _lookupService.GetActiveStatusesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("statusreasons/{statusId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<StatusReasonDefinition>>>> GetStatusReasons(long statusId)
    {
        var result = await _lookupService.GetStatusReasonsAsync(statusId);
        return Ok(ApiResponse<IEnumerable<StatusReasonDefinition>>.Ok(result));
    }

    [HttpGet("priorities")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetPriorities()
    {
        var result = await _lookupService.GetPrioritiesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("categories")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetCategories()
    {
        var result = await _lookupService.GetCategoriesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("subcategories/{categoryId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetSubCategories(long categoryId)
    {
        var result = await _lookupService.GetSubCategoriesAsync(categoryId);
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("technicians")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Technician>>>> GetTechnicians()
    {
        var result = await _lookupService.GetTechniciansAsync();
        return Ok(ApiResponse<IEnumerable<Technician>>.Ok(result));
    }

    [HttpGet("techniciangroups")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetTechnicianGroups()
    {
        var result = await _lookupService.GetTechnicianGroupsAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("requesters")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Requester>>>> SearchRequesters([FromQuery] string search)
    {
        var result = await _lookupService.SearchRequestersAsync(search ?? "");
        return Ok(ApiResponse<IEnumerable<Requester>>.Ok(result));
    }

    [HttpGet("requesters/all")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Requester>>>> GetAllRequesters()
    {
        var result = await _lookupService.GetAllRequestersAsync();
        return Ok(ApiResponse<IEnumerable<Requester>>.Ok(result));
    }

    [HttpGet("requesters/by-email")]
    public async Task<ActionResult<ApiResponse<Requester?>>> GetRequesterByEmail([FromQuery] string email)
    {
        var result = await _lookupService.GetRequesterByEmailAsync(email ?? "");
        return Ok(ApiResponse<Requester?>.Ok(result));
    }

    [HttpGet("sites")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetSites()
    {
        var result = await _lookupService.GetSitesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("requesttypes")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetRequestTypes()
    {
        var result = await _lookupService.GetRequestTypesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }

    [HttpGet("modes")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LookupItem>>>> GetModes()
    {
        var result = await _lookupService.GetModesAsync();
        return Ok(ApiResponse<IEnumerable<LookupItem>>.Ok(result));
    }
}
