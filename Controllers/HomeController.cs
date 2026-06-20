using Microsoft.AspNetCore.Mvc;
using PrimeVehicleInsurance.Data;
using PrimeVehicleInsurance.Models;

namespace PrimeVehicleInsurance.Controllers
{
    public class HomeController : Controller
    {
        private readonly AppDbContext _db;

        public HomeController(AppDbContext db)
        {
            _db = db;
        }

        public IActionResult Index() => View();
        public IActionResult About() => View();
        public IActionResult Insurance() => View();
        public IActionResult Testimonials() => View();

        // GET: /Home/Contact
        public IActionResult Contact()
        {
            return View();
        }

        // POST: /Home/Contact  (AJAX JSON)
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Contact(string fullName, string email,
            string phone, string subject, string message)
        {
            if (string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(email)
                || string.IsNullOrWhiteSpace(message))
            {
                return Json(new { success = false, error = "Naam, email aur message zaroori hain." });
            }

            var contact = new ContactMessage
            {
                FullName = fullName.Trim(),
                Email = email.Trim().ToLower(),
                Phone = phone?.Trim(),
                Subject = subject?.Trim(),
                Message = message.Trim(),
                SubmittedAt = DateTime.Now,
                Status = "New"
            };

            _db.ContactMessages.Add(contact);
            await _db.SaveChangesAsync();

            return Json(new { success = true, message = "Shukriya! Aapka message mil gaya. Hum 24 ghante mein jawab denge." });
        }

        public IActionResult Error() => View();
    }
}
