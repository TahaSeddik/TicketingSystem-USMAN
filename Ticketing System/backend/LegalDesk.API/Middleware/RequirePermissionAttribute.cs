using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace LegalDesk.API.Middleware;

[AttributeUsage(AttributeTargets.Method | AttributeTargets.Class, AllowMultiple = true)]
public class RequirePermissionAttribute : Attribute, IAuthorizationFilter
{
    private readonly string _permission;

    public RequirePermissionAttribute(string permission)
    {
        _permission = permission;
    }

    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;
        if (!(user.Identity?.IsAuthenticated ?? false))
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        // Admin role always has all permissions
        var roleClaim = user.FindFirst(ClaimTypes.Role)?.Value;
        if (roleClaim == "Admin") return;

        // Check permission claims in JWT
        var permissions = user.FindAll("permission").Select(c => c.Value);
        if (!permissions.Contains(_permission))
        {
            context.Result = new ForbidResult();
        }
    }
}
