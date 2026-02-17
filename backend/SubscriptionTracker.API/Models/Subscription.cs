namespace SubscriptionTracker.API.Models;

public enum SubscriptionCategory
{
    Streaming,
    Cloud,
    Fitness,
    Insurance,
    Domain,
    Other
}

public enum BillingCycle
{
    Monthly,
    Quarterly,
    Yearly
}

public enum SubscriptionStatus
{
    Active,
    Paused,
    Cancelled,
    Expired
}

public class Subscription
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public SubscriptionCategory Category { get; set; }
    public decimal Cost { get; set; }
    public BillingCycle BillingCycle { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime RenewalDate { get; set; }
    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Active;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public virtual ICollection<PaymentHistory> PaymentHistory { get; set; } = new List<PaymentHistory>();
}
