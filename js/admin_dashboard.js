const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener("DOMContentLoaded", () => {
    checkSession();
    loadDashboard();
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

function loadDashboard() {
    // TODO: replace with live API metrics/endpoints
    const mock = {
        revenue: 25300,
        unpaid: 42,
        vehiclesActive: 12,
        activeUsers: 187,
        schedule: [
            { time: "9:00 AM", student: "Michael Brown", instructor: "Mr. Smith", vehicle: "V-001" },
            { time: "11:00 AM", student: "Jessica Lee", instructor: "Ms. Garcia", vehicle: "V-003" },
            { time: "2:00 PM", student: "David Kim", instructor: "Mr. Smith", vehicle: "V-023" }
        ],
        vehicles: [
            { name: "Vehicle #001", status: "Good" },
            { name: "Vehicle #002", status: "Maintenance due" },
            { name: "Vehicle #003", status: "Good" }
        ],
        students: [
            { name: "Emily Johnson", lessons: "12/15", pass: "95%", next: "2025-10-13" },
            { name: "Mark Thompson", lessons: "8/15", pass: "75%", next: "2025-10-14" },
            { name: "Sarah Miller", lessons: "9/15", pass: "91%", next: "N/A" }
        ],
        audits: [
            { action: "User created", detail: "Staff account added", time: "2h ago" },
            { action: "Permission change", detail: "Manager role updated", time: "5h ago" },
            { action: "Vehicle update", detail: "Maintenance logged for V-002", time: "1d ago" }
        ]
    };

    renderKpis(mock);
    renderSchedule(mock.schedule);
    renderVehicles(mock.vehicles);
    renderProgress(mock.students);
    renderAudits(mock.audits);
}

function renderKpis(data) {
    document.getElementById("kpiRevenue").textContent = formatCurrency(data.revenue);
    document.getElementById("kpiUnpaid").textContent = data.unpaid;
    document.getElementById("kpiVehicles").textContent = data.vehiclesActive;
    document.getElementById("kpiUsers").textContent = data.activeUsers;
    document.getElementById("kpiUnpaidPill").textContent = data.unpaid > 0 ? "Needs attention" : "All clear";
    document.getElementById("kpiVehiclesPill").textContent = `${data.vehiclesActive} available`;
}

function renderSchedule(rows) {
    const tbody = document.querySelector("#scheduleTable tbody");
    tbody.innerHTML = "";
    rows.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.time}</td>
            <td>${item.student}</td>
            <td>${item.instructor}</td>
            <td>${item.vehicle}</td>
        `;
        tbody.appendChild(tr);
    });
    document.getElementById("todayCount").textContent = `${rows.length} sessions`;
}

function renderVehicles(list) {
    const wrap = document.getElementById("vehicleList");
    wrap.innerHTML = "";
    list.forEach(v => {
        const pillClass = v.status.toLowerCase().includes("maintenance") ? "pill warn" : "pill success";
        const div = document.createElement("div");
        div.className = "list-item";
        div.innerHTML = `
            <div class="meta">
                <strong>${v.name}</strong>
                <small>Status</small>
            </div>
            <span class="${pillClass}">${v.status}</span>
        `;
        wrap.appendChild(div);
    });
    const health = list.some(v => v.status.toLowerCase().includes("maintenance")) ? "Attention needed" : "Healthy";
    document.getElementById("vehicleHealth").textContent = health;
    document.getElementById("vehicleHealth").className = health === "Healthy" ? "pill success" : "pill warn";
}

function renderProgress(rows) {
    const tbody = document.querySelector("#progressTable tbody");
    tbody.innerHTML = "";
    rows.forEach(r => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${r.name}</td>
            <td>${r.lessons}</td>
            <td>${r.pass}</td>
            <td>${r.next}</td>
        `;
        tbody.appendChild(tr);
    });
    document.getElementById("progressMeta").textContent = `Updated ${new Date().toLocaleTimeString()}`;
}

function renderAudits(items) {
    const list = document.getElementById("auditList");
    list.innerHTML = "";
    items.forEach(a => {
        const div = document.createElement("div");
        div.className = "list-item";
        div.innerHTML = `
            <div class="meta">
                <strong>${a.action}</strong>
                <small>${a.detail}</small>
            </div>
            <span class="muted">${a.time}</span>
        `;
        list.appendChild(div);
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount || 0);
}

function logout() {
    axios.post(baseApi, { action: "logout" })
        .then(() => window.location.href = "../../index.html")
        .catch(() => window.location.href = "../../index.html");
}
