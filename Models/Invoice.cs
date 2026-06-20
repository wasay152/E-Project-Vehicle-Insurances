using System.ComponentModel.DataAnnotations;

namespace PrimeVehicleInsurance.Models
{
    public class Invoice
    {
        public int Id { get; set; }

        [Required, MaxLength(25)]
        public string InvoiceNumber { get; set; } = string.Empty;

        [Required]
        public int PolicyId { get; set; }

        [Required]
        public int CustomerId { get; set; }

        [Required]
        public decimal Amount { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Unpaid"; // Unpaid, Paid, Overdue

        public DateTime IssuedDate { get; set; } = DateTime.Now;

        public DateTime DueDate { get; set; }

        public DateTime? PaidDate { get; set; }

        [MaxLength(50)]
        public string PaymentMethod { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation
        public Policy? Policy { get; set; }
        public Customer? Customer { get; set; }
    }
}
