using LegalDesk.API.Middleware;
using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LegalDesk.API.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UserManagementController : ControllerBase
{
    private readonly IUserManagementService _userManagementService;

    public UserManagementController(IUserManagementService userManagementService)
    {
        _userManagementService = userManagementService;
    }

    [HttpGet]
    [RequirePermission("users.view")]
    public async Task<ActionResult<ApiResponse<UserListResponse>>> GetList([FromQuery] UserListRequest request)
    {
        var result = await _userManagementService.GetListAsync(request);
        return Ok(ApiResponse<UserListResponse>.Ok(result));
    }

    [HttpGet("{id}")]
    [RequirePermission("users.view")]
    public async Task<ActionResult<ApiResponse<UserListItemDTO>>> GetById(int id)
    {
        var result = await _userManagementService.GetByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<UserListItemDTO>.Fail("User not found"));
        return Ok(ApiResponse<UserListItemDTO>.Ok(result));
    }

    [HttpPost]
    [RequirePermission("users.manage")]
    public async Task<ActionResult<ApiResponse<int>>> Create([FromBody] CreateUserRequest request)
    {
        var userId = await _userManagementService.CreateAsync(request);
        return Ok(ApiResponse<int>.Ok(userId, "User created successfully"));
    }

    [HttpPut("{id}")]
    [RequirePermission("users.manage")]
    public async Task<ActionResult<ApiResponse<bool>>> Update(int id, [FromBody] UpdateUserRequest request)
    {
        var result = await _userManagementService.UpdateAsync(id, request);
        return Ok(ApiResponse<bool>.Ok(result, "User updated successfully"));
    }

    [HttpPatch("{id}/password")]
    [RequirePermission("users.reset_password")]
    public async Task<ActionResult<ApiResponse<bool>>> ResetPassword(int id, [FromBody] ResetPasswordRequest request)
    {
        var result = await _userManagementService.ResetPasswordAsync(id, request);
        return Ok(ApiResponse<bool>.Ok(result, "Password reset successfully"));
    }

    [HttpPatch("{id}/active")]
    [RequirePermission("users.manage")]
    public async Task<ActionResult<ApiResponse<bool>>> ToggleActive(int id, [FromBody] ToggleUserActiveRequest request)
    {
        var result = await _userManagementService.ToggleActiveAsync(id, request);
        return Ok(ApiResponse<bool>.Ok(result));
    }
}
