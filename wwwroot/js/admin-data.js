// Database Store for Prime Vehicle Insurance Admin Panel
// Automatically syncs to localStorage to persist user actions across reloads.

const INITIAL_CUSTOMERS = [
    { id: "CUST-1001", name: "Ahmed Raza", email: "ahmed.raza@luxmail.pk", phone: "+92 3765 43210", address: "42, Gold Crest Residency, Clifton, Karachi", status: "Active", joinedDate: "2025-01-15" },
    { id: "CUST-1002", name: "Usman Khan", email: "u.khan@imperial.pk", phone: "+92 3123 45678", address: "Suite 502, Regency Towers, DHA Phase 5, Lahore", status: "Active", joinedDate: "2025-03-22" },
    { id: "CUST-1003", name: "Fatima Malik", email: "fatima.m@malikcorp.pk", phone: "+92 3887 76655", address: "18, Royal Palace Boulevard, F-7, Hyderabad", status: "Active", joinedDate: "2025-04-10" },
    { id: "CUST-1004", name: "Bilal Sheikh", email: "bilal@shaikhinvest.pk", phone: "+92 3766 55443", address: "7B, Signature Estates, Mall Road, Rawalpindi", status: "Inactive", joinedDate: "2024-11-05" },
    { id: "CUST-1005", name: "Sana Qureshi", email: "sana.q@aurum.pk", phone: "+92 3655 44332", address: "Block C, Pinnacle Heights, Gulberg III, Peshawar", status: "Active", joinedDate: "2025-05-18" },
    { id: "CUST-1006", name: "Hassan Ali", email: "hassan.a@vistas.pk", phone: "+92 3544 33221", address: "Flat 403, Emerald Vista, Garden Town, Lahore", status: "Active", joinedDate: "2025-02-28" }
];

const INITIAL_VEHICLES = [
    { number: "KHI-2023-7777", name: "Mercedes-Benz S-Class", model: "S 450 4MATIC", ownerId: "CUST-1001", ownerName: "Ahmed Raza", status: "Active", vin: "WDDFK8HB3LA29831", year: 2023, value: 16500000 },
    { number: "LHR-2024-9999", name: "BMW 7 Series", model: "740i M Sport", ownerId: "CUST-1002", ownerName: "Usman Khan", status: "Active", vin: "WBA71EH05LC38102", year: 2024, value: 17800000 },
    { number: "ISB-2023-0001", name: "Porsche Cayenne", model: "Coupe V6", ownerId: "CUST-1003", ownerName: "Fatima Malik", status: "Active", vin: "WP1AA2AY5KDA8942", year: 2023, value: 14200000 },
    { number: "RWP-2022-2244", name: "Audi Q8", model: "55 TFSI Quattro", ownerId: "CUST-1004", ownerName: "Bilal Sheikh", status: "Expired", vin: "WA1FGCFF3KD74092", year: 2022, value: 11500000 },
    { number: "PSH-2023-5000", name: "Range Rover Sport", model: "Dynamic SE", ownerId: "CUST-1005", ownerName: "Sana Qureshi", status: "Active", vin: "SALLS5ET7PA56184", year: 2023, value: 18900000 },
    { number: "LHR-2021-1122", name: "Jaguar XF", model: "R-Dynamic S", ownerId: "CUST-1006", ownerName: "Hassan Ali", status: "Active", vin: "SAJJA20D5HA92471", year: 2021, value: 7200000 }
];

