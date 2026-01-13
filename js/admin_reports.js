const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

let revenueTrendChart, monthlyComparisonChart, revenueByStatusChart, dailyRevenueChart;

window.addEventListener("DOMContentLoaded", () => {
    checkSession();
    loadReports();
});

function checkSession() {
    axios.post(baseApi, { action: "check_session" })
        .then(res => {
            const role = (res.data?.user?.role_name || "").toString().toLowerCase();
            if (res.data.status === "success" && role === "admin") {
                const user = res.data.user;
                // Profile button will show user info if needed
            } else {
                window.location.href = "../../index.html";
            }
        })
        .catch(() => {
            window.location.href = "../../index.html";
        });
}

function loadReports() {
    axios.post(baseApi, { action: "admin_list_payments" })
        .then(res => {
            if (res.data.status === "success" && Array.isArray(res.data.payments)) {
                processPaymentData(res.data.payments);
            } else {
                initializeChartsWithEmptyData();
            }
        })
        .catch(() => {
            initializeChartsWithEmptyData();
        });
}

function processPaymentData(payments) {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    let totalRevenue = 0;
    let monthlyRevenue = 0;
    let weeklyRevenue = 0;
    let dailyRevenue = 0;

    const revenueByStatus = {
        Completed: 0,
        Pending: 0,
        Failed: 0
    };

    // Daily revenue for last 7 days
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dailyData[dateStr] = 0;
    }

    // Monthly data for last 6 months
    const monthlyData = {};
    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = date.toISOString().substring(0, 7);
        monthlyData[monthKey] = 0;
    }

    // Daily trend for last 30 days
    const trendData = {};
    for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        trendData[dateStr] = 0;
    }

    payments.forEach(p => {
        const amount = Number(p.amount || 0);
        const paymentDate = p.payment_date ? new Date(p.payment_date) : null;
        const status = p.status || "Pending";

        if (status === "Completed") {
            totalRevenue += amount;

            if (paymentDate && paymentDate >= startOfMonth) {
                monthlyRevenue += amount;
            }

            if (paymentDate && paymentDate >= startOfWeek) {
                weeklyRevenue += amount;
            }

            if (paymentDate && paymentDate >= sevenDaysAgo) {
                dailyRevenue += amount;
                const dateStr = paymentDate.toISOString().split('T')[0];
                if (dailyData.hasOwnProperty(dateStr)) {
                    dailyData[dateStr] += amount;
                }
            }

            if (paymentDate && paymentDate >= thirtyDaysAgo) {
                const dateStr = paymentDate.toISOString().split('T')[0];
                if (trendData.hasOwnProperty(dateStr)) {
                    trendData[dateStr] += amount;
                }
            }

            if (paymentDate) {
                const monthKey = paymentDate.toISOString().substring(0, 7);
                if (monthlyData.hasOwnProperty(monthKey)) {
                    monthlyData[monthKey] += amount;
                }
            }
        }

        if (revenueByStatus.hasOwnProperty(status)) {
            revenueByStatus[status] += amount;
        }
    });

    // Update KPIs
    document.getElementById("totalRevenue").textContent = formatCurrency(totalRevenue);
    document.getElementById("monthlyRevenue").textContent = formatCurrency(monthlyRevenue);
    document.getElementById("weeklyRevenue").textContent = formatCurrency(weeklyRevenue);
    const dailyAverage = Object.values(trendData).reduce((a, b) => a + b, 0) / 30;
    document.getElementById("dailyAverage").textContent = formatCurrency(dailyAverage);

    // Initialize charts
    initializeCharts(trendData, monthlyData, revenueByStatus, dailyData);
}

function getChartColors() {
    const isDark = document.body.classList.contains('dark-mode');
    return {
        text: isDark ? '#e2e8f0' : '#111827',
        grid: isDark ? '#334155' : '#e5e7eb',
        border: isDark ? '#475569' : '#d1d5db'
    };
}

