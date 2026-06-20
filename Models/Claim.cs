using System.ComponentModel.DataAnnotations;

namespace PrimeVehicleInsurance.Models
{
    public class Claim
    {
        public int Id { get; set; }

        [Required, MaxLength(25)]
        public string ClaimNumber { get; set; } = string.Empty;

        [Required]
        public int PolicyId { get; set; }

        [Required]
        public int CustomerId { get; set; }

        [Required]
        public DateTime IncidentDate { get; set; }

        [Required, MaxLength(50)]
        public string IncidentType { get; set; } = "Accident";

        [Required, MaxLength(200)]
        public string Location { get; set; } = string.Empty;

        [Required, MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        public decimal ClaimedAmount { get; set; }

        public decimal? ApprovedAmount { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Pending"; // Pending, Under Review, Approved, Rejected, Paid

        [MaxLength(500)]
        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation
        public Policy? Policy { get; set; }
        public Customer? Customer { get; set; }
    }
}
