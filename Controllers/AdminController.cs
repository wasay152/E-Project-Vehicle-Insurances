using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PrimeVehicleInsurance.Data;
using PrimeVehicleInsurance.Models;

namespace PrimeVehicleInsurance.Controllers
{
    public class AdminController : Controller
    {
        private readonly AppDbContext _db;

        public AdminController(AppDbContext db)
        {
            _db = db;
        }

        private bool IsAdminLoggedIn()
            => HttpContext.Session.GetString("IsAdminLoggedIn") == "true";

        private IActionResult RedirectToLogin()
            => RedirectToAction("Login", "Auth");

        // ══════════════════════════════════════════
        //  DASHBOARD
        // ══════════════════════════════════════════
        public IActionResult Dashboard()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            ViewBag.TotalCustomers = _db.Customers.Count(c => c.IsActive);
            ViewBag.TotalVehicles  = _db.Vehicles.Count();
            ViewBag.TotalPolicies  = _db.Policies.Count(p => p.Status == "Active");
            ViewBag.TotalExpenses  = _db.Expenses.Sum(e => (decimal?)e.Amount) ?? 0;
            return View();
        }

        // ══════════════════════════════════════════
        //  CUSTOMERS
        // ══════════════════════════════════════════
        public IActionResult Customers(string? filter = null)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var query = _db.Customers
                           .Include(c => c.Policies)
                           .Include(c => c.Vehicles)
                           .OrderByDescending(c => c.CreatedAt);

            var list = filter == "nopolicy"
                ? query.Where(c => !c.Policies.Any()).ToList()
                : query.ToList();

