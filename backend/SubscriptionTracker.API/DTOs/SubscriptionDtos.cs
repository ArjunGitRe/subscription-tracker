using SubscriptionTracker.API.Models;

namespace SubscriptionTracker.API.DTOs;

public class SubscriptionDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Cost { get; set; }
    public string BillingCycle { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime RenewalDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class CreateSubscriptionDto
{
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Cost { get; set; }
    public string BillingCycle { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime RenewalDate { get; set; }
    public string? Notes { get; set; }
}

public class UpdateSubscriptionDto
{
    public string? Name { get; set; }
    public string? Category { get; set; }
    public decimal? Cost { get; set; }
    public string? BillingCycle { get; set; }
    public DateTime? RenewalDate { get; set; }
    public string? Status { get; set; }
    public string? Notes { get; set; }
}
