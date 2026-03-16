using System.Security.Claims;
using LegalDesk.API.Models.DTOs;
using LegalDesk.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LegalDesk.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("token-login")]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> TokenLogin([FromBody] TokenLoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Token))
        {
            return BadRequest(ApiResponse<LoginResponse>.Fail("Token is required"));
        }

        var result = await _authService.LoginWithTokenAsync(request.Token);
        if (result == null)
        {
            return Unauthorized(ApiResponse<LoginResponse>.Fail("Invalid or expired token. Please login again from the Intranet portal."));
        }

        return Ok(ApiResponse<LoginResponse>.Ok(result, "Login successful"));
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<ApiResponse<UserInfo>>> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized(ApiResponse<UserInfo>.Fail("Invalid token"));
        }

        var user = await _authService.GetCurrentUserAsync(userId);
        if (user == null)
        {
            return NotFound(ApiResponse<UserInfo>.Fail("User not found"));
        }

        return Ok(ApiResponse<UserInfo>.Ok(user));
    }

    [Authorize]
    [HttpPost("logout")]
    public ActionResult<ApiResponse<object>> Logout()
    {
        return Ok(ApiResponse<object>.Ok(null, "Logout successful"));
    }
}