const INITIAL_POLICIES = [
    { id: "POL-7001", customerId: "CUST-1001", customerName: "Ahmed Raza", vehicleNumber: "KHI-2023-7777", vehicleName: "Mercedes-Benz S-Class", startDate: "2025-01-16", endDate: "2026-01-15", status: "Active", type: "Comprehensive Gold", premium: 185000, coverage: "Own Damage + Third Party + Zero Dep + Engine Protect", details: "Premium luxury coverage with cashless claim settlement at authorized Mercedes-Benz workshops." },
    { id: "POL-7002", customerId: "CUST-1002", customerName: "Usman Khan", vehicleNumber: "LHR-2024-9999", vehicleName: "BMW 7 Series", startDate: "2025-03-23", endDate: "2026-03-22", status: "Active", type: "Comprehensive Gold", premium: 198000, coverage: "Own Damage + Third Party + Roadside Assistance + Return to Invoice", details: "Top-tier premium plan with executive concierge services and premium replacement vehicle benefit." },
    { id: "POL-7003", customerId: "CUST-1003", customerName: "Fatima Malik", vehicleNumber: "ISB-2023-0001", vehicleName: "Porsche Cayenne", startDate: "2025-04-11", endDate: "2026-04-10", status: "Active", type: "Comprehensive Platinum", premium: 225000, coverage: "Full Own Damage + Extended Third Party + Key Replacement + Consumables Cover", details: "Exclusive premium tier policy for sports vehicles covering mechanical breakdown protection and high-limit liability." },
    { id: "POL-7004", customerId: "CUST-1004", customerName: "Bilal Sheikh", vehicleNumber: "RWP-2022-2244", vehicleName: "Audi Q8", startDate: "2023-11-06", endDate: "2024-11-05", status: "Expired", type: "Comprehensive Gold", premium: 145000, coverage: "Own Damage + Third Party + Zero Dep", details: "Standard luxury SUV policy cover. Currently expired." },
    { id: "POL-7005", customerId: "CUST-1005", customerName: "Sana Qureshi", vehicleNumber: "PSH-2023-5000", vehicleName: "Range Rover Sport", startDate: "2025-05-19", endDate: "2026-05-18", status: "Active", type: "Comprehensive Platinum", premium: 240000, coverage: "Full Cover + Zero Depreciation + Tyre Cover + Offroad Protection", details: "Tailored SUV policy offering coverage for luxury off-roading events, water logging damage, and zero dep salvage claims." }
];

const INITIAL_ESTIMATES = [
    { id: "EST-5001", customerId: "CUST-1006", customerName: "Hassan Ali", vehicleNumber: "LHR-2021-1122", vehicleName: "Jaguar XF", date: "2026-06-02", type: "Comprehensive Gold", coverage: "Own Damage + Roadside Assistance", premium: 92000, status: "Pending" },
    { id: "EST-5002", customerId: "CUST-1001", customerName: "Ahmed Raza", vehicleNumber: "KHI-2023-7777", vehicleName: "Mercedes-Benz S-Class", date: "2026-05-25", type: "Comprehensive Platinum", coverage: "Full Cover + Engine Protect", premium: 210000, status: "Converted" },
    { id: "EST-5003", customerId: "CUST-1004", customerName: "Bilal Sheikh", vehicleNumber: "RWP-2022-2244", vehicleName: "Audi Q8", date: "2026-06-08", type: "Comprehensive Gold", coverage: "Own Damage + Third Party + Zero Dep + Engine Protect", premium: 162000, status: "Pending" }
];

const INITIAL_BILLING = [
    { id: "INV-9001", customerName: "Ahmed Raza", policyId: "POL-7001", amount: 185000, date: "2025-01-15", status: "Paid", method: "Wire Transfer" },
    { id: "INV-9002", customerName: "Usman Khan", policyId: "POL-7002", amount: 198000, date: "2025-03-22", status: "Paid", method: "Credit Card (Amex)" },
    { id: "INV-9003", customerName: "Fatima Malik", policyId: "POL-7003", amount: 225000, date: "2025-04-10", status: "Paid", method: "Net Banking" },
    { id: "INV-9004", customerName: "Sana Qureshi", policyId: "POL-7005", amount: 240000, date: "2025-05-18", status: "Pending", method: "Pending" }
];

