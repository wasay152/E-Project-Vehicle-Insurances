using System.ComponentModel.DataAnnotations;

namespace PrimeVehicleInsurance.Models
{
    public class Vehicle
    {
        public int Id { get; set; }

        [Required]
        public int CustomerId { get; set; }

        [Required, MaxLength(50)]
        public string Make { get; set; } = string.Empty;      // Toyota, Honda etc

        [Required, MaxLength(50)]
        public string Model { get; set; } = string.Empty;     // Corolla, Civic etc

        [Required]
        public int Year { get; set; }

        [Required, MaxLength(20)]
        public string RegistrationNo { get; set; } = string.Empty; // e.g. KHI-123

        [MaxLength(30)]
        public string Color { get; set; } = string.Empty;

        [MaxLength(50)]
        public string EngineNo { get; set; } = string.Empty;

        [MaxLength(50)]
        public string ChassisNo { get; set; } = string.Empty;

        [MaxLength(30)]
        public string VehicleType { get; set; } = "Car";      // Car, Bike, Truck etc

        public decimal MarketValue { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation
        public Customer? Customer { get; set; }
        public ICollection<Policy> Policies { get; set; } = new List<Policy>();
    }
}
