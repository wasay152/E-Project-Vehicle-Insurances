// Page Templates and Renders for Prime Vehicle Admin Panel
// Contains dynamic HTML generation, Search/Filter, Pagination, Form handling, and Modals.

// Format currency helper
function formatINR(num) {
    return '₨ ' + new Intl.NumberFormat('en-PK', {
        maximumFractionDigits: 0
    }).format(num);
}

// ==========================================================
// 1. DASHBOARD PAGE RENDERER
// ==========================================================
function renderDashboard(container) {
    // Calculate Stats
    const customers = db.getCustomers();
    const vehicles = db.getVehicles();
    const policies = db.getPolicies();
    const claims = db.getClaims();
    const billing = db.getBilling();
    const expenses = db.getExpenses();

    const activePolicies = policies.filter(p => p.status === 'Active').length;
    
    const totalRevenue = billing
        .filter(b => b.status === 'Paid')
        .reduce((sum, b) => sum + b.amount, 0);

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const recentActivities = db.getActivities().slice(0, 5);

    let html = `
        <div class="stats-grid">
            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${customers.length}</div>
                        <div class="stat-label">Total Customers</div>
                    </div>
                    <div class="stat-icon-container"><i class="fa-solid fa-users"></i></div>
                </div>
                <div class="stat-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> +12% this month</div>
            </div>
            
            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${vehicles.length}</div>
                        <div class="stat-label">Total Vehicles</div>
                    </div>
                    <div class="stat-icon-container"><i class="fa-solid fa-car"></i></div>
                </div>
                <div class="stat-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> +8% this month</div>
            </div>

            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${activePolicies}</div>
                        <div class="stat-label">Active Policies</div>
                    </div>
                    <div class="stat-icon-container"><i class="fa-solid fa-file-shield"></i></div>
                </div>
                <div class="stat-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> +15% active</div>
            </div>

            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${claims.length}</div>
                        <div class="stat-label">Claims Registered</div>
                    </div>
                    <div class="stat-icon-container"><i class="fa-solid fa-car-burst"></i></div>
                </div>
                <div class="stat-trend trend-down"><i class="fa-solid fa-arrow-trend-down"></i> -4% claims drop</div>
            </div>

            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${formatINR(totalRevenue)}</div>
                        <div class="stat-label">Total Revenue</div>
                    </div>
                    <div class="stat-icon-container"><i class="fa-solid fa-circle-dollar-to-slot"></i></div>
                </div>
                <div class="stat-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> +18% growth</div>
            </div>

            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${formatINR(totalExpenses)}</div>
                        <div class="stat-label">Total Expenses</div>
                    </div>
                    <div class="stat-icon-container"><i class="fa-solid fa-wallet"></i></div>
                </div>
                <div class="stat-trend trend-up" style="color:#666;"><i class="fa-solid fa-minus"></i> Stable spend</div>
            </div>
        </div>

        <div style="display:grid; grid-template-columns: 2fr 1fr; gap:24px; margin-bottom:32px;">
            <!-- Charts Section -->
            <div class="card" style="padding: 24px;">
                <div class="card-header" style="margin-bottom:15px; border-bottom:none; padding-bottom:0;">
                    <h3 class="card-title"><i class="fa-solid fa-chart-simple" style="color:var(--color-accent-gold);"></i> Monthly Policy Issuance</h3>
                    <span style="font-size:11px; color:#888;">(Jan - Jun 2026)</span>
                </div>
                <div style="height: 240px; position: relative;">
                    <canvas id="salesChart"></canvas>
                </div>
            </div>

            <!-- Quick Action Buttons -->
            <div class="card card-dark" style="display: flex; flex-direction: column; justify-content: center; gap: 15px;">
                <h3 class="card-title" style="margin-bottom:10px;"><i class="fa-solid fa-bolt-lightning"></i> Quick Commands</h3>
                <button class="btn btn-primary" onclick="openAddCustomerModal()"><i class="fa-solid fa-user-plus"></i> Add Customer</button>
                <button class="btn btn-outline" onclick="window.location.href='policies.html?action=openCreate'"><i class="fa-solid fa-shield-heart"></i> Create Policy</button>
                <button class="btn btn-dark" onclick="window.location.href='billing.html?action=openGenerate'"><i class="fa-solid fa-file-invoice-dollar" style="color:var(--color-accent-gold);"></i> Generate Bill</button>
                <button class="btn btn-dark" onclick="window.location.href='reports.html'"><i class="fa-solid fa-chart-pie" style="color:var(--color-accent-gold);"></i> View Reports</button>
            </div>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
            <!-- Recent Activities Section -->
            <div class="card" style="background:#ffffff;">
                <div class="card-header">
                    <h3 class="card-title"><i class="fa-solid fa-clock-rotate-left" style="color:var(--color-accent-gold);"></i> Recent Activities Log</h3>
                </div>
                <ul class="dropdown-list" style="max-height: inherit; overflow: visible;">
                    ${recentActivities.map(act => {
                        let icon = "fa-file-shield";
                        let iconColor = "var(--color-accent-gold)";
                        if (act.type === "claim") { icon = "fa-car-burst"; iconColor = "#dc3545"; }
                        if (act.type === "payment") { icon = "fa-circle-check"; iconColor = "#198754"; }
                        if (act.type === "expense") { icon = "fa-receipt"; iconColor = "#666"; }
                        
                        return `
                        <li class="dropdown-item" style="border-bottom: 1px solid #eee; cursor:default; padding: 12px 0;">
                            <div style="display:flex; gap:12px; align-items:center;">
                                <div style="width:36px; height:36px; border-radius:50%; background:#f5f5f5; display:flex; align-items:center; justify-content:center; color:${iconColor};">
                                    <i class="fa-solid ${icon}"></i>
                                </div>
                                <div style="flex-grow:1;">
                                    <div class="dropdown-item-title" style="color:#222; font-weight:500;">${act.message}</div>
                                    <div class="dropdown-item-time" style="color:#888;">${act.time}</div>
                                </div>
                            </div>
                        </li>`;
                    }).join("")}
                </ul>
            </div>

            <!-- Revenue vs Expenses Chart -->
            <div class="card">
                <div class="card-header" style="margin-bottom:15px; border-bottom:none; padding-bottom:0;">
                    <h3 class="card-title"><i class="fa-solid fa-chart-column" style="color:var(--color-accent-gold);"></i> Performance Overview</h3>
                </div>
                <div style="height: 240px; position: relative;">
                    <canvas id="revExpChart"></canvas>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Load Charts
    initDashboardCharts();
}

// ==========================================================
// 2. CUSTOMERS PAGE RENDERER
// ==========================================================
let customerPageState = { search: "", filter: "All", page: 1, limit: 5 };

function renderCustomers(container) {
    let customers = db.getCustomers();
    
    // Apply Search
    if (customerPageState.search) {
        const q = customerPageState.search.toLowerCase();
        customers = customers.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.phone.includes(q));
    }
    
    // Apply Filter
    if (customerPageState.filter !== "All") {
        customers = customers.filter(c => c.status === customerPageState.filter);
    }
    
    // Pagination calculation
    const totalItems = customers.length;
    const totalPages = Math.ceil(totalItems / customerPageState.limit) || 1;
    if (customerPageState.page > totalPages) customerPageState.page = totalPages;
    const startIndex = (customerPageState.page - 1) * customerPageState.limit;
    const paginatedCustomers = customers.slice(startIndex, startIndex + customerPageState.limit);

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold);">Customer Registry</h2>
            <div style="display:flex; gap:12px;">
                <button class="btn btn-outline btn-sm" onclick="exportCustomersCSV()"><i class="fa-solid fa-file-excel"></i> Export Excel</button>
                <button class="btn btn-primary btn-sm" onclick="openAddCustomerModal()"><i class="fa-solid fa-plus"></i> Add Customer</button>
            </div>
        </div>

        <div class="card" style="padding: 0; overflow:hidden;">
            <!-- Filters Header -->
            <div style="padding: 20px; display:flex; gap:16px; align-items:center; background:#fafafa; border-bottom:1px solid var(--color-border-gray);">
                <div style="position:relative; flex-grow:1; max-width: 320px;">
                    <i class="fa-solid fa-magnifying-glass" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#888;"></i>
                    <input type="text" id="cust-search" class="form-control" style="padding-left:36px;" placeholder="Search by name, ID, phone..." value="${customerPageState.search}">
                </div>
                
                <select id="cust-filter" class="form-control" style="max-width:180px; margin-bottom:0;">
                    <option value="All" ${customerPageState.filter === 'All' ? 'selected' : ''}>All Statuses</option>
                    <option value="Active" ${customerPageState.filter === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Inactive" ${customerPageState.filter === 'Inactive' ? 'selected' : ''}>Inactive</option>
                </select>
            </div>

            <!-- Table -->
            <div class="table-responsive">
                <table class="table-luxury">
                    <thead>
                        <tr>
                            <th>Customer ID</th>
                            <th>Name</th>
                            <th>Phone Number</th>
                            <th>Address</th>
                            <th>Status</th>
                            <th style="text-align:right;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paginatedCustomers.length === 0 ? `<tr><td colspan="6" style="text-align:center; padding:30px; color:#666;">No customers found.</td></tr>` : 
                        paginatedCustomers.map(c => `
                            <tr>
                                <td style="font-family:'Courier New', monospace; font-weight:700; color:#555;">${c.id}</td>
                                <td style="font-weight:600;">${c.name}</td>
                                <td>${c.phone}</td>
                                <td style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${c.address}">${c.address}</td>
                                <td>
                                    <span class="badge-status ${c.status === 'Active' ? 'status-active' : 'status-inactive'}">${c.status}</span>
                                </td>
                                <td style="text-align:right;">
                                    <div style="display:inline-flex; gap:8px;">
                                        <button class="btn-action btn-view" title="View details" onclick="viewCustomerDetails('${c.id}')"><i class="fa-solid fa-eye"></i></button>
                                        <button class="btn-action btn-edit" title="Edit portfolio" onclick="openEditCustomerModal('${c.id}')"><i class="fa-solid fa-pen"></i></button>
                                        <button class="btn-action btn-delete" title="Delete account" onclick="deleteCustomer('${c.id}')"><i class="fa-solid fa-trash-can"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <!-- Pagination Footer -->
            <div style="padding: 16px 20px; display:flex; justify-content:space-between; align-items:center; background:#fafafa; border-top:1px solid var(--color-border-gray);">
                <div style="font-size:12px; color:#666;">
                    Showing ${totalItems === 0 ? 0 : startIndex + 1} to ${Math.min(startIndex + customerPageState.limit, totalItems)} of ${totalItems} Records
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                    <button class="btn btn-dark btn-sm" ${customerPageState.page === 1 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} onclick="changeCustomerPage(${customerPageState.page - 1})"><i class="fa-solid fa-chevron-left"></i></button>
                    <span style="font-size:12px; color:#222; font-weight:600;">Page ${customerPageState.page} of ${totalPages}</span>
                    <button class="btn btn-dark btn-sm" ${customerPageState.page === totalPages ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} onclick="changeCustomerPage(${customerPageState.page + 1})"><i class="fa-solid fa-chevron-right"></i></button>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;

    // Attach search & filter handlers
    document.getElementById("cust-search").addEventListener("input", function(e) {
        customerPageState.search = e.target.value;
        customerPageState.page = 1;
        renderCustomers(container);
    });
    
    document.getElementById("cust-filter").addEventListener("change", function(e) {
        customerPageState.filter = e.target.value;
        customerPageState.page = 1;
        renderCustomers(container);
    });
}