const INITIAL_CLAIMS = [
    { id: "CLM-3001", customerName: "Ahmed Raza", policyId: "POL-7001", vehicleNumber: "KHI-2023-7777", accidentDate: "2025-06-12", status: "Approved", amount: 450000, description: "Bumper and left headlight damage due to scraping against a pillar in underground parking.", location: "Clifton, Karachi", documents: ["incident_report.pdf", "car_photo_front.jpg"], timeline: [
        { status: "Submitted", date: "2025-06-12", note: "Claim submitted with accident reports and photos." },
        { status: "Under Review", date: "2025-06-14", note: "Surveyor appointed and inspection completed." },
        { status: "Approved", date: "2025-06-16", note: "Authorized amount approved. Disbursed to Mercedes Service Centre." }
    ]},
    { id: "CLM-3002", customerName: "Fatima Malik", policyId: "POL-7003", vehicleNumber: "ISB-2023-0001", accidentDate: "2025-09-02", status: "Under Review", amount: 180000, description: "Windshield cracked from flying debris on the Hyderabad-Lahore Expressway.", location: "Expressway Highway, Hyd", documents: ["dashboard_cam.mp4", "glass_damage_photo.jpg"], timeline: [
        { status: "Submitted", date: "2025-09-02", note: "Claim registered for windshield replacement." },
        { status: "Under Review", date: "2025-09-04", note: "Awaiting glass supply invoice from dealer for cost verification." }
    ]},
    { id: "CLM-3003", customerName: "Usman Khan", policyId: "POL-7002", vehicleNumber: "LHR-2024-9999", accidentDate: "2025-11-20", status: "Rejected", amount: 850000, description: "Engine water ingress damage. Attempted to drive vehicle through deeply flooded underpass.", location: "Gurugram Cybercity", documents: ["police_diary.pdf", "engine_block.jpg"], timeline: [
        { status: "Submitted", date: "2025-11-21", note: "Claim submitted for engine repair costs." },
        { status: "Under Review", date: "2025-11-23", note: "Engine inspected by technical surveyor." },
        { status: "Rejected", date: "2025-11-25", note: "Claim rejected under policy exclusion section 4.2 (deliberate engine cranking in waterlogged area)." }
    ]}
];

const INITIAL_EXPENSES = [
    { id: "EXP-2001", name: "Surveyor Inspections fees", amount: 35000, date: "2026-05-15", category: "Operations", description: "Monthly retainer for independent claims surveyors." },
    { id: "EXP-2002", name: "Premium Office Rent", amount: 180000, date: "2026-06-01", category: "Rent/Office", description: "Rent for the luxury corporate suite in BKC, Karachi." },
    { id: "EXP-2003", name: "Luxury Brochure Printing", amount: 45000, date: "2026-05-20", category: "Marketing", description: "High-grade gold foil print catalog for high net worth individuals." },
    { id: "EXP-2004", name: "Disbursed Windshield Claim (Fatima Malik)", amount: 180000, date: "2025-09-10", category: "Claims Payout", description: "Direct payout for windshield replacement of Porsche Cayenne." },
    { id: "EXP-2005", name: "IT Infrastructure & Hosting", amount: 60000, date: "2026-06-05", category: "Operations", description: "Annual AWS & Salesforce enterprise support cloud charges." }
];

const INITIAL_NOTIFICATIONS = [
    { id: 1, title: "New Claim Submitted", message: "Ahmed Raza registered CLM-3001 for Mercedes S-Class.", time: "10 mins ago", read: false },
    { id: 2, title: "Policy Renewal Approaching", message: "Policy POL-7004 for Bilal Sheikh's Audi Q8 has expired.", time: "2 hours ago", read: false },
    { id: 3, title: "High Value Bill Pending", message: "Invoice INV-9004 for Sana Qureshi is awaiting payment confirmation.", time: "1 day ago", read: true }
];

