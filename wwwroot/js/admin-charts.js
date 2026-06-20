// Charts Configuration and Initialization module
// Customizing Chart.js to match the Matte Black & Gold Premium Theme

window.chartInstances = {};

// Clean up existing charts to avoid memory leaks and hover bugs
function destroyChart(name) {
    if (window.chartInstances[name]) {
        window.chartInstances[name].destroy();
        delete window.chartInstances[name];
    }
}

// Global Chart configurations
const CHART_DEFAULTS = {
    color: '#999999',
    font: {
        family: "'Inter', sans-serif",
        size: 11
    },
    gridColor: 'rgba(255, 255, 255, 0.05)',
    accentGold: '#D4AF37',
    accentGoldDark: '#B8860B',
    accentGoldLight: '#F7E7C4',
    bgWhite: '#FFFFFF',
    bgDarkGrey: '#222222',
    bgBlack: '#111111'
};

// Render Dashboard Analytics Charts
function initDashboardCharts() {
    // 1. Monthly Policy Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        destroyChart('sales');
        
        const ctx = salesCtx.getContext('2d');
        const goldGradient = ctx.createLinearGradient(0, 0, 0, 300);
        goldGradient.addColorStop(0, 'rgba(212, 175, 55, 0.4)');
        goldGradient.addColorStop(1, 'rgba(212, 175, 55, 0.0)');
        
        window.chartInstances['sales'] = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Policies Issued',
                    data: [12, 19, 15, 25, 22, 30],
                    borderColor: CHART_DEFAULTS.accentGold,
                    borderWidth: 2,
                    backgroundColor: goldGradient,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: CHART_DEFAULTS.accentGold,
                    pointBorderColor: '#ffffff',
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#111111',
                        titleColor: CHART_DEFAULTS.accentGold,
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(212, 175, 55, 0.3)',
                        borderWidth: 1,
                        padding: 10
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'transparent' },
                        ticks: { color: '#666666' }
                    },
                    y: {
                        grid: { color: CHART_DEFAULTS.gridColor },
                        ticks: { color: '#666666', stepSize: 5 }
                    }
                }
            }
        });
    }

    // 2. Claims Statistics Chart
    const claimsCtx = document.getElementById('claimsChart');
    if (claimsCtx) {
        destroyChart('claims');
        
        window.chartInstances['claims'] = new Chart(claimsCtx, {
            type: 'doughnut',
            data: {
                labels: ['Approved', 'Under Review', 'Rejected'],
                datasets: [{
                    data: [18, 5, 3],
                    backgroundColor: [
                        '#198754', // Emerald Green for Approved
                        CHART_DEFAULTS.accentGold, // Gold for Review
                        '#dc3545'  // Crimson for Rejected
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#222222',
                            boxWidth: 12,
                            padding: 15,
                            font: { size: 11, weight: '600' }
                        }
                    },
                    tooltip: {
                        backgroundColor: '#111111',
                        padding: 10
                    }
                },
                cutout: '70%'
            }
        });
    }

    // 3. Revenue vs Expenses Chart
    const revExpCtx = document.getElementById('revExpChart');
    if (revExpCtx) {
        destroyChart('revExp');
        
        window.chartInstances['revExp'] = new Chart(revExpCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [
                    {
                        label: 'Revenue (₹)',
                        data: [650000, 780000, 720000, 950000, 890000, 1100000],
                        backgroundColor: CHART_DEFAULTS.accentGold,
                        borderRadius: 4
                    },
                    {
                        label: 'Expenses (₹)',
                        data: [210000, 240000, 280000, 310000, 260000, 350000],
                        backgroundColor: '#222222',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: '#222222',
                            boxWidth: 12,
                            font: { size: 11, weight: '600' }
                        }
                    },
                    tooltip: {
                        backgroundColor: '#111111',
                        padding: 10
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#666666' }
                    },
                    y: {
                        grid: { color: CHART_DEFAULTS.gridColor },
                        ticks: { 
                            color: '#666666',
                            callback: function(value) {
                                return '₹' + (value / 1000) + 'k';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Render Reports Page Charts — uses real data injected by Reports.cshtml when available
function initReportsCharts() {
    const claimsData   = window.REPORTS_CLAIMS_DATA   || [0, 0, 0];
    const vehicleData  = window.REPORTS_VEHICLE_DATA  || [1];
    const vehicleLabels = window.REPORTS_VEHICLE_LABELS || ['No Data'];

    // 1. Claims Distribution Chart
    const claimsDistCtx = document.getElementById('claimsDistChart');
    if (claimsDistCtx) {
        destroyChart('claimsDist');
        window.chartInstances['claimsDist'] = new Chart(claimsDistCtx, {
            type: 'doughnut',
            data: {
                labels: ['Approved', 'Pending', 'Rejected'],
                datasets: [{
                    data: claimsData,
                    backgroundColor: ['#198754', CHART_DEFAULTS.accentGold, '#dc3545'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'left',
                        labels: { color: '#ffffff', font: { size: 10 } }
                    }
                },
                cutout: '65%'
            }
        });
    }

    // 2. Policy Status Chart
    const vehicleCatCtx = document.getElementById('vehicleCatChart');
    if (vehicleCatCtx) {
        destroyChart('vehicleCat');
        window.chartInstances['vehicleCat'] = new Chart(vehicleCatCtx, {
            type: 'pie',
            data: {
                labels: vehicleLabels,
                datasets: [{
                    data: vehicleData,
                    backgroundColor: [
                        CHART_DEFAULTS.accentGold, '#ffffff', '#666666', CHART_DEFAULTS.accentGoldLight
                    ],
                    borderColor: '#222222',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#ffffff', font: { size: 10 } }
                    }
                }
            }
        });
    }
}
