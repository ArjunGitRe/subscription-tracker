using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using SubscriptionTracker.API.Data;
using SubscriptionTracker.API.Models;

namespace SubscriptionTracker.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DashboardController(ApplicationDbContext context)
    {
        _context = context;
    }

    private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var userId = GetUserId();
        var subscriptions = await _context.Subscriptions
            .Where(s => s.UserId == userId && s.Status == SubscriptionStatus.Active)
            .ToListAsync();

        var monthlyTotal = subscriptions
            .Where(s => s.BillingCycle == BillingCycle.Monthly)
            .Sum(s => s.Cost);

        var quarterlyTotal = subscriptions
            .Where(s => s.BillingCycle == BillingCycle.Quarterly)
            .Sum(s => s.Cost / 3); // Convert to monthly

        var yearlyTotal = subscriptions
            .Where(s => s.BillingCycle == BillingCycle.Yearly)
            .Sum(s => s.Cost / 12); // Convert to monthly

        var totalMonthly = monthlyTotal + quarterlyTotal + yearlyTotal;
        var totalYearly = totalMonthly * 12;

        var upcomingRenewals = subscriptions
            .Where(s => s.RenewalDate >= DateTime.UtcNow && s.RenewalDate <= DateTime.UtcNow.AddDays(7))
            .OrderBy(s => s.RenewalDate)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.RenewalDate,
                s.Cost,
                BillingCycle = s.BillingCycle.ToString()
            })
            .ToList();

        var expiringThisMonth = subscriptions
            .Where(s => s.RenewalDate.Month == DateTime.UtcNow.Month && 
                       s.RenewalDate.Year == DateTime.UtcNow.Year)
            .Count();

        return Ok(new
        {
            totalMonthly = Math.Round(totalMonthly, 2),
            totalYearly = Math.Round(totalYearly, 2),
            upcomingRenewals,
            expiringThisMonth,
            totalSubscriptions = subscriptions.Count
        });
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics()
    {
        var userId = GetUserId();
        var subscriptions = await _context.Subscriptions
            .Where(s => s.UserId == userId && s.Status == SubscriptionStatus.Active)
            .ToListAsync();

        // Category breakdown
        var categoryBreakdown = subscriptions
            .GroupBy(s => s.Category)
            .Select(g => new
            {
                category = g.Key.ToString(),
                count = g.Count(),
                totalCost = g.Sum(s => s.BillingCycle == BillingCycle.Monthly ? s.Cost :
                                       s.BillingCycle == BillingCycle.Quarterly ? s.Cost / 3 :
                                       s.Cost / 12)
            })
            .OrderByDescending(x => x.totalCost)
            .ToList();

        // Most expensive subscription
        var mostExpensive = subscriptions
            .OrderByDescending(s => s.Cost)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Cost,
                BillingCycle = s.BillingCycle.ToString(),
                Category = s.Category.ToString()
            })
            .FirstOrDefault();

        // Monthly trend (last 6 months projection)
        var monthlyTrend = new List<object>();
        var totalMonthly = subscriptions.Sum(s => 
            s.BillingCycle == BillingCycle.Monthly ? s.Cost :
            s.BillingCycle == BillingCycle.Quarterly ? s.Cost / 3 :
            s.Cost / 12);

        for (int i = 5; i >= 0; i--)
        {
            var month = DateTime.UtcNow.AddMonths(-i);
            monthlyTrend.Add(new
            {
                month = month.ToString("MMM yyyy"),
                cost = Math.Round(totalMonthly, 2)
            });
        }

        return Ok(new
        {
            categoryBreakdown,
            mostExpensive,
            monthlyTrend,
            yearlyProjection = Math.Round(totalMonthly * 12, 2)
        });
    }
}