const INITIAL_ACTIVITIES = [
    { id: 1, type: "policy", message: "New policy POL-7005 created for Sana Qureshi (Range Rover Sport)", time: "2 hours ago" },
    { id: 2, type: "claim", message: "Claim CLM-3002 shifted to Under Review status (Fatima Malik)", time: "4 hours ago" },
    { id: 3, type: "payment", message: "Payment of ₹2,25,000 received from Fatima Malik for INV-9003", time: "1 day ago" },
    { id: 4, type: "policy", message: "Hassan Ali converted Estimate EST-5002 into Policy POL-7006", time: "3 days ago" },
    { id: 5, type: "expense", message: "Added operation expense: ₹35,000 Surveyor Inspection fees", time: "4 days ago" }
];

// DB Class with Local Storage syncing
class DB {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem("pv_customers")) {
            localStorage.setItem("pv_customers", JSON.stringify(INITIAL_CUSTOMERS));
            localStorage.setItem("pv_vehicles", JSON.stringify(INITIAL_VEHICLES));
            localStorage.setItem("pv_policies", JSON.stringify(INITIAL_POLICIES));
            localStorage.setItem("pv_estimates", JSON.stringify(INITIAL_ESTIMATES));
            localStorage.setItem("pv_billing", JSON.stringify(INITIAL_BILLING));
            localStorage.setItem("pv_claims", JSON.stringify(INITIAL_CLAIMS));
            localStorage.setItem("pv_expenses", JSON.stringify(INITIAL_EXPENSES));
            localStorage.setItem("pv_notifications", JSON.stringify(INITIAL_NOTIFICATIONS));
            localStorage.setItem("pv_activities", JSON.stringify(INITIAL_ACTIVITIES));
        }
    }

    // Helper getters
    getCustomers() { return JSON.parse(localStorage.getItem("pv_customers")); }
    getVehicles() { return JSON.parse(localStorage.getItem("pv_vehicles")); }
    getPolicies() { return JSON.parse(localStorage.getItem("pv_policies")); }
    getEstimates() { return JSON.parse(localStorage.getItem("pv_estimates")); }
    getBilling() { return JSON.parse(localStorage.getItem("pv_billing")); }
    getClaims() { return JSON.parse(localStorage.getItem("pv_claims")); }
    getExpenses() { return JSON.parse(localStorage.getItem("pv_expenses")); }
    getNotifications() { return JSON.parse(localStorage.getItem("pv_notifications")); }
    getActivities() { return JSON.parse(localStorage.getItem("pv_activities")); }

    // Helper setters
    saveCustomers(data) { localStorage.setItem("pv_customers", JSON.stringify(data)); }
    saveVehicles(data) { localStorage.setItem("pv_vehicles", JSON.stringify(data)); }
    savePolicies(data) { localStorage.setItem("pv_policies", JSON.stringify(data)); }
    saveEstimates(data) { localStorage.setItem("pv_estimates", JSON.stringify(data)); }
    saveBilling(data) { localStorage.setItem("pv_billing", JSON.stringify(data)); }
    saveClaims(data) { localStorage.setItem("pv_claims", JSON.stringify(data)); }
    saveExpenses(data) { localStorage.setItem("pv_expenses", JSON.stringify(data)); }
    saveNotifications(data) { localStorage.setItem("pv_notifications", JSON.stringify(data)); }
    saveActivities(data) { localStorage.setItem("pv_activities", JSON.stringify(data)); }

    // Activity Logger
    addActivity(type, message) {
        const activities = this.getActivities();
        const newAct = {
            id: Date.now(),
            type: type,
            message: message,
            time: "Just now"
        };
        activities.unshift(newAct); // add to top
        this.saveActivities(activities.slice(0, 15)); // keep last 15
        
        // Dispatch event for UI updates
        window.dispatchEvent(new Event("activity_update"));
    }

    // Notification Logger
    addNotification(title, message) {
        const notifications = this.getNotifications();
        const newNotif = {
            id: Date.now(),
            title: title,
            message: message,
            time: "Just now",
            read: false
        };
        notifications.unshift(newNotif);
        this.saveNotifications(notifications.slice(0, 20));
        
        window.dispatchEvent(new Event("notification_update"));
    }
}

const db = new DB();
window.db = db; // Global export
