using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ShihabShaaban.Application.DTOs.Contact;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/contact-messages")]
public class ContactMessagesController(IContactMessageService service) : ControllerBase
{
    [HttpPost]
    [EnableRateLimiting("contact-submit")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ContactMessageDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Create([FromBody] CreateContactMessageRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Subject) ||
            string.IsNullOrWhiteSpace(request.Message))
        {
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["form"] = ["All required fields must be provided."]
            }));
        }

        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, new
        {
            id = created.Id,
            status = created.Status,
            createdAtUtc = created.CreatedAtUtc,
            message = "Contact message received."
        });
    }

    [HttpGet]
    [Authorize(Policy = "CoachOnly")]
    [ProducesResponseType(typeof(PagedResult<ContactMessageDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? status,
        [FromQuery] string? search,
        [FromQuery] string? sort,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var result = await service.GetAsync(new ContactMessageQuery(status, search, sort ?? "newest", page, pageSize), ct);
        return Ok(result);
    }

    [HttpGet("summary")]
    [Authorize(Policy = "CoachOnly")]
    [ProducesResponseType(typeof(ContactMessageSummaryDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSummary(CancellationToken ct)
    {
        var summary = await service.GetSummaryAsync(ct);
        return Ok(summary);
    }

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "CoachOnly")]
    [ProducesResponseType(typeof(ContactMessageDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var item = await service.GetByIdAsync(id, ct);
        if (item is null) return NotFound(new ProblemDetails { Title = "Contact message not found.", Status = StatusCodes.Status404NotFound });
        return Ok(item);
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Policy = "CoachOnly")]
    [ProducesResponseType(typeof(ContactMessageDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateContactMessageStatusRequest request, CancellationToken ct)
    {
        try
        {
            var updated = await service.UpdateStatusAsync(id, request.Status, ct);
            if (updated is null) return NotFound(new ProblemDetails { Title = "Contact message not found.", Status = StatusCodes.Status404NotFound });
            return Ok(updated);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ProblemDetails { Title = "Invalid status.", Detail = ex.Message, Status = StatusCodes.Status400BadRequest });
        }
    }
}