            ViewBag.Filter = filter;
            ViewBag.NoPolicy = _db.Customers.Count(c => !c.Policies.Any());
            return View(list);
        }

        public IActionResult AddCustomer()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult AddCustomer(Customer model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid) return View(model);
            model.CreatedAt = DateTime.Now;
            model.IsActive = true;
            _db.Customers.Add(model);
            _db.SaveChanges();
            TempData["Success"] = "Customer added successfully!";
            return RedirectToAction("Customers");
        }

        public IActionResult EditCustomer(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var c = _db.Customers.Find(id);
            if (c == null) return NotFound();
            return View(c);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult EditCustomer(Customer model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid) return View(model);
            _db.Customers.Update(model);
            _db.SaveChanges();
            TempData["Success"] = "Customer updated successfully!";
            return RedirectToAction("Customers");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult DeleteCustomer(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var c = _db.Customers.Find(id);
            if (c != null) { _db.Customers.Remove(c); _db.SaveChanges(); TempData["Success"] = "Customer deleted."; }
            return RedirectToAction("Customers");
        }

        // ══════════════════════════════════════════
        //  VEHICLES
        // ══════════════════════════════════════════
        public IActionResult Vehicles()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var list = _db.Vehicles.Include(v => v.Customer).OrderByDescending(v => v.CreatedAt).ToList();
            return View(list);
        }

        public IActionResult AddVehicle()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult AddVehicle(Vehicle vehicle)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                return View(vehicle);
            }
            vehicle.CreatedAt = DateTime.Now;
            _db.Vehicles.Add(vehicle);
            _db.SaveChanges();
            TempData["Success"] = "Vehicle added successfully!";
            return RedirectToAction("Vehicles");
        }

        public IActionResult EditVehicle(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var v = _db.Vehicles.Find(id);
            if (v == null) return NotFound();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            return View(v);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult EditVehicle(Vehicle vehicle)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                return View(vehicle);
            }
            _db.Vehicles.Update(vehicle);
            _db.SaveChanges();
            TempData["Success"] = "Vehicle updated successfully!";
            return RedirectToAction("Vehicles");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult DeleteVehicle(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var v = _db.Vehicles.Find(id);
            if (v != null) { _db.Vehicles.Remove(v); _db.SaveChanges(); TempData["Success"] = "Vehicle deleted."; }
            return RedirectToAction("Vehicles");
        }

        // ══════════════════════════════════════════
        //  POLICIES
        // ══════════════════════════════════════════
        public IActionResult Policies()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var list = _db.Policies
                         .Include(p => p.Customer)
                         .Include(p => p.Vehicle)
                         .OrderByDescending(p => p.CreatedAt).ToList();
            return View(list);
        }

        public IActionResult AddPolicy(int? customerId = null, int? vehicleId = null, decimal? premiumAmount = null)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            ViewBag.Customers    = _db.Customers.Where(c => c.IsActive).ToList();
            ViewBag.Vehicles     = _db.Vehicles.Include(v => v.Customer).ToList();
            ViewBag.PolicyNumber = "PVI-" + DateTime.Now.ToString("yyyyMMdd") + "-" +
                                   (_db.Policies.Count() + 1).ToString("D4");
            ViewBag.PreselectedCustomerId  = customerId;
            ViewBag.PreselectedVehicleId   = vehicleId;
            ViewBag.PreselectedPremiumAmount = premiumAmount;
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult AddPolicy(Policy model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                ViewBag.Vehicles  = _db.Vehicles.Include(v => v.Customer).ToList();
                return View(model);
            }
            model.CreatedAt = DateTime.Now;
            model.Notes = model.Notes ?? string.Empty;
            _db.Policies.Add(model);
            _db.SaveChanges();
            TempData["Success"] = "Policy created successfully!";
            return RedirectToAction("Policies");
        }

        public IActionResult EditPolicy(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var p = _db.Policies.Find(id);
            if (p == null) return NotFound();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            ViewBag.Vehicles  = _db.Vehicles.Include(v => v.Customer).ToList();
            return View(p);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult EditPolicy(Policy model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                ViewBag.Vehicles  = _db.Vehicles.Include(v => v.Customer).ToList();
                return View(model);
            }
            model.Notes = model.Notes ?? string.Empty;
            _db.Policies.Update(model);
            _db.SaveChanges();
            TempData["Success"] = "Policy updated successfully!";
            return RedirectToAction("Policies");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult DeletePolicy(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var p = _db.Policies.Find(id);
            if (p != null) { _db.Policies.Remove(p); _db.SaveChanges(); TempData["Success"] = "Policy deleted."; }
            return RedirectToAction("Policies");
        }

        // ══════════════════════════════════════════
        //  EXPENSES
        // ══════════════════════════════════════════
        public IActionResult Expenses()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var list = _db.Expenses.OrderByDescending(e => e.ExpenseDate).ToList();
            return View(list);
        }

        public IActionResult AddExpense()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult AddExpense(Expense model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid) return View(model);
            model.CreatedAt = DateTime.Now;
            model.Description = model.Description ?? string.Empty;
            _db.Expenses.Add(model);
            _db.SaveChanges();
            TempData["Success"] = "Expense logged successfully!";
            return RedirectToAction("Expenses");
        }

        public IActionResult EditExpense(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var e = _db.Expenses.Find(id);
            if (e == null) return NotFound();
            return View(e);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult EditExpense(Expense model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid) return View(model);
            model.Description = model.Description ?? string.Empty;
            _db.Expenses.Update(model);
            _db.SaveChanges();
            TempData["Success"] = "Expense updated successfully!";
            return RedirectToAction("Expenses");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult DeleteExpense(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var e = _db.Expenses.Find(id);
            if (e != null) { _db.Expenses.Remove(e); _db.SaveChanges(); TempData["Success"] = "Expense deleted."; }
            return RedirectToAction("Expenses");
        }

        // ══════════════════════════════════════════
        //  CLAIMS
        // ══════════════════════════════════════════
        public IActionResult Claims()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var list = _db.Claims
                          .Include(c => c.Policy)
                          .Include(c => c.Customer)
                          .OrderByDescending(c => c.CreatedAt).ToList();
            return View(list);
        }

        public IActionResult AddClaim(int? policyId = null)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            ViewBag.Policies  = _db.Policies.Include(p => p.Customer).Where(p => p.Status == "Active").ToList();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            ViewBag.ClaimNumber = "CLM-" + DateTime.Now.ToString("yyyyMMdd") + "-" +
                                  (_db.Claims.Count() + 1).ToString("D4");
            ViewBag.PreselectedPolicyId = policyId;
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult AddClaim(Claim model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Policies  = _db.Policies.Include(p => p.Customer).Where(p => p.Status == "Active").ToList();
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                return View(model);
            }
            model.CreatedAt = DateTime.Now;
            model.Notes = model.Notes ?? string.Empty;
            _db.Claims.Add(model);
            _db.SaveChanges();
            TempData["Success"] = "Claim registered successfully!";
            return RedirectToAction("Claims");
        }

        public IActionResult EditClaim(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var claim = _db.Claims.Find(id);
            if (claim == null) return NotFound();
            ViewBag.Policies  = _db.Policies.Include(p => p.Customer).ToList();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            return View(claim);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult EditClaim(Claim model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Policies  = _db.Policies.Include(p => p.Customer).ToList();
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                return View(model);
            }
            model.Notes = model.Notes ?? string.Empty;
            _db.Claims.Update(model);
            _db.SaveChanges();
            TempData["Success"] = "Claim updated successfully!";
            return RedirectToAction("Claims");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult DeleteClaim(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var claim = _db.Claims.Find(id);
            if (claim != null) { _db.Claims.Remove(claim); _db.SaveChanges(); TempData["Success"] = "Claim deleted."; }
            return RedirectToAction("Claims");
        }

        // ══════════════════════════════════════════
        //  BILLING / INVOICES
        // ══════════════════════════════════════════
        public IActionResult Billing()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var list = _db.Invoices
                          .Include(i => i.Policy)
                          .Include(i => i.Customer)
                          .OrderByDescending(i => i.CreatedAt).ToList();
            return View(list);
        }

        public IActionResult AddInvoice(int? policyId = null)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            ViewBag.Policies  = _db.Policies.Include(p => p.Customer).ToList();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            ViewBag.InvoiceNumber = "INV-" + DateTime.Now.ToString("yyyyMMdd") + "-" +
                                    (_db.Invoices.Count() + 1).ToString("D4");
            ViewBag.PreselectedPolicyId = policyId;
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult AddInvoice(Invoice model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Policies  = _db.Policies.Include(p => p.Customer).ToList();
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                return View(model);
            }
            model.CreatedAt  = DateTime.Now;
            model.IssuedDate = DateTime.Now;
            model.PaymentMethod = model.PaymentMethod ?? string.Empty;
            model.Notes = model.Notes ?? string.Empty;
            _db.Invoices.Add(model);
            _db.SaveChanges();
            TempData["Success"] = "Invoice created successfully!";
            return RedirectToAction("Billing");
        }

        public IActionResult EditInvoice(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var inv = _db.Invoices.Find(id);
            if (inv == null) return NotFound();
            ViewBag.Policies  = _db.Policies.Include(p => p.Customer).ToList();
            ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
            return View(inv);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult EditInvoice(Invoice model)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            if (!ModelState.IsValid)
            {
                ViewBag.Policies  = _db.Policies.Include(p => p.Customer).ToList();
                ViewBag.Customers = _db.Customers.Where(c => c.IsActive).ToList();
                return View(model);
            }
            if (model.Status == "Paid" && model.PaidDate == null)
                model.PaidDate = DateTime.Now;
            model.PaymentMethod = model.PaymentMethod ?? string.Empty;
            model.Notes = model.Notes ?? string.Empty;
            _db.Invoices.Update(model);
            _db.SaveChanges();
            TempData["Success"] = "Invoice updated successfully!";
            return RedirectToAction("Billing");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult DeleteInvoice(int id)
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            var inv = _db.Invoices.Find(id);
            if (inv != null) { _db.Invoices.Remove(inv); _db.SaveChanges(); TempData["Success"] = "Invoice deleted."; }
            return RedirectToAction("Billing");
        }

        // ══════════════════════════════════════════
        //  ESTIMATES
        // ══════════════════════════════════════════
        public IActionResult Estimates()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();
            ViewBag.Customers    = _db.Customers.Where(c => c.IsActive).ToList();
            ViewBag.VehiclesJson = System.Text.Json.JsonSerializer.Serialize(
                _db.Vehicles
                   .Select(v => new { id = v.Id, customerId = v.CustomerId,
                                      label = v.Make + " " + v.Model + " (" + v.RegistrationNo + ")",
                                      marketValue = v.MarketValue })
                   .ToList());
            return View();
        }

        // ══════════════════════════════════════════
        //  REPORTS
        // ══════════════════════════════════════════
        public IActionResult Reports()
        {
            if (!IsAdminLoggedIn()) return RedirectToLogin();

            var now = DateTime.Now;

            ViewBag.TotalCustomers  = _db.Customers.Count(c => c.IsActive);
            ViewBag.TotalVehicles   = _db.Vehicles.Count();
            ViewBag.ActivePolicies  = _db.Policies.Count(p => p.Status == "Active");
            ViewBag.ExpiredPolicies = _db.Policies.Count(p => p.Status == "Expired" || p.Status == "Cancelled");
            ViewBag.TotalClaims     = _db.Claims.Count();
            ViewBag.ApprovedClaims  = _db.Claims.Count(c => c.Status == "Approved");
            ViewBag.PendingClaims   = _db.Claims.Count(c => c.Status == "Pending" || c.Status == "Under Review");
            ViewBag.RejectedClaims  = _db.Claims.Count(c => c.Status == "Rejected");
            ViewBag.TotalRevenue    = _db.Invoices.Where(i => i.Status == "Paid").Sum(i => (decimal?)i.Amount) ?? 0m;
            ViewBag.PendingRevenue  = _db.Invoices.Where(i => i.Status != "Paid").Sum(i => (decimal?)i.Amount) ?? 0m;
            ViewBag.TotalExpenses   = _db.Expenses.Sum(e => (decimal?)e.Amount) ?? 0m;
            ViewBag.TotalPremium    = _db.Policies.Where(p => p.Status == "Active").Sum(p => (decimal?)p.PremiumAmount) ?? 0m;

            ViewBag.ExpiringPolicies = _db.Policies
                .Include(p => p.Customer)
                .Include(p => p.Vehicle)
                .Where(p => p.Status == "Active" && p.EndDate <= now.AddDays(30) && p.EndDate >= now)
                .OrderBy(p => p.EndDate)
                .ToList();

            return View();
        }
    }
}
