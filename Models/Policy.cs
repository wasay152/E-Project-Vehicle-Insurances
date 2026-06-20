using System.ComponentModel.DataAnnotations;

namespace PrimeVehicleInsurance.Models
{
    public class Policy
    {
        public int Id { get; set; }

        [Required, MaxLength(20)]
        public string PolicyNumber { get; set; } = string.Empty;

        [Required]
        public int CustomerId { get; set; }

        [Required]
        public int VehicleId { get; set; }

        [Required, MaxLength(50)]
        public string PolicyType { get; set; } = "Comprehensive"; // Comprehensive, Third Party, Fire & Theft

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required]
        public decimal PremiumAmount { get; set; }

        public decimal SumInsured { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Active"; // Active, Expired, Cancelled

        [MaxLength(500)]
        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation
        public Customer? Customer { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
