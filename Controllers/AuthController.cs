using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PrimeVehicleInsurance.Data;
using PrimeVehicleInsurance.Helpers;
using PrimeVehicleInsurance.Models;

namespace PrimeVehicleInsurance.Controllers
{
    public class AuthController : Controller
    {
        private readonly AppDbContext _db;

        public AuthController(AppDbContext db)
        {
            _db = db;
        }

        // GET: /Auth/Login
        public IActionResult Login()
        {
            if (HttpContext.Session.GetString("IsAdminLoggedIn") == "true")
                return RedirectToAction("Dashboard", "Admin");
            if (HttpContext.Session.GetString("IsUserLoggedIn") == "true")
                return RedirectToAction("Dashboard", "User");
            return View();
        }

        // POST: /Auth/Login
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Login(string email, string password)
        {
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            {
                ViewBag.Error = "Email aur password dono zaroori hain.";
                return View();
            }

            var user = await _db.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == email.Trim().ToLower() && u.IsActive);

            if (user == null || !PasswordHelper.VerifyPassword(password, user.PasswordHash))
            {
                ViewBag.Error = "Email ya password galat hai. Dobara koshish karein.";
                return View();
            }

            if (user.Role == "Admin")
            {
                HttpContext.Session.SetString("IsAdminLoggedIn", "true");
                HttpContext.Session.SetString("AdminEmail", user.Email);
                HttpContext.Session.SetString("AdminName", user.FullName);
                HttpContext.Session.SetInt32("AdminId", user.Id);
                return RedirectToAction("Dashboard", "Admin");
            }
            else
            {
                HttpContext.Session.SetString("IsUserLoggedIn", "true");
                HttpContext.Session.SetString("UserEmail", user.Email);
                HttpContext.Session.SetString("UserName", user.FullName);
                HttpContext.Session.SetInt32("UserId", user.Id);
                return RedirectToAction("Dashboard", "User");
            }
        }

        // GET: /Auth/Register
        public IActionResult Register()
        {
            if (HttpContext.Session.GetString("IsUserLoggedIn") == "true")
                return RedirectToAction("Dashboard", "User");
            return View();
        }

        // POST: /Auth/Register
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Register(string fullName, string email, string cnic, string phone, string password, string confirmPassword)
        {
            if (string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(email) ||
                string.IsNullOrWhiteSpace(cnic) || string.IsNullOrWhiteSpace(phone) ||
                string.IsNullOrWhiteSpace(password) || string.IsNullOrWhiteSpace(confirmPassword))
            {
                ViewBag.Error = "Sab fields bharna zaroori hain.";
                return View();
            }

            if (password != confirmPassword)
            {
                ViewBag.Error = "Passwords match nahi kar rahe.";
                return View();
            }

            var exists = await _db.Users.AnyAsync(u => u.Email.ToLower() == email.Trim().ToLower());
            if (exists)
            {
                ViewBag.Error = "Yeh email already registered hai.";
                return View();
            }

            var cnicExists = await _db.Users.AnyAsync(u => u.CNIC == cnic.Trim());
            if (cnicExists)
            {
                ViewBag.Error = "Yeh CNIC already registered hai.";
                return View();
            }

            var newUser = new ApplicationUser
            {
                FullName = fullName.Trim(),
                Email = email.Trim().ToLower(),
                CNIC = cnic.Trim(),
                Phone = phone.Trim(),
                PasswordHash = PasswordHelper.HashPassword(password),
                Role = "User",
                CreatedAt = DateTime.Now,
                IsActive = true
            };

            _db.Users.Add(newUser);
            await _db.SaveChangesAsync();

            // Create matching Customer record if one doesn't already exist for this CNIC
            var customerExists = await _db.Customers.AnyAsync(c => c.CNIC == newUser.CNIC);
            if (!customerExists)
            {
                _db.Customers.Add(new Customer
                {
                    FullName  = newUser.FullName,
                    CNIC      = newUser.CNIC,
                    Email     = newUser.Email,
                    Phone     = newUser.Phone,
                    Address   = string.Empty,
                    City      = string.Empty,
                    CreatedAt = DateTime.Now,
                    IsActive  = true
                });
                await _db.SaveChangesAsync();
            }

            // Auto-login after register
            HttpContext.Session.SetString("IsUserLoggedIn", "true");
            HttpContext.Session.SetString("UserEmail", newUser.Email);
            HttpContext.Session.SetString("UserName", newUser.FullName);
            HttpContext.Session.SetInt32("UserId", newUser.Id);

            return RedirectToAction("Dashboard", "User");
        }

        // GET: /Auth/Logout
        public IActionResult Logout()
        {
            HttpContext.Session.Clear();
            return RedirectToAction("Index", "Home");
        }
    }
}
