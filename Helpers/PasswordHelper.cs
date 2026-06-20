using System.Security.Cryptography;
using System.Text;

namespace PrimeVehicleInsurance.Helpers
{
    /// <summary>
    /// Simple SHA256-based password hashing.
    /// For production, use BCrypt.Net-Next NuGet package instead.
    /// </summary>
    public static class PasswordHelper
    {
        // Hash a plain-text password
        public static string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password + "PrimeVehicle_Salt_2024"));
            return Convert.ToBase64String(bytes);
        }

        // Verify plain-text password against stored hash
        public static bool VerifyPassword(string password, string hash)
        {
            return HashPassword(password) == hash;
        }
    }
}
