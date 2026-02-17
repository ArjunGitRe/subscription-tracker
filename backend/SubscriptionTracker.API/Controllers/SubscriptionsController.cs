using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using SubscriptionTracker.API.Data;
using SubscriptionTracker.API.DTOs;
using SubscriptionTracker.API.Models;

namespace SubscriptionTracker.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class SubscriptionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SubscriptionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<IActionResult> GetSubscriptions()
    {
        var userId = GetUserId();
        var subscriptions = await _context.Subscriptions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .Select(s => new SubscriptionDto
            {
                Id = s.Id,
                Name = s.Name,
                Category = s.Category.ToString(),
                Cost = s.Cost,
                BillingCycle = s.BillingCycle.ToString(),
                StartDate = s.StartDate,
                RenewalDate = s.RenewalDate,
                Status = s.Status.ToString(),
                Notes = s.Notes
            })
            .ToListAsync();

        return Ok(subscriptions);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetSubscription(int id)
    {
        var userId = GetUserId();
        var subscription = await _context.Subscriptions
            .Where(s => s.Id == id && s.UserId == userId)
            .Select(s => new SubscriptionDto
            {
                Id = s.Id,
                Name = s.Name,
                Category = s.Category.ToString(),
                Cost = s.Cost,
                BillingCycle = s.BillingCycle.ToString(),
                StartDate = s.StartDate,
                RenewalDate = s.RenewalDate,
                Status = s.Status.ToString(),
                Notes = s.Notes
            })
            .FirstOrDefaultAsync();

        if (subscription == null)
            return NotFound();

        return Ok(subscription);
    }

    [HttpPost]
    public async Task<IActionResult> CreateSubscription([FromBody] CreateSubscriptionDto dto)
    {
        var userId = GetUserId();

        var subscription = new Subscription
        {
            UserId = userId,
            Name = dto.Name,
            Category = Enum.Parse<SubscriptionCategory>(dto.Category),
            Cost = dto.Cost,
            BillingCycle = Enum.Parse<BillingCycle>(dto.BillingCycle),
            StartDate = dto.StartDate,
            RenewalDate = dto.RenewalDate,
            Notes = dto.Notes,
            Status = SubscriptionStatus.Active
        };

        _context.Subscriptions.Add(subscription);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetSubscription), new { id = subscription.Id }, new SubscriptionDto
        {
            Id = subscription.Id,
            Name = subscription.Name,
            Category = subscription.Category.ToString(),
            Cost = subscription.Cost,
            BillingCycle = subscription.BillingCycle.ToString(),
            StartDate = subscription.StartDate,
            RenewalDate = subscription.RenewalDate,
            Status = subscription.Status.ToString(),
            Notes = subscription.Notes
        });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSubscription(int id, [FromBody] UpdateSubscriptionDto dto)
    {
        var userId = GetUserId();
        var subscription = await _context.Subscriptions
            .FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);

        if (subscription == null)
            return NotFound();

        if (!string.IsNullOrEmpty(dto.Name))
            subscription.Name = dto.Name;

        if (!string.IsNullOrEmpty(dto.Category))
            subscription.Category = Enum.Parse<SubscriptionCategory>(dto.Category);

        if (dto.Cost.HasValue)
            subscription.Cost = dto.Cost.Value;

        if (!string.IsNullOrEmpty(dto.BillingCycle))
            subscription.BillingCycle = Enum.Parse<BillingCycle>(dto.BillingCycle);

        if (dto.RenewalDate.HasValue)
            subscription.RenewalDate = dto.RenewalDate.Value;

        if (!string.IsNullOrEmpty(dto.Status))
            subscription.Status = Enum.Parse<SubscriptionStatus>(dto.Status);

        if (dto.Notes != null)
            subscription.Notes = dto.Notes;

        subscription.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSubscription(int id)
    {
        var userId = GetUserId();
        var subscription = await _context.Subscriptions
            .FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);

        if (subscription == null)
            return NotFound();

        _context.Subscriptions.Remove(subscription);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
