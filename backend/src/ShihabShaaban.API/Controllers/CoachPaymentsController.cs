using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Authorize(Policy = "CoachOnly")]
public class CoachPaymentsController(ISubscriptionService service) : ControllerBase
{
    [HttpPost("api/v1/coach/subscriptions/{id:guid}/payments")]
    [ProducesResponseType(typeof(PaymentDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreatePayment(Guid id, [FromBody] CreatePaymentRequest request, CancellationToken ct)
    {
        var result = await service.CreatePaymentAsync(id, request, ct);
        if (!result.Succeeded) return MapError(result);
        return StatusCode(StatusCodes.Status201Created, result.Data);
    }

    [HttpPost("api/v1/coach/payments/{paymentId:guid}/void")]
    [ProducesResponseType(typeof(PaymentDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> VoidPayment(Guid paymentId, [FromBody] VoidPaymentRequest request, CancellationToken ct)
    {
        var result = await service.VoidPaymentAsync(paymentId, request, ct);
        if (!result.Succeeded) return MapError(result);
        return Ok(result.Data);
    }

    [HttpGet("api/v1/coach/payments")]
    [ProducesResponseType(typeof(PagedPaymentsResult), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPayments(
        [FromQuery] string? month,
        [FromQuery] string? method,
        [FromQuery] bool? voided,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var result = await service.GetPaymentsAsync(new PaymentListQuery(month, method, voided, search, page, pageSize), ct);
        return Ok(result);
    }

    [HttpGet("api/v1/coach/payments/export")]
    [Produces("text/csv")]
    public async Task<IActionResult> ExportPayments(
        [FromQuery] string? month,
        [FromQuery] string? method,
        [FromQuery] bool? voided,
        [FromQuery] string? search,
        CancellationToken ct = default)
    {
        var csv = await service.ExportPaymentsCsvAsync(new PaymentListQuery(month, method, voided, search, 1, 5000), ct);
        return File(Encoding.UTF8.GetBytes(csv), "text/csv; charset=utf-8", "payments.csv");
    }

    private IActionResult MapError<T>(SubscriptionOperationResult<T> result)
    {
        return result.ErrorCode switch
        {
            "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
            "invalid_status" => Conflict(new ProblemDetails { Title = "Invalid operation.", Detail = result.ErrorMessage, Status = StatusCodes.Status409Conflict }),
            "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
            _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
        };
    }
}
