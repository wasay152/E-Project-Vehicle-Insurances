# PrimeVehicleInsurance — ASP.NET MVC .NET 8

Premium Vehicle Insurance Management System for Pakistan market.

## Project Structure

```
PrimeVehicleInsurance/
├── PrimeVehicleInsurance.sln         ← Open in Visual Studio 2022
├── PrimeVehicleInsurance.csproj      ← .NET 8 Web App
├── Program.cs                         ← App startup & routing
├── appsettings.json                   ← Configuration
├── Controllers/
│   ├── HomeController.cs              ← Public website (5 pages)
│   └── AdminController.cs             ← Admin panel (9 modules)
├── Views/
│   ├── Shared/
│   │   ├── _Layout.cshtml             ← Public site layout (navbar + footer)
│   │   └── _AdminLayout.cshtml        ← Admin panel layout (sidebar + topbar)
│   ├── Home/                          ← Public pages
│   │   ├── Index.cshtml               ← Homepage
│   │   ├── About.cshtml
│   │   ├── Insurance.cshtml
│   │   ├── Testimonials.cshtml
│   │   └── Contact.cshtml
│   └── Admin/                         ← Admin panel pages
│       ├── Dashboard.cshtml
│       ├── Customers.cshtml
│       ├── Vehicles.cshtml
│       ├── Estimates.cshtml
│       ├── Policies.cshtml
│       ├── Billing.cshtml
│       ├── Claims.cshtml
│       ├── Expenses.cshtml
│       └── Reports.cshtml
└── wwwroot/
    ├── css/
    │   ├── site.css                   ← Public website styles
    │   ├── admin-style.css            ← Admin panel styles
    │   └── admin-components.css       ← Admin UI components
    └── js/
        ├── site.js                    ← Public website JS
        ├── admin-app.js               ← Admin routing & UI controller
        ├── admin-data.js              ← Sample data (PKR, Pakistan)
        ├── admin-pages.js             ← Page renderers (all 9 modules)
        └── admin-charts.js            ← Chart.js configurations
```

## Routes

| URL                  | Description              |
|---------------------|--------------------------|
| `/`                 | Homepage                 |
| `/Home/About`       | About Us                 |
| `/Home/Insurance`   | Types of Insurance       |
| `/Home/Testimonials`| Testimonials             |
| `/Home/Contact`     | Contact Us               |
| `/Admin/Dashboard`  | Admin Dashboard          |
| `/Admin/Customers`  | Customer Management      |
| `/Admin/Vehicles`   | Vehicle Registry         |
| `/Admin/Estimates`  | Premium Estimates        |
| `/Admin/Policies`   | Policy Management        |
| `/Admin/Billing`    | Billing & Invoices       |
| `/Admin/Claims`     | Claims Processing        |
| `/Admin/Expenses`   | Expense Tracking         |
| `/Admin/Reports`    | Reports & Analytics      |

## How to Run

1. Open `PrimeVehicleInsurance.sln` in **Visual Studio 2022**
2. Press **F5** or click **Run** (IIS Express)
3. Public site opens at `https://localhost:xxxx/`
4. Admin panel at `https://localhost:xxxx/Admin/Dashboard`

## Next Steps (Backend Integration)

- Add Entity Framework Core + SQL Server (connection string in appsettings.json)
- Create Models: Customer, Vehicle, Policy, Claim, Billing, Expense
- Add Identity for Admin authentication
- Replace JS localStorage data with real DB calls via AJAX/API controllers
- Add `[Authorize(Roles = "Admin")]` on AdminController
"# vehicle-insurance-mangnment-system" 
