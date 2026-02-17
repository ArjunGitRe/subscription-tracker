namespace SubscriptionTracker.API.Models;

public class PaymentHistory
{
    public int Id { get; set; }
    public int SubscriptionId { get; set; }
    public DateTime PaymentDate { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = "Completed";
    public string? Notes { get; set; }

    // Navigation property
    public virtual Subscription Subscription { get; set; } = null!;
}
