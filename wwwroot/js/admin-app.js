// Core Multi-Page Application Controller
// Handles page initialization, URL parameter parsing, dropdown panels, responsive sidebar, modals, and logout.

document.addEventListener("DOMContentLoaded", function() {
    // 1. Identify current page and initialize specific renderers
    initPage();

    // 2. Responsive Sidebar Toggle
    initMobileSidebar();

    // 3. Dropdowns (Notifications and Profile)
    initDropdowns();

    // 4. Modal Bindings
    initModals();

    // 5. Global Search Handler (Redirects to customers.html with query parameters)
    initGlobalSearch();

    // 6. Logout Simulation
    initLogout();
});

// ==========================================================
// PAGE INITIALIZER (Multi-page controller)
// ==========================================================
function initPage() {
    const path = window.location.pathname.toLowerCase();
    let pageName = "dashboard";
    
    // Detect page from MVC URL path (/Admin/Customers -> "customers")
    const adminMatch = path.match(/\/admin\/([a-z]+)/);
    if (adminMatch) {
        pageName = adminMatch[1];
    }

    const appView = document.getElementById("app-view");
    if (!appView) return;

    // Parse URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get("search") || "";
    const actionQuery = urlParams.get("action") || "";

    // Set Active State in Sidebar Navigation statically in markup or fallback
    const menuItems = document.querySelectorAll(".sidebar-menu .menu-item");
    menuItems.forEach(item => {
        item.classList.remove("active");
        if (item.dataset.page === pageName) {
            item.classList.add("active");
        }
    });

    // Render the specific view inside the container
    switch (pageName) {
        case "dashboard":
            updateBreadcrumb("Dashboard", "Management Dashboard");
            // Rendered server-side — no JS override
            break;

        case "customers":
            updateBreadcrumb("Customers", "Customer Registry");
            // Rendered server-side — no JS override
            break;

        case "vehicles":
            updateBreadcrumb("Vehicles", "Insured Assets Registry");
            // Rendered server-side — no JS override
            break;

        case "estimates":
            updateBreadcrumb("Estimates", "Risk Estimate Calculator");
            // Rendered server-side — no JS override
            break;

        case "policies":
            updateBreadcrumb("Policies", "Insurance Contracts Ledger");
            // Rendered server-side — no JS override
            break;

        case "billing":
            updateBreadcrumb("Billing", "Financial Invoices Ledger");
            // Rendered server-side — no JS override
            break;

        case "claims":
            updateBreadcrumb("Claims", "Insurance Claims Registry");
            // Rendered server-side — no JS override
            break;

        case "expenses":
            updateBreadcrumb("Expenses", "Company Expenses & Payouts");
            // Rendered server-side — no JS override
            break;

        case "reports":
            updateBreadcrumb("Reports", "Reports & Analytics");
            // Rendered server-side — no JS override
            break;
            
        default:
            // Custom page fallback to index.html
            break;
    }
}

function updateBreadcrumb(pageName, title) {
    const breadcrumbCurrent = document.getElementById("breadcrumb-current");
    const navTitle = document.getElementById("navbar-page-title");
    if (breadcrumbCurrent) breadcrumbCurrent.innerText = pageName;
    if (navTitle) navTitle.innerText = title;
}

// ==========================================================
// MOBILE SIDEBAR TOGGLE
// ==========================================================
function initMobileSidebar() {
    const toggle = document.getElementById("sidebar-toggle");
    const sidebar = document.getElementById("sidebar");

    if (toggle && sidebar) {
        toggle.addEventListener("click", function(e) {
            e.stopPropagation();
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", function(e) {
            if (sidebar.classList.contains("open")) {
                if (!sidebar.contains(e.target) && e.target !== toggle) {
                    sidebar.classList.remove("open");
                }
            }
        });
    }
}

