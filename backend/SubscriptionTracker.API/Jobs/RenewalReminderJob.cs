using Hangfire;
using Microsoft.EntityFrameworkCore;
using SubscriptionTracker.API.Data;
using SubscriptionTracker.API.Models;

namespace SubscriptionTracker.API.Jobs;

public class RenewalReminderJob
{
    private readonly ApplicationDbContext _context;

    public RenewalReminderJob(ApplicationDbContext context)
    {
        _context = context;
    }

    [AutomaticRetry(Attempts = 3)]
    public async Task CheckUpcomingRenewals()
    {
        var today = DateTime.UtcNow.Date;
        var sevenDaysFromNow = today.AddDays(7);

        var upcomingRenewals = await _context.Subscriptions
            .Where(s => s.Status == SubscriptionStatus.Active &&
                       s.RenewalDate >= today &&
                       s.RenewalDate <= sevenDaysFromNow)
            .ToListAsync();

        foreach (var subscription in upcomingRenewals)
        {
            // Log renewal reminder (in production, send email/notification)
            Console.WriteLine($"Reminder: {subscription.Name} renews on {subscription.RenewalDate:yyyy-MM-dd}");
            
            // TODO: Implement email/notification service
            // await _emailService.SendRenewalReminder(subscription);
        }
    }

    [AutomaticRetry(Attempts = 3)]
    public async Task UpdateExpiredSubscriptions()
    {
        var today = DateTime.UtcNow.Date;

        var expiredSubscriptions = await _context.Subscriptions
            .Where(s => s.Status == SubscriptionStatus.Active &&
                       s.RenewalDate < today)
            .ToListAsync();

        foreach (var subscription in expiredSubscriptions)
        {
            subscription.Status = SubscriptionStatus.Expired;
            subscription.UpdatedAt = DateTime.UtcNow;
        }

        if (expiredSubscriptions.Any())
        {
            await _context.SaveChangesAsync();
            Console.WriteLine($"Updated {expiredSubscriptions.Count} expired subscriptions");
        }
    }
}