function initializeCharts(trendData, monthlyData, revenueByStatus, dailyData) {
    const colors = getChartColors();

    const ctx1 = document.getElementById('revenueTrendChart');
    if (ctx1) {
        const labels = Object.keys(trendData).map(d => {
            const date = new Date(d);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });
        const values = Object.values(trendData);

        if (revenueTrendChart) revenueTrendChart.destroy();
        revenueTrendChart = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Revenue',
                    data: values,
                    borderColor: '#D38200',
                    backgroundColor: 'rgba(211, 130, 0, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        ticks: { color: colors.text },
                        grid: { color: colors.grid }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: colors.text,
                            callback: function(value) {
                                return '₱' + value.toLocaleString();
                            }
                        },
                        grid: { color: colors.grid }
                    }
                }
            }
        });
    }

    const ctx2 = document.getElementById('monthlyComparisonChart');
    if (ctx2) {
        const labels = Object.keys(monthlyData).map(m => {
            const date = new Date(m + '-01');
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        });
        const values = Object.values(monthlyData);

        if (monthlyComparisonChart) monthlyComparisonChart.destroy();
        monthlyComparisonChart = new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Revenue',
                    data: values,
                    backgroundColor: '#D38200',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        ticks: { color: colors.text },
                        grid: { color: colors.grid }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: colors.text,
                            callback: function(value) {
                                return '₱' + value.toLocaleString();
                            }
                        },
                        grid: { color: colors.grid }
                    }
                }
            }
        });
    }

    const ctx3 = document.getElementById('revenueByStatusChart');
    if (ctx3) {
        const labels = Object.keys(revenueByStatus);
        const values = Object.values(revenueByStatus);
        const statusColors = ['#10b981', '#f59e0b', '#ef4444'];

        if (revenueByStatusChart) revenueByStatusChart.destroy();
        revenueByStatusChart = new Chart(ctx3, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: statusColors
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: colors.text
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ₱' + context.parsed.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    const ctx4 = document.getElementById('dailyRevenueChart');
    if (ctx4) {
        const labels = Object.keys(dailyData).map(d => {
            const date = new Date(d);
            return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
        });
        const values = Object.values(dailyData);

        if (dailyRevenueChart) dailyRevenueChart.destroy();
        dailyRevenueChart = new Chart(ctx4, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Revenue',
                    data: values,
                    backgroundColor: '#D38200',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        ticks: { color: colors.text },
                        grid: { color: colors.grid }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: colors.text,
                            callback: function(value) {
                                return '₱' + value.toLocaleString();
                            }
                        },
                        grid: { color: colors.grid }
                    }
                }
            }
        });
    }

    // Listen for dark mode changes and update charts
    const observer = new MutationObserver(() => {
        const newColors = getChartColors();
        if (revenueTrendChart) {
            revenueTrendChart.options.scales.x.ticks.color = newColors.text;
            revenueTrendChart.options.scales.x.grid.color = newColors.grid;
            revenueTrendChart.options.scales.y.ticks.color = newColors.text;
            revenueTrendChart.options.scales.y.grid.color = newColors.grid;
            revenueTrendChart.update();
        }
        if (monthlyComparisonChart) {
            monthlyComparisonChart.options.scales.x.ticks.color = newColors.text;
            monthlyComparisonChart.options.scales.x.grid.color = newColors.grid;
            monthlyComparisonChart.options.scales.y.ticks.color = newColors.text;
            monthlyComparisonChart.options.scales.y.grid.color = newColors.grid;
            monthlyComparisonChart.update();
        }
        if (revenueByStatusChart) {
            revenueByStatusChart.options.plugins.legend.labels.color = newColors.text;
            revenueByStatusChart.update();
        }
        if (dailyRevenueChart) {
            dailyRevenueChart.options.scales.x.ticks.color = newColors.text;
            dailyRevenueChart.options.scales.x.grid.color = newColors.grid;
            dailyRevenueChart.options.scales.y.ticks.color = newColors.text;
            dailyRevenueChart.options.scales.y.grid.color = newColors.grid;
            dailyRevenueChart.update();
        }
    });

    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
    });
}

function initializeChartsWithEmptyData() {
    const emptyTrend = {};
    const emptyMonthly = {};
    const emptyStatus = { Completed: 0, Pending: 0, Failed: 0 };
    const emptyDaily = {};

    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        emptyTrend[date.toISOString().split('T')[0]] = 0;
    }

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        emptyMonthly[date.toISOString().substring(0, 7)] = 0;
    }

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        emptyDaily[date.toISOString().split('T')[0]] = 0;
    }

    document.getElementById("totalRevenue").textContent = "₱0";
    document.getElementById("monthlyRevenue").textContent = "₱0";
    document.getElementById("weeklyRevenue").textContent = "₱0";
    document.getElementById("dailyAverage").textContent = "₱0";

    initializeCharts(emptyTrend, emptyMonthly, emptyStatus, emptyDaily);
}

function formatCurrency(amount) {
    return '₱' + Number(amount || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function logout() {
    axios.post(baseApi, { action: "logout" })
        .then(() => window.location.href = "../../index.html")
        .catch(() => window.location.href = "../../index.html");
}