// ==========================================================
// DROPDOWNS & NOTIFICATIONS SYNC
// ==========================================================
function initDropdowns() {
    const notifTrigger = document.getElementById("notif-trigger");
    const notifPanel = document.getElementById("notif-panel");
    const profileTrigger = document.getElementById("profile-trigger");
    const profilePanel = document.getElementById("profile-panel");

    if (notifTrigger && notifPanel) {
        notifTrigger.addEventListener("click", function(e) {
            e.stopPropagation();
            if (profilePanel) profilePanel.classList.remove("open");
            notifPanel.classList.toggle("open");
        });
    }

    if (profileTrigger && profilePanel) {
        profileTrigger.addEventListener("click", function(e) {
            e.stopPropagation();
            if (notifPanel) notifPanel.classList.remove("open");
            profilePanel.classList.toggle("open");
        });
    }

    document.addEventListener("click", function(e) {
        if (notifPanel && notifPanel.classList.contains("open") && !notifPanel.contains(e.target)) {
            notifPanel.classList.remove("open");
        }
        if (profilePanel && profilePanel.classList.contains("open") && !profilePanel.contains(e.target)) {
            profilePanel.classList.remove("open");
        }
    });

    renderNotifications();
    window.addEventListener("notification_update", renderNotifications);
    
    const markReadBtn = document.getElementById("notif-unread-lbl");
    if(markReadBtn) {
        markReadBtn.onclick = function() {
            const list = db.getNotifications();
            list.forEach(n => n.read = true);
            db.saveNotifications(list);
            renderNotifications();
        };
    }

    const clearBtn = document.getElementById("clear-notifs");
    if(clearBtn) {
        clearBtn.onclick = function() {
            db.saveNotifications([]);
            renderNotifications();
        };
    }
}

function renderNotifications() {
    const list = db.getNotifications();
    const countBadge = document.getElementById("notif-count");
    const listContainer = document.getElementById("notif-list");
    
    const unreadCount = list.filter(n => !n.read).length;
    
    if (countBadge) {
        countBadge.innerText = unreadCount;
        countBadge.style.display = unreadCount > 0 ? "flex" : "none";
    }

    if (listContainer) {
        if (list.length === 0) {
            listContainer.innerHTML = `<li style="padding: 20px; text-align:center; font-size:12px; color:#888;">No new notifications</li>`;
            return;
        }

        listContainer.innerHTML = list.map(n => `
            <li class="dropdown-item ${!n.read ? 'unread' : ''}" onclick="readNotif(${n.id})">
                <span class="dropdown-item-title">${n.title}</span>
                <span class="dropdown-item-text">${n.message}</span>
                <span class="dropdown-item-time">${n.time}</span>
            </li>
        `).join("");
    }
}

window.readNotif = function(id) {
    const list = db.getNotifications();
    const index = list.findIndex(n => n.id === id);
    if(index !== -1) {
        list[index].read = true;
        db.saveNotifications(list);
        renderNotifications();
    }
};

// ==========================================================
// MODAL CONTROLS
// ==========================================================
function initModals() {
    const closeButtons = document.querySelectorAll(".modal-close");
    closeButtons.forEach(btn => {
        btn.onclick = function() {
            const modalId = this.dataset.modal;
            if (modalId) {
                closeModal(modalId);
            }
        };
    });

    const overlays = document.querySelectorAll(".modal-overlay");
    overlays.forEach(overlay => {
        overlay.onclick = function(e) {
            if (e.target === this) {
                closeModal(this.id);
            }
        };
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add("open");
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove("open");
    }
}

window.openModal = openModal;
window.closeModal = closeModal;

// ==========================================================
// GLOBAL SEARCH BAR (Redirects to customers.html)
// ==========================================================
function initGlobalSearch() {
    const searchInput = document.getElementById("global-search");
    if (!searchInput) return;

    searchInput.addEventListener("keyup", function(e) {
        if (e.key === "Enter") {
            const query = this.value.trim();
            if (!query) return;

            // Redirect to customers.html with query parameters
            window.location.href = `/Admin/Customers?search=${encodeURIComponent(query)}`;
        }
    });
}

// ==========================================================
// LOGOUT PROCESS
// ==========================================================
function initLogout() {
    const logoutBtn = document.getElementById("logout-btn");
    const profileLogout = document.getElementById("profile-logout");

    function executeLogout(e) {
        e.preventDefault();
        e.stopPropagation();

        if (confirm("Kya aap logout karna chahte hain?")) {
            localStorage.removeItem("pv_customers");
            localStorage.removeItem("pv_vehicles");
            localStorage.removeItem("pv_policies");
            localStorage.removeItem("pv_estimates");
            localStorage.removeItem("pv_billing");
            localStorage.removeItem("pv_claims");
            localStorage.removeItem("pv_expenses");
            localStorage.removeItem("pv_notifications");
            localStorage.removeItem("pv_activities");

            window.location.href = "/Auth/Logout";
        }
    }

    if (logoutBtn) logoutBtn.addEventListener("click", executeLogout);
    if (profileLogout) profileLogout.addEventListener("click", executeLogout);
}
