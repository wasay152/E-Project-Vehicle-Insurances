using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PrimeVehicleInsurance.Data;

namespace PrimeVehicleInsurance.Controllers
{
    public class UserController : Controller
    {
        private readonly AppDbContext _db;

        public UserController(AppDbContext db)
        {
            _db = db;
        }

        private bool IsUserLoggedIn()
            => HttpContext.Session.GetString("IsUserLoggedIn") == "true";

        private IActionResult RedirectToLogin()
            => RedirectToAction("Login", "Auth");

        public IActionResult Dashboard()
        {
            if (!IsUserLoggedIn()) return RedirectToLogin();

            var userName  = HttpContext.Session.GetString("UserName");
            var userEmail = HttpContext.Session.GetString("UserEmail");
            int? userId   = HttpContext.Session.GetInt32("UserId");

            ViewBag.UserName  = userName;
            ViewBag.UserEmail = userEmail;

            // Link ApplicationUser → Customer via CNIC
            var appUser = userId.HasValue
                ? _db.Users.FirstOrDefault(u => u.Id == userId.Value)
                : null;

            if (appUser != null && !string.IsNullOrWhiteSpace(appUser.CNIC))
            {
                var customer = _db.Customers
                    .Include(c => c.Vehicles)
                    .Include(c => c.Policies)
                    .FirstOrDefault(c => c.CNIC == appUser.CNIC);

                if (customer != null)
                {
                    ViewBag.Customer       = customer;
                    ViewBag.ActivePolicies = customer.Policies.Count(p => p.Status == "Active");
                    ViewBag.TotalVehicles  = customer.Vehicles.Count;
                    ViewBag.TotalPaid      = _db.Invoices
                        .Where(i => i.CustomerId == customer.Id && i.Status == "Paid")
                        .Sum(i => (decimal?)i.Amount) ?? 0;
                    ViewBag.OpenClaims     = _db.Claims
                        .Count(c => c.CustomerId == customer.Id &&
                                    c.Status != "Rejected" && c.Status != "Paid");

                    ViewBag.Policies = customer.Policies.OrderByDescending(p => p.CreatedAt).ToList();
                    ViewBag.Vehicles = customer.Vehicles.OrderByDescending(v => v.CreatedAt).ToList();
                    ViewBag.Claims   = _db.Claims
                        .Include(c => c.Policy)
                        .Where(c => c.CustomerId == customer.Id)
                        .OrderByDescending(c => c.CreatedAt)
                        .Take(5).ToList();
                }
            }

            return View();
        }
    }
}