function changeCustomerPage(p) {
    customerPageState.page = p;
    renderCustomers(document.getElementById("app-view"));
}

function exportCustomersCSV() {
    const data = db.getCustomers();
    let csv = "Customer ID,Name,Email,Phone,Address,Status,Joined Date\n";
    data.forEach(c => {
        csv += `"${c.id}","${c.name}","${c.email}","${c.phone}","${c.address.replace(/"/g, '""')}","${c.status}","${c.joinedDate}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "Prime_Vehicle_Customers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Add/Edit Customer Forms Modals
function openAddCustomerModal() {
    const modal = document.getElementById("form-modal");
    document.getElementById("form-modal-title").innerText = "Add Premium Client Portfolio";
    
    const body = document.getElementById("form-modal-body");
    body.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Client Name</label>
                <input type="text" id="fc-name" class="form-control" required placeholder="e.g. Aditi Rao">
            </div>
            <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" id="fc-email" class="form-control" required placeholder="e.g. aditi@domain.com">
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Phone Number</label>
                <input type="text" id="fc-phone" class="form-control" required placeholder="+91 99887 76655">
            </div>
            <div class="form-group">
                <label class="form-label">Account Status</label>
                <select id="fc-status" class="form-control">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Physical Address</label>
            <textarea id="fc-address" class="form-control" required placeholder="Enter complete billing/residential address..."></textarea>
        </div>
    `;

    const form = document.getElementById("generic-modal-form");
    form.onsubmit = function(e) {
        e.preventDefault();
        const customers = db.getCustomers();
        const nextId = "CUST-" + (parseInt(customers[customers.length - 1].id.split("-")[1]) + 1);
        
        const newCust = {
            id: nextId,
            name: document.getElementById("fc-name").value,
            email: document.getElementById("fc-email").value,
            phone: document.getElementById("fc-phone").value,
            status: document.getElementById("fc-status").value,
            address: document.getElementById("fc-address").value,
            joinedDate: new Date().toISOString().split('T')[0]
        };
        
        customers.push(newCust);
        db.saveCustomers(customers);
        db.addActivity("policy", `Registered new customer ${newCust.name} (${newCust.id})`);
        db.addNotification("New Account Created", `Portfolio set up for client ${newCust.name}`);
        
        closeModal("form-modal");
        renderCustomers(document.getElementById("app-view"));
    };

    openModal("form-modal");
}

function openEditCustomerModal(id) {
    const customers = db.getCustomers();
    const c = customers.find(item => item.id === id);
    if (!c) return;

    const modal = document.getElementById("form-modal");
    document.getElementById("form-modal-title").innerText = `Edit Portfolio: ${c.name}`;
    
    const body = document.getElementById("form-modal-body");
    body.innerHTML = `
        <input type="hidden" id="fc-id" value="${c.id}">
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Client Name</label>
                <input type="text" id="fc-name" class="form-control" required value="${c.name}">
            </div>
            <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" id="fc-email" class="form-control" required value="${c.email}">
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Phone Number</label>
                <input type="text" id="fc-phone" class="form-control" required value="${c.phone}">
            </div>
            <div class="form-group">
                <label class="form-label">Account Status</label>
                <select id="fc-status" class="form-control">
                    <option value="Active" ${c.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Inactive" ${c.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Physical Address</label>
            <textarea id="fc-address" class="form-control" required>${c.address}</textarea>
        </div>
    `;

    const form = document.getElementById("generic-modal-form");
    form.onsubmit = function(e) {
        e.preventDefault();
        const list = db.getCustomers();
        const index = list.findIndex(item => item.id === id);
        
        if (index !== -1) {
            list[index].name = document.getElementById("fc-name").value;
            list[index].email = document.getElementById("fc-email").value;
            list[index].phone = document.getElementById("fc-phone").value;
            list[index].status = document.getElementById("fc-status").value;
            list[index].address = document.getElementById("fc-address").value;
            db.saveCustomers(list);
            
            db.addActivity("policy", `Updated customer details for ${list[index].name}`);
        }
        
        closeModal("form-modal");
        renderCustomers(document.getElementById("app-view"));
    };

    openModal("form-modal");
}

function deleteCustomer(id) {
    if (confirm(`Are you sure you want to delete client record ${id}? This cannot be undone.`)) {
        let list = db.getCustomers();
        const client = list.find(item => item.id === id);
        list = list.filter(item => item.id !== id);
        db.saveCustomers(list);
        
        db.addActivity("expense", `Deleted customer portfolio: ${client ? client.name : id}`);
        renderCustomers(document.getElementById("app-view"));
    }
}

// Tab switcher logic for client profile modal
function viewCustomerDetails(id) {
    const customer = db.getCustomers().find(c => c.id === id);
    if (!customer) return;

    // Filter secondary tabs data
    const vehicles = db.getVehicles().filter(v => v.ownerId === id);
    const policies = db.getPolicies().filter(p => p.customerId === id);
    const claims = db.getClaims().filter(cl => policies.some(p => p.id === cl.policyId));
    const bills = db.getBilling().filter(b => policies.some(p => p.id === b.policyId));

    document.getElementById("customer-modal-title").innerText = `Portfolio Report: ${customer.name}`;
    
    // Default render for profile info tab
    const detailBox = document.getElementById("cust-modal-content");
    
    // Set global tab functions
    window.custTabPersonal = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-top:10px;">
            <div>
                <p style="margin-bottom:8px;"><strong>Full Name:</strong> ${customer.name}</p>
                <p style="margin-bottom:8px;"><strong>Portfolio Code:</strong> ${customer.id}</p>
                <p style="margin-bottom:8px;"><strong>Communication Email:</strong> ${customer.email}</p>
                <p style="margin-bottom:8px;"><strong>Registered Phone:</strong> ${customer.phone}</p>
            </div>
            <div>
                <p style="margin-bottom:8px;"><strong>Joined Date:</strong> ${customer.joinedDate}</p>
                <p style="margin-bottom:8px;"><strong>Current Status:</strong> <span class="badge-status ${customer.status === 'Active' ? 'status-active' : 'status-inactive'}">${customer.status}</span></p>
                <p style="margin-bottom:8px;"><strong>Billing Address:</strong> <br>${customer.address}</p>
            </div>
        </div>
        <div style="margin-top:20px; border-top:1px solid #eee; padding-top:15px;">
            <h4 style="font-size:13px; font-weight:700; text-transform:uppercase; margin-bottom:10px; color:var(--color-accent-gold-dark);">Insured Fleet (${vehicles.length})</h4>
            ${vehicles.length === 0 ? '<p style="color:#888; font-size:12px;">No vehicles logged for this profile.</p>' : `
                <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap:10px;">
                    ${vehicles.map(v => `
                        <div style="padding:10px; background:#f9f9f9; border-radius:6px; border:1px solid #eee;">
                            <strong style="font-size:12px; color:#222;">${v.name}</strong>
                            <div style="font-size:10px; color:#666;">Model: ${v.model}</div>
                            <div style="font-size:10px; font-family:monospace; color:var(--color-accent-gold-dark);">${v.number}</div>
                        </div>
                    `).join("")}
                </div>
            `}
        </div>
    `;

    window.custTabPolicies = `
        <div style="margin-top:10px;">
            <h4 style="font-size:13px; font-weight:700; text-transform:uppercase; margin-bottom:12px; color:var(--color-accent-gold-dark);">Active Coverages</h4>
            ${policies.length === 0 ? '<p style="color:#888; font-size:12px;">No policy coverages exists.</p>' : `
                <table class="table-luxury" style="font-size:11px;">
                    <thead>
                        <tr>
                            <th>Policy No.</th>
                            <th>Vehicle</th>
                            <th>Validity Range</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${policies.map(p => `
                            <tr>
                                <td><strong>${p.id}</strong></td>
                                <td>${p.vehicleName}</td>
                                <td>${p.startDate} - ${p.endDate}</td>
                                <td>${formatINR(p.premium)}</td>
                                <td><span class="badge-status ${p.status === 'Active' ? 'status-active' : 'status-expired'}">${p.status}</span></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            `}
        </div>
    `;

    window.custTabClaims = `
        <div style="margin-top:10px;">
            <h4 style="font-size:13px; font-weight:700; text-transform:uppercase; margin-bottom:12px; color:var(--color-accent-gold-dark);">Insured Claims Log</h4>
            ${claims.length === 0 ? '<p style="color:#888; font-size:12px;">No historical claims for this customer portfolio.</p>' : `
                <table class="table-luxury" style="font-size:11px;">
                    <thead>
                        <tr>
                            <th>Claim No.</th>
                            <th>Policy</th>
                            <th>Disaster Date</th>
                            <th>Requested Payout</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${claims.map(c => `
                            <tr>
                                <td><strong>${c.id}</strong></td>
                                <td>${c.policyId}</td>
                                <td>${c.accidentDate}</td>
                                <td>${formatINR(c.amount)}</td>
                                <td><span class="badge-status ${c.status === 'Approved' ? 'status-approved' : (c.status === 'Rejected' ? 'status-rejected' : 'status-pending')}">${c.status}</span></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            `}
        </div>
    `;

    window.custTabPayments = `
        <div style="margin-top:10px;">
            <h4 style="font-size:13px; font-weight:700; text-transform:uppercase; margin-bottom:12px; color:var(--color-accent-gold-dark);">Invoice Log</h4>
            ${bills.length === 0 ? '<p style="color:#888; font-size:12px;">No transactions recorded.</p>' : `
                <table class="table-luxury" style="font-size:11px;">
                    <thead>
                        <tr>
                            <th>Invoice ID</th>
                            <th>Policy Code</th>
                            <th>Amount Paid</th>
                            <th>Date Issued</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${bills.map(b => `
                            <tr>
                                <td><strong>${b.id}</strong></td>
                                <td>${b.policyId}</td>
                                <td>${formatINR(b.amount)}</td>
                                <td>${b.date}</td>
                                <td><span class="badge-status ${b.status === 'Paid' ? 'status-approved' : 'status-pending'}">${b.status}</span></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            `}
        </div>
    `;

    // Load initial personal info tab
    detailBox.innerHTML = window.custTabPersonal;
    
    // Bind Tab Click events
    const tabButtons = document.querySelectorAll("#customer-modal .modal-tab-btn");
    tabButtons.forEach(btn => {
        btn.classList.remove("active");
        if(btn.dataset.tab === "cust-tab-personal") btn.classList.add("active");
        
        btn.onclick = function() {
            tabButtons.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            
            const target = this.dataset.tab;
            if(target === "cust-tab-personal") detailBox.innerHTML = window.custTabPersonal;
            if(target === "cust-tab-policies") detailBox.innerHTML = window.custTabPolicies;
            if(target === "cust-tab-claims") detailBox.innerHTML = window.custTabClaims;
            if(target === "cust-tab-payments") detailBox.innerHTML = window.custTabPayments;
        };
    });

    openModal("customer-modal");
}

// ==========================================================
// 3. VEHICLES PAGE RENDERER
// ==========================================================
let vehiclePageState = { search: "", page: 1, limit: 5 };

function renderVehicles(container) {
    let list = db.getVehicles();
    
    // Apply search
    if (vehiclePageState.search) {
        const q = vehiclePageState.search.toLowerCase();
        list = list.filter(v => v.number.toLowerCase().includes(q) || v.name.toLowerCase().includes(q) || v.ownerName.toLowerCase().includes(q));
    }

    const totalItems = list.length;
    const totalPages = Math.ceil(totalItems / vehiclePageState.limit) || 1;
    if (vehiclePageState.page > totalPages) vehiclePageState.page = totalPages;
    const startIndex = (vehiclePageState.page - 1) * vehiclePageState.limit;
    const paginated = list.slice(startIndex, startIndex + vehiclePageState.limit);

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold);">Insured Assets Registry</h2>
            <button class="btn btn-primary btn-sm" onclick="openAddVehicleModal()"><i class="fa-solid fa-plus"></i> Add Vehicle</button>
        </div>

        <div class="card" style="padding: 0; overflow:hidden;">
            <div style="padding: 20px; display:flex; gap:16px; align-items:center; background:#fafafa; border-bottom:1px solid var(--color-border-gray);">
                <div style="position:relative; flex-grow:1; max-width: 320px;">
                    <i class="fa-solid fa-magnifying-glass" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#888;"></i>
                    <input type="text" id="vehicle-search" class="form-control" style="padding-left:36px;" placeholder="Search vehicle number, name, owner..." value="${vehiclePageState.search}">
                </div>
            </div>

            <div class="table-responsive">
                <table class="table-luxury">
                    <thead>
                        <tr>
                            <th>Vehicle Plate</th>
                            <th>Asset Name</th>
                            <th>Model Description</th>
                            <th>Owner Name</th>
                            <th>Insured Value (IDV)</th>
                            <th>Insurance Status</th>
                            <th style="text-align:right;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paginated.length === 0 ? `<tr><td colspan="7" style="text-align:center; padding:30px; color:#666;">No vehicles located.</td></tr>` : 
                        paginated.map(v => `
                            <tr>
                                <td style="font-family:'Courier New', monospace; font-weight:700; color:var(--color-accent-gold-dark);">${v.number}</td>
                                <td style="font-weight:600;">${v.name}</td>
                                <td>${v.model} (${v.year})</td>
                                <td>${v.ownerName}</td>
                                <td>${formatINR(v.value)}</td>
                                <td>
                                    <span class="badge-status ${v.status === 'Active' ? 'status-active' : 'status-expired'}">${v.status}</span>
                                </td>
                                <td style="text-align:right;">
                                    <div style="display:inline-flex; gap:8px;">
                                        <button class="btn-action btn-view" title="Inspect ledger" onclick="viewVehicleDetails('${v.number}')"><i class="fa-solid fa-eye"></i></button>
                                        <button class="btn-action btn-edit" title="Modify details" onclick="openEditVehicleModal('${v.number}')"><i class="fa-solid fa-pen"></i></button>
                                        <button class="btn-action btn-delete" title="Purge asset" onclick="deleteVehicle('${v.number}')"><i class="fa-solid fa-trash-can"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
            <div style="padding: 16px 20px; display:flex; justify-content:space-between; align-items:center; background:#fafafa; border-top:1px solid var(--color-border-gray);">
                <div style="font-size:12px; color:#666;">
                    Showing ${totalItems === 0 ? 0 : startIndex + 1} to ${Math.min(startIndex + vehiclePageState.limit, totalItems)} of ${totalItems} Assets
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                    <button class="btn btn-dark btn-sm" ${vehiclePageState.page === 1 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} onclick="changeVehiclePage(${vehiclePageState.page - 1})"><i class="fa-solid fa-chevron-left"></i></button>
                    <span style="font-size:12px; color:#222; font-weight:600;">Page ${vehiclePageState.page} of ${totalPages}</span>
                    <button class="btn btn-dark btn-sm" ${vehiclePageState.page === totalPages ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} onclick="changeVehiclePage(${vehiclePageState.page + 1})"><i class="fa-solid fa-chevron-right"></i></button>
                </div>
            </div>
        </div>
    `;
    container.innerHTML = html;

    // Attach search handlers
    document.getElementById("vehicle-search").addEventListener("input", function(e) {
        vehiclePageState.search = e.target.value;
        vehiclePageState.page = 1;
        renderVehicles(container);
    });
}

function changeVehiclePage(p) {
    vehiclePageState.page = p;
    renderVehicles(document.getElementById("app-view"));
}

function openAddVehicleModal() {
    const modal = document.getElementById("form-modal");
    document.getElementById("form-modal-title").innerText = "Add Luxury Insured Asset";
    const customers = db.getCustomers();

    const body = document.getElementById("form-modal-body");
    body.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Vehicle Registration No.</label>
                <input type="text" id="fv-num" class="form-control" required placeholder="e.g. MH-01-AB-1234">
            </div>
            <div class="form-group">
                <label class="form-label">Client / Owner</label>
                <select id="fv-owner" class="form-control" required>
                    ${customers.map(c => `<option value="${c.id}">${c.name} (${c.id})</option>`).join("")}
                </select>
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Vehicle Brand</label>
                <input type="text" id="fv-name" class="form-control" required placeholder="e.g. BMW 5 Series">
            </div>
            <div class="form-group">
                <label class="form-label">Model Variant</label>
                <input type="text" id="fv-model" class="form-control" required placeholder="e.g. 520d Luxury Line">
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Manufacture Year</label>
                <input type="number" id="fv-year" class="form-control" required min="2000" max="2027" value="2024">
            </div>
            <div class="form-group">
                <label class="form-label">Declared Value (IDV in ₹)</label>
                <input type="number" id="fv-val" class="form-control" required placeholder="e.g. 6500000">
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Chassis VIN Code</label>
                <input type="text" id="fv-vin" class="form-control" required placeholder="17 Digit unique VIN code">
            </div>
            <div class="form-group">
                <label class="form-label">Coverage Status</label>
                <select id="fv-status" class="form-control">
                    <option value="Active">Active</option>
                    <option value="Expired">Expired</option>
                </select>
            </div>
        </div>
    `;

    const form = document.getElementById("generic-modal-form");
    form.onsubmit = function(e) {
        e.preventDefault();
        const vehicles = db.getVehicles();
        const ownerSelect = document.getElementById("fv-owner");
        const ownerId = ownerSelect.value;
        const ownerName = ownerSelect.options[ownerSelect.selectedIndex].text.split(" (")[0];

        const newV = {
            number: document.getElementById("fv-num").value.toUpperCase(),
            name: document.getElementById("fv-name").value,
            model: document.getElementById("fv-model").value,
            ownerId: ownerId,
            ownerName: ownerName,
            year: parseInt(document.getElementById("fv-year").value),
            value: parseFloat(document.getElementById("fv-val").value),
            vin: document.getElementById("fv-vin").value.toUpperCase(),
            status: document.getElementById("fv-status").value
        };

        vehicles.push(newV);
        db.saveVehicles(vehicles);
        db.addActivity("policy", `Registered vehicle ${newV.number} for owner ${newV.ownerName}`);
        
        closeModal("form-modal");
        renderVehicles(document.getElementById("app-view"));
    };

    openModal("form-modal");
}

function openEditVehicleModal(number) {
    const list = db.getVehicles();
    const v = list.find(item => item.number === number);
    if (!v) return;

    const modal = document.getElementById("form-modal");
    document.getElementById("form-modal-title").innerText = `Edit Asset: ${v.name}`;
    const customers = db.getCustomers();

    const body = document.getElementById("form-modal-body");
    body.innerHTML = `
        <input type="hidden" id="fv-num" value="${v.number}">
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Vehicle Plate</label>
                <input type="text" class="form-control" disabled value="${v.number}">
            </div>
            <div class="form-group">
                <label class="form-label">Client / Owner</label>
                <select id="fv-owner" class="form-control" required>
                    ${customers.map(c => `<option value="${c.id}" ${c.id === v.ownerId ? 'selected' : ''}>${c.name} (${c.id})</option>`).join("")}
                </select>
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Vehicle Brand</label>
                <input type="text" id="fv-name" class="form-control" required value="${v.name}">
            </div>
            <div class="form-group">
                <label class="form-label">Model Variant</label>
                <input type="text" id="fv-model" class="form-control" required value="${v.model}">
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Manufacture Year</label>
                <input type="number" id="fv-year" class="form-control" required min="2000" max="2027" value="${v.year}">
            </div>
            <div class="form-group">
                <label class="form-label">Insured Value (₹)</label>
                <input type="number" id="fv-val" class="form-control" required value="${v.value}">
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">VIN Code</label>
                <input type="text" id="fv-vin" class="form-control" required value="${v.vin}">
            </div>
            <div class="form-group">
                <label class="form-label">Coverage Status</label>
                <select id="fv-status" class="form-control">
                    <option value="Active" ${v.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Expired" ${v.status === 'Expired' ? 'selected' : ''}>Expired</option>
                </select>
            </div>
        </div>
    `;

    const form = document.getElementById("generic-modal-form");
    form.onsubmit = function(e) {
        e.preventDefault();
        const vList = db.getVehicles();
        const index = vList.findIndex(item => item.number === number);
        const ownerSelect = document.getElementById("fv-owner");
        const ownerId = ownerSelect.value;
        const ownerName = ownerSelect.options[ownerSelect.selectedIndex].text.split(" (")[0];

        if (index !== -1) {
            vList[index].name = document.getElementById("fv-name").value;
            vList[index].model = document.getElementById("fv-model").value;
            vList[index].ownerId = ownerId;
            vList[index].ownerName = ownerName;
            vList[index].year = parseInt(document.getElementById("fv-year").value);
            vList[index].value = parseFloat(document.getElementById("fv-val").value);
            vList[index].vin = document.getElementById("fv-vin").value.toUpperCase();
            vList[index].status = document.getElementById("fv-status").value;
            db.saveVehicles(vList);
            
            db.addActivity("policy", `Updated details for asset ${number}`);
        }
        closeModal("form-modal");
        renderVehicles(document.getElementById("app-view"));
    };

    openModal("form-modal");
}

function deleteVehicle(number) {
    if (confirm(`Purge asset ledger ${number}? All insurance mappings will expire.`)) {
        let vList = db.getVehicles();
        vList = vList.filter(item => item.number !== number);
        db.saveVehicles(vList);
        db.addActivity("expense", `Deleted vehicle record ${number}`);
        renderVehicles(document.getElementById("app-view"));
    }
}

function viewVehicleDetails(number) {
    const v = db.getVehicles().find(item => item.number === number);
    if (!v) return;

    const policies = db.getPolicies().filter(p => p.vehicleNumber === number);
    const body = document.getElementById("vehicle-modal-body");
    
    document.getElementById("vehicle-modal-title").innerText = `Asset Details: ${v.number}`;
    body.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px;">
            <div>
                <p style="margin-bottom:8px;"><strong>Brand Model:</strong> ${v.name}</p>
                <p style="margin-bottom:8px;"><strong>Variant Type:</strong> ${v.model}</p>
                <p style="margin-bottom:8px;"><strong>Year of Release:</strong> ${v.year}</p>
                <p style="margin-bottom:8px;"><strong>Chassis VIN:</strong> <span style="font-family:monospace; font-size:12px;">${v.vin}</span></p>
            </div>
            <div>
                <p style="margin-bottom:8px;"><strong>Registered Owner:</strong> ${v.ownerName} (${v.ownerId})</p>
                <p style="margin-bottom:8px;"><strong>Insured Declared Value:</strong> ${formatINR(v.value)}</p>
                <p style="margin-bottom:8px;"><strong>Status:</strong> <span class="badge-status ${v.status === 'Active' ? 'status-active' : 'status-expired'}">${v.status}</span></p>
            </div>
        </div>
        <div style="border-top:1px solid #eee; padding-top:15px;">
            <h4 style="font-size:12px; text-transform:uppercase; margin-bottom:10px; color:var(--color-accent-gold-dark);">Historical Coverages</h4>
            ${policies.length === 0 ? `<p style="font-size:12px; color:#888;">No policies linked with this vehicle plate.</p>` : `
                <table class="table-luxury" style="font-size:11px;">
                    <thead>
                        <tr>
                            <th>Policy Number</th>
                            <th>Coverage Type</th>
                            <th>Validity Range</th>
                            <th>Yearly Cost</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${policies.map(p => `
                            <tr>
                                <td><strong>${p.id}</strong></td>
                                <td>${p.type}</td>
                                <td>${p.startDate} - ${p.endDate}</td>
                                <td>${formatINR(p.premium)}</td>
                                <td><span class="badge-status ${p.status === 'Active' ? 'status-active' : 'status-expired'}">${p.status}</span></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            `}
        </div>
    `;

    openModal("vehicle-modal");
}

// ==========================================================
// 4. ESTIMATES PAGE RENDERER
// ==========================================================
function renderEstimates(container) {
    const estimates = db.getEstimates();
    const customers = db.getCustomers().filter(c => c.status === "Active");
    const vehicles = db.getVehicles();

    let html = `
        <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold); margin-bottom:24px;">Risk Estimate Calculator</h2>
        
        <div style="display:grid; grid-template-columns: 1fr 1.5fr; gap:24px;">
            <!-- Left Side: Estimate Form -->
            <div class="card" style="align-self: flex-start;">
                <div class="card-header" style="padding-bottom:10px; margin-bottom:15px;">
                    <h3 class="card-title"><i class="fa-solid fa-calculator" style="color:var(--color-accent-gold);"></i> Quote Simulator</h3>
                </div>
                <form id="estimate-form">
                    <div class="form-group">
                        <label class="form-label">Select Client</label>
                        <select id="est-form-cust" class="form-control" required>
                            <option value="">-- Choose Customer --</option>
                            ${customers.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Select Asset / Vehicle</label>
                        <select id="est-form-vehicle" class="form-control" required disabled>
                            <option value="">-- Select Customer First --</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Policy Tier</label>
                        <select id="est-form-tier" class="form-control" required>
                            <option value="Standard Comprehensive">Standard Comprehensive (1.2% IDV)</option>
                            <option value="Comprehensive Gold" selected>Comprehensive Gold (1.5% IDV)</option>
                            <option value="Comprehensive Platinum">Comprehensive Platinum (1.8% IDV)</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Add-on Coverages</label>
                        <div class="checkbox-group">
                            <label class="checkbox-label">
                                <input type="checkbox" class="est-addon" value="25000" checked>
                                <span>Zero Depreciation (+₹25,000)</span>
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" class="est-addon" value="15000">
                                <span>Engine Protection Cover (+₹15,000)</span>
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" class="est-addon" value="10000" checked>
                                <span>Roadside Assistance (+₹10,000)</span>
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" class="est-addon" value="8000">
                                <span>Key Replacement Guard (+₹8,000)</span>
                            </label>
                        </div>
                    </div>

                    <div style="padding:16px; background:#f9f9f9; border-radius:8px; border:1px solid var(--color-border-gray); margin-bottom:20px; display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <span style="font-size:11px; text-transform:uppercase; color:#666; font-weight:600; display:block;">Estimated Premium</span>
                            <strong id="est-total-premium" style="font-size:20px; color:var(--color-accent-gold-dark);">- -</strong>
                        </div>
                        <button type="button" class="btn btn-outline btn-sm" id="btn-calc-premium">Calculate</button>
                    </div>

                    <button type="submit" class="btn btn-primary" style="width: 100%;"><i class="fa-solid fa-save"></i> Save Quote</button>
                </form>
            </div>

            <!-- Right Side: Estimate List -->
            <div class="card" style="padding:0; overflow:hidden;">
                <div style="padding:20px; border-bottom:1px solid var(--color-border-gray); background:#fafafa; display:flex; justify-content:space-between; align-items:center;">
                    <h3 style="font-size:14px; text-transform:uppercase; color:#222; font-weight:700;"><i class="fa-solid fa-receipt" style="color:var(--color-accent-gold);"></i> Pending Estimates</h3>
                </div>
                
                <div class="table-responsive">
                    <table class="table-luxury">
                        <thead>
                            <tr>
                                <th>Quote No.</th>
                                <th>Client Name</th>
                                <th>Vehicle Code</th>
                                <th>Date Generated</th>
                                <th>Estimated Premium</th>
                                <th>Status</th>
                                <th style="text-align:right;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${estimates.length === 0 ? `<tr><td colspan="7" style="text-align:center; padding:30px; color:#666;">No estimations logged.</td></tr>` : 
                            estimates.map(e => `
                                <tr>
                                    <td style="font-family:'Courier New', monospace; font-weight:700;">${e.id}</td>
                                    <td style="font-weight:600;">${e.customerName}</td>
                                    <td>${e.vehicleName}</td>
                                    <td>${e.date}</td>
                                    <td><strong>${formatINR(e.premium)}</strong></td>
                                    <td>
                                        <span class="badge-status ${e.status === 'Converted' ? 'status-active' : 'status-pending'}">${e.status}</span>
                                    </td>
                                    <td style="text-align:right;">
                                        <div style="display:inline-flex; gap:8px;">
                                            <button class="btn-action btn-view" title="Print quotation" onclick="printQuotation('${e.id}')"><i class="fa-solid fa-print"></i></button>
                                            ${e.status === 'Pending' ? `
                                                <button class="btn-action btn-edit" title="Convert to active Policy" onclick="convertEstimateToPolicy('${e.id}')" style="color:#198754; border-color:#c2eed9; background:#e2f6ed;"><i class="fa-solid fa-shield-halved"></i></button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Attach Interactivity
    const custSelect = document.getElementById("est-form-cust");
    const vehSelect = document.getElementById("est-form-vehicle");
    const calcBtn = document.getElementById("btn-calc-premium");
    const totalField = document.getElementById("est-total-premium");

    // Dynamic dropdown loader
    custSelect.onchange = function() {
        const custId = this.value;
        if (!custId) {
            vehSelect.disabled = true;
            vehSelect.innerHTML = `<option value="">-- Select Customer First --</option>`;
            return;
        }

        const linkedVehicles = vehicles.filter(v => v.ownerId === custId);
        if (linkedVehicles.length === 0) {
            vehSelect.disabled = true;
            vehSelect.innerHTML = `<option value="">-- No Vehicles Linked --</option>`;
        } else {
            vehSelect.disabled = false;
            vehSelect.innerHTML = linkedVehicles.map(v => `<option value="${v.number}">${v.name} (${v.number})</option>`).join("");
        }
    };

    // Calculate premium logic
    function calculate() {
        const selectedVehiclePlate = vehSelect.value;
        if (!selectedVehiclePlate) {
            alert("Please select a vehicle to estimate coverage.");
            return 0;
        }

        const v = vehicles.find(item => item.number === selectedVehiclePlate);
        if (!v) return 0;

        const tier = document.getElementById("est-form-tier").value;
        let factor = 0.015; // default 1.5%
        if (tier === "Standard Comprehensive") factor = 0.012;
        if (tier === "Comprehensive Platinum") factor = 0.018;

        let premium = v.value * factor;

        // add checkbox values
        document.querySelectorAll(".est-addon:checked").forEach(box => {
            premium += parseFloat(box.value);
        });

        totalField.innerText = formatINR(premium);
        return premium;
    }

    calcBtn.onclick = calculate;

    // Save Quote Submit
    document.getElementById("estimate-form").onsubmit = function(e) {
        e.preventDefault();
        const calculatedPremium = calculate();
        if (!calculatedPremium) return;

        const custId = custSelect.value;
        const customer = customers.find(c => c.id === custId);
        const selectedVehiclePlate = vehSelect.value;
        const vehicle = vehicles.find(item => item.number === selectedVehiclePlate);
        const list = db.getEstimates();
        const nextId = "EST-" + (parseInt(list[list.length - 1].id.split("-")[1]) + 1);

        // Gather coverages
        const coverages = [document.getElementById("est-form-tier").value];
        document.querySelectorAll(".est-addon:checked").forEach(box => {
            coverages.push(box.parentElement.querySelector("span").innerText.split(" (+")[0]);
        });

        const newEst = {
            id: nextId,
            customerId: custId,
            customerName: customer.name,
            vehicleNumber: selectedVehiclePlate,
            vehicleName: vehicle.name,
            date: new Date().toISOString().split('T')[0],
            type: document.getElementById("est-form-tier").value,
            coverage: coverages.join(" + "),
            premium: Math.round(calculatedPremium),
            status: "Pending"
        };

        list.push(newEst);
        db.saveEstimates(list);
        db.addActivity("policy", `Simulated insurance quote ${newEst.id} for ${newEst.customerName}`);
        
        renderEstimates(container);
    };
}

function convertEstimateToPolicy(estId) {
    const list = db.getEstimates();
    const est = list.find(item => item.id === estId);
    if (!est) return;

    if (confirm(`Convert Quote ${estId} into an Active Insurance Policy? This issues an invoice.`)) {
        // Mark quote converted
        est.status = "Converted";
        db.saveEstimates(list);

        // Create policy
        const policies = db.getPolicies();
        const nextPolId = "POL-" + (parseInt(policies[policies.length - 1].id.split("-")[1]) + 1);

        const newPol = {
            id: nextPolId,
            customerId: est.customerId,
            customerName: est.customerName,
            vehicleNumber: est.vehicleNumber,
            vehicleName: est.vehicleName,
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
            status: "Active",
            type: est.type,
            premium: est.premium,
            coverage: est.coverage,
            details: "Generated via quote simulator conversion."
        };

        policies.push(newPol);
        db.savePolicies(policies);

        // Create billing invoice
        const bills = db.getBilling();
        const nextInvId = "INV-" + (parseInt(bills[bills.length - 1].id.split("-")[1]) + 1);

        const newInvoice = {
            id: nextInvId,
            customerName: est.customerName,
            policyId: nextPolId,
            amount: est.premium,
            date: new Date().toISOString().split('T')[0],
            status: "Pending",
            method: "Pending"
        };
        bills.push(newInvoice);
        db.saveBilling(bills);

        db.addActivity("payment", `Converted quote ${estId} to policy ${nextPolId}`);
        db.addNotification("Policy Issued", `Policy ${nextPolId} is active. Invoice ${nextInvId} pending.`);
        
        window.location.href = "/Admin/Policies";
    }
}

// Print quotation modal simulator
function printQuotation(estId) {
    const est = db.getEstimates().find(e => e.id === estId);
    if (!est) return;

    const modal = document.getElementById("invoice-modal");
    const body = document.getElementById("invoice-modal-body");
    document.querySelector("#invoice-modal h3").innerText = `Prestige Coverage Estimate`;

    body.innerHTML = `
        <div style="padding: 20px; font-family:'Montserrat', sans-serif; color:#222;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid var(--color-accent-gold); padding-bottom:15px; margin-bottom:20px;">
                <div>
                    <h2 style="color:var(--color-accent-gold-dark); margin:0;">PRIME VEHICLE INSURANCE</h2>
                    <span style="font-size:10px; color:#888;">PRESTIGE VEHICLE SECURE</span>
                </div>
                <div style="text-align:right;">
                    <h4 style="margin:0; font-size:14px;">ESTIMATE QUOTE</h4>
                    <span style="font-size:10px; color:#888;"># ${est.id}</span>
                </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px; font-size:12px; line-height:1.6;">
                <div>
                    <strong style="color:var(--color-accent-gold-dark);">PREPARED FOR:</strong>
                    <div>Client Name: ${est.customerName}</div>
                    <div>Customer ID: ${est.customerId}</div>
                </div>
                <div style="text-align:right;">
                    <strong>QUOTE DETAILS:</strong>
                    <div>Issue Date: ${est.date}</div>
                    <div>Vehicle: ${est.vehicleName} (${est.vehicleNumber})</div>
                </div>
            </div>

            <div style="margin-bottom:20px;">
                <table style="width:100%; border-collapse:collapse; font-size:12px;">
                    <thead>
                        <tr style="background:#111; color:var(--color-accent-gold);">
                            <th style="padding:8px; text-align:left;">Insurance Line Item</th>
                            <th style="padding:8px; text-align:right;">Estimation Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:12px 8px;">
                                <strong>${est.type}</strong><br>
                                <span style="font-size:10px; color:#666;">Includes selected coverage features: ${est.coverage}</span>
                            </td>
                            <td style="padding:12px 8px; text-align:right; font-weight:700;">${formatINR(est.premium)}</td>
                        </tr>
                        <tr style="background:#f9f9f9; font-weight:700; font-size:14px; border-top:2px solid var(--color-accent-gold);">
                            <td style="padding:12px 8px; text-align:right; color:#222;">Total Premium Payable:</td>
                            <td style="padding:12px 8px; text-align:right; color:var(--color-accent-gold-dark);">${formatINR(est.premium)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="border-top:1px solid #ddd; padding-top:12px; font-size:10px; text-align:center; color:#888; line-height:1.4;">
                This quotation is an approximation based on vehicle details provided. Final premium is subject to physical survey reports. Quotes are valid for 15 days from generation date.
            </div>
        </div>
    `;

    // Print event binder
    document.getElementById("print-invoice-btn").onclick = function() { window.print(); };
    document.getElementById("download-invoice-btn").onclick = function() {
        alert("Mock Download: PDF successfully exported to downloads folder.");
    };

    openModal("invoice-modal");
}

// ==========================================================
// 5. POLICIES PAGE RENDERER
// ==========================================================
function renderPolicies(container, option = "") {
    const list = db.getPolicies();
    const customers = db.getCustomers().filter(c => c.status === "Active");
    const vehicles = db.getVehicles().filter(v => v.status === "Active");

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold);">Insurance Contracts Ledger</h2>
            <button class="btn btn-primary btn-sm" id="btn-open-create-policy"><i class="fa-solid fa-plus"></i> Create Policy</button>
        </div>

        <div class="card" style="padding:0; overflow:hidden;">
            <div class="table-responsive">
                <table class="table-luxury">
                    <thead>
                        <tr>
                            <th>Policy Number</th>
                            <th>Customer Name</th>
                            <th>Insured Asset</th>
                            <th>Start Date</th>
                            <th>Expiry Date</th>
                            <th>Status</th>
                            <th style="text-align:right;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${list.length === 0 ? `<tr><td colspan="7" style="text-align:center; padding:30px; color:#666;">No policies registered.</td></tr>` : 
                        list.map(p => `
                            <tr>
                                <td style="font-family:'Courier New', monospace; font-weight:700; color:var(--color-accent-gold-dark);">${p.id}</td>
                                <td style="font-weight:600;">${p.customerName}</td>
                                <td>${p.vehicleName} (${p.vehicleNumber})</td>
                                <td>${p.startDate}</td>
                                <td>${p.endDate}</td>
                                <td>
                                    <span class="badge-status ${p.status === 'Active' ? 'status-active' : 'status-expired'}">${p.status}</span>
                                </td>
                                <td style="text-align:right;">
                                    <div style="display:inline-flex; gap:8px;">
                                        <button class="btn-action btn-view" title="Inspect contract details" onclick="viewPolicyDetails('${p.id}')"><i class="fa-solid fa-eye"></i></button>
                                        ${p.status === 'Expired' ? `
                                            <button class="btn-action btn-edit" title="Renew policy" onclick="renewPolicy('${p.id}')" style="color:#198754; border-color:#c2eed9; background:#e2f6ed;"><i class="fa-solid fa-rotate-left"></i></button>
                                        ` : `
                                            <button class="btn-action btn-delete" title="Cancel contract" onclick="cancelPolicy('${p.id}')"><i class="fa-solid fa-ban"></i></button>
                                        `}
                                    </div>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Attach create policy modal
    document.getElementById("btn-open-create-policy").onclick = function() {
        const modal = document.getElementById("form-modal");
        document.getElementById("form-modal-title").innerText = "Issue Premium Policy Agreement";

        const formBody = document.getElementById("form-modal-body");
        formBody.innerHTML = `
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Insured Client</label>
                    <select id="fp-cust" class="form-control" required>
                        <option value="">-- Choose Client --</option>
                        ${customers.map(c => `<option value="${c.id}">${c.name} (${c.id})</option>`).join("")}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Insured Vehicle</label>
                    <select id="fp-vehicle" class="form-control" required disabled>
                        <option value="">-- Select Customer First --</option>
                    </select>
                </div>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Policy Coverage Category</label>
                    <select id="fp-type" class="form-control" required>
                        <option value="Comprehensive Gold">Comprehensive Gold Plan</option>
                        <option value="Comprehensive Platinum">Comprehensive Platinum Plan</option>
                        <option value="Standard Cover">Standard Comprehensive</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Base Premium Cost (₹)</label>
                    <input type="number" id="fp-premium" class="form-control" required placeholder="e.g. 150000">
                </div>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Contract Start Date</label>
                    <input type="date" id="fp-start" class="form-control" required value="${new Date().toISOString().split('T')[0]}">
                </div>
                <div class="form-group">
                    <label class="form-label">Coverages Summary</label>
                    <input type="text" id="fp-coverages" class="form-control" placeholder="Own Damage + Zero Dep + Third Party" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Terms and Exclusions</label>
                <textarea id="fp-terms" class="form-control" placeholder="Add custom exclusions or note specific details about physical surveys..."></textarea>
            </div>
        `;

        // Link dropdowns
        const fpCust = document.getElementById("fp-cust");
        const fpVeh = document.getElementById("fp-vehicle");
        fpCust.onchange = function() {
            const cid = this.value;
            if(!cid) {
                fpVeh.disabled = true;
                fpVeh.innerHTML = `<option value="">-- Select Customer First --</option>`;
                return;
            }
            const linked = vehicles.filter(v => v.ownerId === cid);
            if(linked.length === 0) {
                fpVeh.disabled = true;
                fpVeh.innerHTML = `<option value="">-- No Active Vehicles Linked --</option>`;
            } else {
                fpVeh.disabled = false;
                fpVeh.innerHTML = linked.map(v => `<option value="${v.number}">${v.name} (${v.number})</option>`).join("");
            }
        };

        const form = document.getElementById("generic-modal-form");
        form.onsubmit = function(e) {
            e.preventDefault();
            const pList = db.getPolicies();
            const nextId = "POL-" + (parseInt(pList[pList.length - 1].id.split("-")[1]) + 1);

            const cSel = document.getElementById("fp-cust");
            const cId = cSel.value;
            const cName = cSel.options[cSel.selectedIndex].text.split(" (")[0];

            const vSel = document.getElementById("fp-vehicle");
            const vPlate = vSel.value;
            const vName = vSel.options[vSel.selectedIndex].text.split(" (")[0];

            const startDate = document.getElementById("fp-start").value;
            const endDate = new Date(new Date(startDate).setFullYear(new Date(startDate).getFullYear() + 1)).toISOString().split('T')[0];

            const newPol = {
                id: nextId,
                customerId: cId,
                customerName: cName,
                vehicleNumber: vPlate,
                vehicleName: vName,
                startDate: startDate,
                endDate: endDate,
                status: "Active",
                type: document.getElementById("fp-type").value,
                premium: parseFloat(document.getElementById("fp-premium").value),
                coverage: document.getElementById("fp-coverages").value,
                details: document.getElementById("fp-terms").value || "N/A"
            };

            pList.push(newPol);
            db.savePolicies(pList);

            // Generate Bill invoice automatically
            const bills = db.getBilling();
            const nextBillId = "INV-" + (parseInt(bills[bills.length - 1].id.split("-")[1]) + 1);
            const newInvoice = {
                id: nextBillId,
                customerName: cName,
                policyId: nextId,
                amount: newPol.premium,
                date: startDate,
                status: "Pending",
                method: "Pending"
            };
            bills.push(newInvoice);
            db.saveBilling(bills);

            db.addActivity("policy", `Issued insurance policy contract ${nextId} for ${cName}`);
            db.addNotification("Contract Approved", `Insurance coverage active under agreement ${nextId}`);
            
            closeModal("form-modal");
            renderPolicies(container);
        };

        openModal("form-modal");
    };

    // Pre-open action simulation
    if (option === "openCreate") {
        document.getElementById("btn-open-create-policy").click();
    }
}

function renewPolicy(policyId) {
    const list = db.getPolicies();
    const index = list.findIndex(p => p.id === policyId);
    if(index === -1) return;

    if(confirm(`Renew policy agreement ${policyId} for 12 months? This creates a renewal invoice.`)) {
        list[index].startDate = new Date().toISOString().split('T')[0];
        list[index].endDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0];
        list[index].status = "Active";
        db.savePolicies(list);

        // Generate Invoice
        const bills = db.getBilling();
        const nextBillId = "INV-" + (parseInt(bills[bills.length - 1].id.split("-")[1]) + 1);
        const newInvoice = {
            id: nextBillId,
            customerName: list[index].customerName,
            policyId: policyId,
            amount: list[index].premium,
            date: list[index].startDate,
            status: "Pending",
            method: "Pending"
        };
        bills.push(newInvoice);
        db.saveBilling(bills);

        db.addActivity("payment", `Renewed contract policy ${policyId}`);
        db.addNotification("Coverage Renewed", `Agreement ${policyId} successfully renewed.`);
        
        renderPolicies(document.getElementById("app-view"));
    }
}

function cancelPolicy(policyId) {
    const list = db.getPolicies();
    const index = list.findIndex(p => p.id === policyId);
    if(index === -1) return;

    if(confirm(`Terminate policy agreement ${policyId}? Unused coverage amount will be marked for review.`)) {
        list[index].status = "Cancelled";
        db.savePolicies(list);
        
        db.addActivity("expense", `Cancelled coverage agreement ${policyId}`);
        renderPolicies(document.getElementById("app-view"));
    }
}

function viewPolicyDetails(policyId) {
    const p = db.getPolicies().find(item => item.id === policyId);
    if(!p) return;

    const customer = db.getCustomers().find(c => c.id === p.customerId);
    const vehicle = db.getVehicles().find(v => v.number === p.vehicleNumber);

    const body = document.getElementById("policy-modal-body");
    document.getElementById("policy-modal-title").innerText = `Agreement: ${p.id}`;

    body.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; font-size:12px; line-height:1.6; color:#222;">
            <div>
                <h4 style="border-bottom:1px solid #ddd; padding-bottom:4px; margin-bottom:10px; color:var(--color-accent-gold-dark); text-transform:uppercase;">Owner Portfolio</h4>
                <p><strong>Client Name:</strong> ${p.customerName}</p>
                <p><strong>Customer ID:</strong> ${p.customerId}</p>
                <p><strong>Registered Email:</strong> ${customer ? customer.email : 'N/A'}</p>
                <p><strong>Phone Number:</strong> ${customer ? customer.phone : 'N/A'}</p>
            </div>
            <div>
                <h4 style="border-bottom:1px solid #ddd; padding-bottom:4px; margin-bottom:10px; color:var(--color-accent-gold-dark); text-transform:uppercase;">Asset Protection</h4>
                <p><strong>Insured Car:</strong> ${p.vehicleName}</p>
                <p><strong>Plate Registration:</strong> ${p.vehicleNumber}</p>
                <p><strong>VIN Code:</strong> <span style="font-family:monospace;">${vehicle ? vehicle.vin : 'N/A'}</span></p>
                <p><strong>Declared Value (IDV):</strong> ${vehicle ? formatINR(vehicle.value) : 'N/A'}</p>
            </div>
        </div>
        <div style="border-top:1px solid #eee; margin-top:20px; padding-top:15px; font-size:12px; line-height:1.6; color:#222;">
            <h4 style="color:var(--color-accent-gold-dark); text-transform:uppercase; margin-bottom:8px;">Contract Coverage Matrix</h4>
            <p><strong>Tier Description:</strong> ${p.type}</p>
            <p><strong>Effective Coverages:</strong> ${p.coverage}</p>
            <p><strong>Yearly Premium Cost:</strong> ${formatINR(p.premium)}</p>
            <p><strong>Validity Window:</strong> <span class="badge-status status-pending" style="font-size:10px; padding:2px 8px;">${p.startDate} to ${p.endDate}</span></p>
            <p style="margin-top:10px;"><strong>Operational Note:</strong> <br>${p.details}</p>
        </div>
    `;

    document.getElementById("btn-print-policy").onclick = function() { window.print(); };
    document.getElementById("btn-dl-policy").onclick = function() {
        alert("Mock PDF Generated: Contract booklet saved to directory downloads.");
    };

    openModal("policy-modal");
}

// ==========================================================
// 6. BILLING PAGE RENDERER
// ==========================================================
function renderBilling(container, option = "") {
    const list = db.getBilling();
    const policies = db.getPolicies().filter(p => p.status === "Active");

    let html = `
        <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold); margin-bottom:24px;">Financial Invoices Ledger</h2>
        
        <div style="display:grid; grid-template-columns: 1fr 2fr; gap:24px;">
            <!-- Generate Bill Form -->
            <div class="card" style="align-self: flex-start;" id="generate-bill-card">
                <div class="card-header" style="padding-bottom:10px; margin-bottom:15px;">
                    <h3 class="card-title"><i class="fa-solid fa-file-invoice" style="color:var(--color-accent-gold);"></i> Issue Invoice</h3>
                </div>
                <form id="billing-form">
                    <div class="form-group">
                        <label class="form-label">Linked Active Policy</label>
                        <select id="fb-policy" class="form-control" required>
                            <option value="">-- Select Contract --</option>
                            ${policies.map(p => `<option value="${p.id}" data-amount="${p.premium}" data-owner="${p.customerName}">${p.id} (${p.customerName})</option>`).join("")}
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Premium Amount Payable (₹)</label>
                        <input type="number" id="fb-amount" class="form-control" required placeholder="0.00">
                    </div>

                    <button type="submit" class="btn btn-primary" style="width: 100%;"><i class="fa-solid fa-receipt"></i> Generate Invoice</button>
                </form>
            </div>

            <!-- Billing Invoices list -->
            <div class="card" style="padding:0; overflow:hidden;">
                <div class="table-responsive">
                    <table class="table-luxury">
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Client Name</th>
                                <th>Policy No.</th>
                                <th>Total Amount</th>
                                <th>Date Generated</th>
                                <th>Payment Status</th>
                                <th style="text-align:right;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${list.length === 0 ? `<tr><td colspan="7" style="text-align:center; padding:30px; color:#666;">No invoicing lists located.</td></tr>` : 
                            list.map(b => `
                                <tr>
                                    <td style="font-family:'Courier New', monospace; font-weight:700;">${b.id}</td>
                                    <td style="font-weight:600;">${b.customerName}</td>
                                    <td>${b.policyId}</td>
                                    <td><strong>${formatINR(b.amount)}</strong></td>
                                    <td>${b.date}</td>
                                    <td>
                                        <span class="badge-status ${b.status === 'Paid' ? 'status-paid' : 'status-pending'}">${b.status}</span>
                                    </td>
                                    <td style="text-align:right;">
                                        <div style="display:inline-flex; gap:8px;">
                                            <button class="btn-action btn-view" title="Print details / Receipt" onclick="viewInvoiceDetails('${b.id}')"><i class="fa-solid fa-file-invoice-dollar"></i></button>
                                            ${b.status === 'Pending' ? `
                                                <button class="btn-action btn-edit" title="Mark Paid" onclick="markInvoicePaid('${b.id}')" style="color:#198754; border-color:#c2eed9; background:#e2f6ed;"><i class="fa-solid fa-circle-check"></i></button>
                                            ` : ''}
                                        </div>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Bind form events
    const polSelect = document.getElementById("fb-policy");
    const amtInput = document.getElementById("fb-amount");

    polSelect.onchange = function() {
        const selectedOption = this.options[this.selectedIndex];
        if (selectedOption && selectedOption.dataset.amount) {
            amtInput.value = selectedOption.dataset.amount;
        } else {
            amtInput.value = "";
        }
    };

    document.getElementById("billing-form").onsubmit = function(e) {
        e.preventDefault();
        const polId = polSelect.value;
        const selectedOption = polSelect.options[polSelect.selectedIndex];
        const ownerName = selectedOption.dataset.owner;
        const amount = parseFloat(amtInput.value);

        const listBills = db.getBilling();
        const nextId = "INV-" + (parseInt(listBills[listBills.length - 1].id.split("-")[1]) + 1);

        const newBill = {
            id: nextId,
            customerName: ownerName,
            policyId: polId,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            status: "Pending",
            method: "Pending"
        };

        listBills.push(newBill);
        db.saveBilling(listBills);

        db.addActivity("payment", `Generated invoice ${nextId} for ${ownerName}`);
        
        renderBilling(container);
    };

    // Open from quick command simulator
    if (option === "openGenerate") {
        document.getElementById("generate-bill-card").style.boxShadow = "var(--gold-shadow)";
        polSelect.focus();
    }
}

function markInvoicePaid(billId) {
    const list = db.getBilling();
    const index = list.findIndex(b => b.id === billId);
    if (index === -1) return;

    if(confirm(`Confirm payment received for invoice ${billId}?`)) {
        list[index].status = "Paid";
        list[index].method = "Credit Card / Online";
        db.saveBilling(list);

        db.addActivity("payment", `Payment received for invoice ${billId}`);
        db.addNotification("Payment Logged", `Amount of ${formatINR(list[index].amount)} verified.`);
        
        renderBilling(document.getElementById("app-view"));
    }
}

function viewInvoiceDetails(billId) {
    const bill = db.getBilling().find(item => item.id === billId);
    if (!bill) return;

    const modal = document.getElementById("invoice-modal");
    const body = document.getElementById("invoice-modal-body");
    document.querySelector("#invoice-modal h3").innerText = `Premium Billing Invoice`;

    body.innerHTML = `
        <div style="padding: 20px; font-family:'Montserrat', sans-serif; color:#222;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid var(--color-accent-gold); padding-bottom:15px; margin-bottom:20px;">
                <div>
                    <h2 style="color:var(--color-accent-gold-dark); margin:0;">PRIME VEHICLE INSURANCE</h2>
                    <span style="font-size:10px; color:#888;">PRESTIGE SECURE SERVICES</span>
                </div>
                <div style="text-align:right;">
                    <h4 style="margin:0; font-size:14px;">INVOICE STATEMENT</h4>
                    <span style="font-size:10px; color:#888;"># ${bill.id}</span>
                </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px; font-size:12px; line-height:1.6;">
                <div>
                    <strong style="color:var(--color-accent-gold-dark);">BILLED TO:</strong>
                    <div>Client Name: ${bill.customerName}</div>
                </div>
                <div style="text-align:right;">
                    <strong>INVOICE METRICS:</strong>
                    <div>Invoice Date: ${bill.date}</div>
                    <div>Agreement Link: ${bill.policyId}</div>
                    <div>Payment Mode: ${bill.method}</div>
                </div>
            </div>

            <div style="margin-bottom:20px;">
                <table style="width:100%; border-collapse:collapse; font-size:12px;">
                    <thead>
                        <tr style="background:#111; color:var(--color-accent-gold);">
                            <th style="padding:8px; text-align:left;">Product / Risk Category</th>
                            <th style="padding:8px; text-align:right;">Billing Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:12px 8px;">
                                <strong>Vehicle Premium Coverage Fee</strong><br>
                                <span style="font-size:10px; color:#666;">Standard 12 Months Contract Agreement Premium</span>
                            </td>
                            <td style="padding:12px 8px; text-align:right; font-weight:700;">${formatINR(bill.amount)}</td>
                        </tr>
                        <tr style="background:#f9f9f9; font-weight:700; font-size:14px; border-top:2px solid var(--color-accent-gold);">
                            <td style="padding:12px 8px; text-align:right; color:#222;">Total Amount Paid/Payable:</td>
                            <td style="padding:12px 8px; text-align:right; color:var(--color-accent-gold-dark);">${formatINR(bill.amount)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; background:#fafafa; padding:15px; border-radius:6px; border:1px solid #eee;">
                <span style="font-size:11px; font-weight:700; text-transform:uppercase;">Transaction Status:</span>
                <span class="badge-status ${bill.status === 'Paid' ? 'status-paid' : 'status-pending'}" style="font-size:12px; padding:4px 12px;">${bill.status}</span>
            </div>
        </div>
    `;

    document.getElementById("print-invoice-btn").onclick = function() { window.print(); };
    document.getElementById("download-invoice-btn").onclick = function() {
        alert("Mock Download: PDF successfully exported to downloads folder.");
    };

    openModal("invoice-modal");
}

// ==========================================================
// 7. CLAIMS PAGE RENDERER
// ==========================================================
function renderClaims(container) {
    const list = db.getClaims();

    let html = `
        <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold); margin-bottom:24px;">Insurance Damage Claims</h2>

        <div class="card" style="padding:0; overflow:hidden;">
            <div class="table-responsive">
                <table class="table-luxury">
                    <thead>
                        <tr>
                            <th>Claim ID</th>
                            <th>Customer Name</th>
                            <th>Policy Number</th>
                            <th>Accident Date</th>
                            <th>Claim Amount</th>
                            <th>Inspection Status</th>
                            <th style="text-align:right;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${list.length === 0 ? `<tr><td colspan="7" style="text-align:center; padding:30px; color:#666;">No Claims logged.</td></tr>` : 
                        list.map(c => `
                            <tr>
                                <td style="font-family:'Courier New', monospace; font-weight:700; color:var(--color-accent-gold-dark);">${c.id}</td>
                                <td style="font-weight:600;">${c.customerName}</td>
                                <td>${c.policyId}</td>
                                <td>${c.accidentDate}</td>
                                <td><strong>${formatINR(c.amount)}</strong></td>
                                <td>
                                    <span class="badge-status ${c.status === 'Approved' ? 'status-active' : (c.status === 'Rejected' ? 'status-rejected' : 'status-pending')}">${c.status}</span>
                                </td>
                                <td style="text-align:right;">
                                    <button class="btn btn-outline btn-sm" onclick="viewClaimDetails('${c.id}')"><i class="fa-solid fa-list-check"></i> Audit</button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

function viewClaimDetails(claimId) {
    const claims = db.getClaims();
    const c = claims.find(item => item.id === claimId);
    if (!c) return;

    const modal = document.getElementById("claim-modal");
    const body = document.getElementById("claim-modal-body");
    const footActions = document.getElementById("claim-action-buttons");

    document.getElementById("claim-modal-title").innerText = `Claim Ledger: ${c.id}`;

    body.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; font-size:12px; line-height:1.6; color:#222; margin-bottom:20px;">
            <div>
                <h4 style="border-bottom:1px solid #ddd; padding-bottom:4px; margin-bottom:10px; color:var(--color-accent-gold-dark); text-transform:uppercase;">Claim Details</h4>
                <p><strong>Insured Client:</strong> ${c.customerName}</p>
                <p><strong>Policy Code:</strong> ${c.policyId}</p>
                <p><strong>Vehicle Plate:</strong> ${c.vehicleNumber}</p>
                <p><strong>Accident Location:</strong> ${c.location}</p>
            </div>
            <div>
                <h4 style="border-bottom:1px solid #ddd; padding-bottom:4px; margin-bottom:10px; color:var(--color-accent-gold-dark); text-transform:uppercase;">Inspection Info</h4>
                <p><strong>Disaster Date:</strong> ${c.accidentDate}</p>
                <p><strong>Payout Requested:</strong> <strong style="font-size:14px; color:#dc3545;">${formatINR(c.amount)}</strong></p>
                <p><strong>Status:</strong> <span class="badge-status ${c.status === 'Approved' ? 'status-active' : (c.status === 'Rejected' ? 'status-rejected' : 'status-pending')}">${c.status}</span></p>
            </div>
        </div>

        <div style="border-top:1px solid #eee; padding-top:15px; font-size:12px; color:#222;">
            <p><strong>Accident Description:</strong><br>${c.description}</p>
            
            <div style="margin-top:15px;">
                <strong>Attached Document proofs:</strong>
                <div style="display:flex; gap:10px; margin-top:6px;">
                    ${c.documents.map(doc => `
                        <div style="padding:6px 12px; background:#f5f5f5; border:1px solid #ddd; border-radius:4px; font-size:11px; display:flex; align-items:center; gap:6px;">
                            <i class="fa-solid ${doc.endsWith('.jpg') ? 'fa-file-image' : 'fa-file-pdf'}" style="color:var(--color-accent-gold-dark);"></i>
                            <span>${doc}</span>
                        </div>
                    `).join("")}
                </div>
            </div>
        </div>

        <div style="border-top:1px solid #eee; margin-top:20px; padding-top:15px;">
            <h4 style="font-size:12px; text-transform:uppercase; margin-bottom:12px; color:var(--color-accent-gold-dark);">Inspection Timeline Log</h4>
            <div class="timeline">
                ${c.timeline.map((t, index) => `
                    <div class="timeline-item ${index === c.timeline.length - 1 ? 'active' : 'completed'} ${t.status === 'Rejected' ? 'rejected' : ''}">
                        <div class="timeline-title">${t.status}</div>
                        <div class="timeline-date">${t.date}</div>
                        <div class="timeline-desc">${t.note}</div>
                    </div>
                `).join("")}
            </div>
        </div>
    `;

    // Fill buttons based on status
    if (c.status === "Under Review" || c.status === "Submitted") {
        footActions.innerHTML = `
            <button class="btn btn-primary btn-sm" id="btn-approve-claim">Approve Claim</button>
            <button class="btn btn-danger btn-sm" id="btn-reject-claim">Reject Claim</button>
        `;

        document.getElementById("btn-approve-claim").onclick = function() {
            updateClaimState(c.id, "Approved");
        };
        document.getElementById("btn-reject-claim").onclick = function() {
            updateClaimState(c.id, "Rejected");
        };
    } else {
        footActions.innerHTML = "";
    }

    openModal("claim-modal");
}

function updateClaimState(claimId, status) {
    const list = db.getClaims();
    const c = list.find(item => item.id === claimId);
    if (!c) return;

    if (confirm(`Approve/Reject Claim ${claimId}? This alters financial payout ledgers.`)) {
        c.status = status;
        
        // Add timeline point
        c.timeline.push({
            status: status,
            date: new Date().toISOString().split('T')[0],
            note: status === "Approved" ? "Authorized claim amount approved and processed for payment." : "Claim rejected after audit verification."
        });

        db.saveClaims(list);

        // If approved, create expense automatically!
        if (status === "Approved") {
            const expenses = db.getExpenses();
            const nextExpId = "EXP-" + (parseInt(expenses[expenses.length - 1].id.split("-")[1]) + 1);
            expenses.push({
                id: nextExpId,
                name: `Claim Payout (${c.customerName})`,
                amount: c.amount,
                date: new Date().toISOString().split('T')[0],
                category: "Claims Payout",
                description: `Disbursed claim settlement for vehicle damage under POL-${c.policyId}`
            });
            db.saveExpenses(expenses);
            
            db.addActivity("claim", `Approved damage claim ${claimId} (payout logged)`);
            db.addNotification("Claim Disbursed", `Payout of ${formatINR(c.amount)} verified for client ${c.customerName}`);
        } else {
            db.addActivity("claim", `Rejected damage claim ${claimId}`);
        }

        closeModal("claim-modal");
        renderClaims(document.getElementById("app-view"));
    }
}

// ==========================================================
// 8. EXPENSES PAGE RENDERER
// ==========================================================
function renderExpenses(container) {
    const expenses = db.getExpenses();

    // Calculations
    const monthlySum = expenses
        .filter(e => new Date(e.date).getMonth() === new Date().getMonth())
        .reduce((sum, e) => sum + e.amount, 0);

    const yearlySum = expenses
        .filter(e => new Date(e.date).getFullYear() === new Date().getFullYear())
        .reduce((sum, e) => sum + e.amount, 0);

    // Categories Breakdown
    const categories = {};
    expenses.forEach(e => {
        categories[e.category] = (categories[e.category] || 0) + e.amount;
    });

    let html = `
        <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold); margin-bottom:24px;">Company Expenses & Payouts</h2>

        <div class="stats-grid" style="grid-template-columns: repeat(3, 1fr); margin-bottom:24px;">
            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${formatINR(monthlySum)}</div>
                        <div class="stat-label">This Month Expenses</div>
                    </div>
                </div>
            </div>
            <div class="card stat-card">
                <div class="stat-card-top">
                    <div>
                        <div class="stat-value">${formatINR(yearlySum)}</div>
                        <div class="stat-label">This Year Expenses</div>
                    </div>
                </div>
            </div>
            <div class="card stat-card">
                <div class="stat-card-top" style="margin-bottom:0;">
                    <div style="width:100%;">
                        <div class="stat-label" style="margin-bottom:10px; font-weight:700; color:var(--color-accent-gold-dark);">Categories Distribution</div>
                        <div style="font-size:11px; display:flex; flex-direction:column; gap:6px;">
                            ${Object.keys(categories).map(cat => `
                                <div style="display:flex; justify-content:space-between; color:#333;">
                                    <span>${cat}</span>
                                    <strong>${formatINR(categories[cat])}</strong>
                                </div>
                            `).join("")}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 2fr; gap:24px;">
            <!-- Form Card -->
            <div class="card" style="align-self: flex-start;">
                <div class="card-header" style="padding-bottom:10px; margin-bottom:15px;">
                    <h3 class="card-title"><i class="fa-solid fa-receipt" style="color:var(--color-accent-gold);"></i> Log Expense</h3>
                </div>
                <form id="expense-form">
                    <div class="form-group">
                        <label class="form-label">Expense Category</label>
                        <select id="fe-category" class="form-control" required>
                            <option value="Operations">Operations / Infrastructure</option>
                            <option value="Marketing">Marketing / Events</option>
                            <option value="Rent/Office">Rent / Office Space</option>
                            <option value="Claims Payout">Claims Payout</option>
                            <option value="General Utilities">General Utilities</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Expense Description</label>
                        <input type="text" id="fe-name" class="form-control" required placeholder="e.g. AWS Enterprise Hosting">
                    </div>

                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label">Amount Spent (₹)</label>
                            <input type="number" id="fe-amount" class="form-control" required placeholder="0">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Date Spent</label>
                            <input type="date" id="fe-date" class="form-control" required value="${new Date().toISOString().split('T')[0]}">
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Notes</label>
                        <textarea id="fe-desc" class="form-control" placeholder="Optional notes..."></textarea>
                    </div>

                    <button type="submit" class="btn btn-primary" style="width: 100%;"><i class="fa-solid fa-save"></i> Save Expense</button>
                </form>
            </div>

            <!-- Table Card -->
            <div class="card" style="padding:0; overflow:hidden;">
                <div class="table-responsive">
                    <table class="table-luxury">
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Expense Name</th>
                                <th>Amount Spent</th>
                                <th>Date Logged</th>
                                <th style="text-align:right;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expenses.length === 0 ? `<tr><td colspan="5" style="text-align:center; padding:30px; color:#666;">No expense logs.</td></tr>` : 
                            expenses.map(e => `
                                <tr>
                                    <td><span class="badge-status status-inactive" style="font-size:9px;">${e.category}</span></td>
                                    <td style="font-weight:600;">${e.name}</td>
                                    <td style="color:#dc3545;"><strong>${formatINR(e.amount)}</strong></td>
                                    <td>${e.date}</td>
                                    <td style="text-align:right;">
                                        <button class="btn-action btn-delete" title="Delete record" onclick="deleteExpense('${e.id}')"><i class="fa-solid fa-trash-can"></i></button>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Form submission
    document.getElementById("expense-form").onsubmit = function(e) {
        e.preventDefault();
        const list = db.getExpenses();
        const nextId = "EXP-" + (parseInt(list[list.length - 1].id.split("-")[1]) + 1);

        const newExp = {
            id: nextId,
            name: document.getElementById("fe-name").value,
            amount: parseFloat(document.getElementById("fe-amount").value),
            date: document.getElementById("fe-date").value,
            category: document.getElementById("fe-category").value,
            description: document.getElementById("fe-desc").value || "N/A"
        };

        list.push(newExp);
        db.saveExpenses(list);
        
        db.addActivity("expense", `Added utility expense: ${newExp.name}`);
        renderExpenses(container);
    };
}

function deleteExpense(expId) {
    if (confirm("Delete this expense item? This changes bookkeeping sums.")) {
        let list = db.getExpenses();
        list = list.filter(item => item.id !== expId);
        db.saveExpenses(list);
        db.addActivity("expense", `Purged expense ledger item ${expId}`);
        renderExpenses(document.getElementById("app-view"));
    }
}

// ==========================================================
// 9. REPORTS PAGE RENDERER
// ==========================================================
function renderReports(container) {
    const customers = db.getCustomers();
    const policies = db.getPolicies();
    const claims = db.getClaims();

    // Calculations
    const activePolicies = policies.filter(p => p.status === 'Active').length;
    const lapsedPolicies = policies.filter(p => p.status === 'Expired').length;
    
    // Approving rate
    const approvedClaims = claims.filter(c => c.status === 'Approved').length;
    const rejectedClaims = claims.filter(c => c.status === 'Rejected').length;
    const pendingClaims = claims.filter(c => c.status === 'Under Review' || c.status === 'Submitted').length;

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <h2 style="font-size:24px; font-weight:700; color:var(--color-accent-gold);">Reports & Analytics</h2>
            <div style="display:flex; gap:12px;">
                <button class="btn btn-outline btn-sm" onclick="window.print()"><i class="fa-solid fa-print"></i> Print Report</button>
                <button class="btn btn-primary btn-sm" onclick="exportReportsCSV()"><i class="fa-solid fa-download"></i> Export Data</button>
            </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-bottom:24px;">
            <!-- Column 1: Sales Analysis -->
            <div class="card card-dark">
                <div class="card-header">
                    <h3 class="card-title"><i class="fa-solid fa-chart-pie"></i> Insured Asset Categories</h3>
                </div>
                <div style="height:220px; position:relative;">
                    <canvas id="vehicleCatChart"></canvas>
                </div>
            </div>

            <!-- Column 2: Claims approvals breakdown -->
            <div class="card card-dark">
                <div class="card-header">
                    <h3 class="card-title"><i class="fa-solid fa-chart-line"></i> Claim Payout Distribution</h3>
                </div>
                <div style="height:220px; position:relative;">
                    <canvas id="claimsDistChart"></canvas>
                </div>
            </div>
        </div>

        <div class="card" style="padding:24px; margin-bottom:24px;">
            <h3 class="card-title" style="color:var(--color-accent-gold-dark); margin-bottom:16px;"><i class="fa-solid fa-flag-checkered"></i> Enterprise Core Metrics</h3>
            <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px; font-size:12px; line-height:1.6; text-align:center;">
                <div style="padding:15px; background:#f9f9f9; border-radius:8px; border:1px solid #eee;">
                    <div style="font-size:20px; font-weight:700; color:#222;">${customers.length}</div>
                    <div style="color:#666; font-size:11px; text-transform:uppercase;">Insured Portfolios</div>
                </div>
                <div style="padding:15px; background:#f9f9f9; border-radius:8px; border:1px solid #eee;">
                    <div style="font-size:20px; font-weight:700; color:#198754;">${activePolicies}</div>
                    <div style="color:#666; font-size:11px; text-transform:uppercase;">Active Contracts</div>
                </div>
                <div style="padding:15px; background:#f9f9f9; border-radius:8px; border:1px solid #eee;">
                    <div style="font-size:20px; font-weight:700; color:#dc3545;">${lapsedPolicies}</div>
                    <div style="color:#666; font-size:11px; text-transform:uppercase;">Lapsed Contracts</div>
                </div>
                <div style="padding:15px; background:#f9f9f9; border-radius:8px; border:1px solid #eee;">
                    <div style="font-size:20px; font-weight:700; color:var(--color-accent-gold-dark);">${claims.length}</div>
                    <div style="color:#666; font-size:11px; text-transform:uppercase;">Audited Claims</div>
                </div>
            </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px;">
            <!-- Expiring soon list -->
            <div class="card" style="padding:0; overflow:hidden;">
                <div style="padding:16px 20px; background:#fafafa; border-bottom:1px solid #eee;">
                    <h4 style="font-size:12px; text-transform:uppercase; color:#222; font-weight:700;">Renewals Expiring Soon</h4>
                </div>
                <div class="table-responsive">
                    <table class="table-luxury" style="font-size:11px;">
                        <thead>
                            <tr>
                                <th>Policy</th>
                                <th>Client Name</th>
                                <th>Expiry Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${policies.filter(p => p.status === 'Active').slice(0, 3).map(p => `
                                <tr>
                                    <td><strong>${p.id}</strong></td>
                                    <td>${p.customerName}</td>
                                    <td style="color:#e0a800; font-weight:600;">${p.endDate}</td>
                                    <td><span class="badge-status status-pending">Expiring Soon</span></td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Claim Status Rates -->
            <div class="card" style="padding:24px;">
                <h4 style="font-size:12px; text-transform:uppercase; color:#222; font-weight:700; border-bottom:1px solid #eee; padding-bottom:10px; margin-bottom:15px;">Claims Approval Rates</h4>
                <div style="display:flex; flex-direction:column; gap:12px; font-size:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Approved Payouts:</span>
                        <strong style="color:#198754;">${approvedClaims} Claims</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Pending Surveyors Audits:</span>
                        <strong style="color:var(--color-accent-gold-dark);">${pendingClaims} Claims</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Rejected Settlements:</span>
                        <strong style="color:#dc3545;">${rejectedClaims} Claims</strong>
                    </div>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Load reports specific charts
    initReportsCharts();
}

function exportReportsCSV() {
    const policies = db.getPolicies();
    let csv = "Policy ID,Client,Vehicle,Start,End,Premium,Status\n";
    policies.forEach(p => {
        csv += `"${p.id}","${p.customerName}","${p.vehicleName}","${p.startDate}","${p.endDate}",${p.premium},"${p.status}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "Prime_Vehicle_Contracts_Reports.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
