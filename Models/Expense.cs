using System.ComponentModel.DataAnnotations;

namespace PrimeVehicleInsurance.Models
{
    public class Expense
    {
        public int Id { get; set; }

        [Required, MaxLength(100)]
        public string Title { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string Category { get; set; } = string.Empty; // Salary, Rent, Utilities, Marketing etc

        [Required]
        public decimal Amount { get; set; }

        [Required]
        public DateTime ExpenseDate { get; set; } = DateTime.Today;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(20)]
        public string PaymentMethod { get; set; } = "Cash"; // Cash, Bank Transfer, Cheque

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
