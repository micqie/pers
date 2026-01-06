const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener("DOMContentLoaded", () => {
    checkSessionForAdminFinancials();
    loadFinancials();
});

function checkSessionForAdminFinancials() {
    axios.post(baseApi, { action: "check_session" })
        .then(res => {
            if (res.data.status === "success") {
                const user = res.data.user;
                const role = (user.role_name || "").toLowerCase();
                if (role === "admin") {
                    document.getElementById("adminAvatar").textContent =
                        (user.username || "A").slice(0, 1).toUpperCase();
                } else {
                    window.location.href = "../../index.html";
                }
            } else {
                window.location.href = "../../index.html";
            }
        })
        .catch(() => window.location.href = "../../index.html");
}

function loadFinancials() {
    axios.post(baseApi, { action: "admin_list_payments" })
        .then(res => {
            const tbody = document.querySelector("#paymentTable tbody");
            tbody.innerHTML = "";

            if (res.data.status !== "success" || !Array.isArray(res.data.payments) || res.data.payments.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="muted">No payment records found yet. (Empty records)</td>`;
                tbody.appendChild(tr);
                document.getElementById("paymentLabel").textContent = "0 payments";
                document.getElementById("totalRevenue").textContent = "₱0";
                document.getElementById("pendingAmount").textContent = "₱0";
                return;
            }

            let totalRevenue = 0;
            let pending = 0;

            res.data.payments.forEach(p => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${escapeHtml(p.payment_date || "")}</td>
                    <td>#${p.enrollment_id || "-"}</td>
                    <td>₱${Number(p.amount || 0).toLocaleString()}</td>
                    <td>${escapeHtml(p.status || "")}</td>
                `;
                tbody.appendChild(tr);

                if (p.status === "Completed") {
                    totalRevenue += Number(p.amount || 0);
                } else if (p.status === "Pending" || p.status === "Failed") {
                    pending += Number(p.amount || 0);
                }
            });

            document.getElementById("paymentLabel").textContent = `${res.data.payments.length} payment(s)`;
            document.getElementById("totalRevenue").textContent = `₱${totalRevenue.toLocaleString()}`;
            document.getElementById("pendingAmount").textContent = `₱${pending.toLocaleString()}`;
        })
        .catch(() => {
            const tbody = document.querySelector("#paymentTable tbody");
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Unable to load payments.</td></tr>`;
            document.getElementById("paymentLabel").textContent = "Error";
            document.getElementById("totalRevenue").textContent = "₱0";
            document.getElementById("pendingAmount").textContent = "₱0";
        });
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
}

function logout() {
    axios.post(baseApi, { action: "logout" })
        .then(() => window.location.href = "../../index.html")
        .catch(() => window.location.href = "../../index.html");
}
*** End Patch
```} }()
        .catch(() => window.location.href = "../index.html");
}

function loadFinancials() {
    axios.post(baseApi, { action: "admin_list_payments" })
        .then(res => {
            const tbody = document.querySelector("#paymentTable tbody");
            tbody.innerHTML = "";

            if (res.data.status !== "success" || !Array.isArray(res.data.payments) || res.data.payments.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="muted">No payment records found yet. (Empty records)</td>`;
                tbody.appendChild(tr);
                document.getElementById("paymentLabel").textContent = "0 payments";
                document.getElementById("totalRevenue").textContent = "₱0";
                document.getElementById("pendingAmount").textContent = "₱0";
                return;
            }

            let totalRevenue = 0;
            let pending = 0;

            res.data.payments.forEach(p => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${escapeHtml(p.payment_date || "")}</td>
                    <td>#${p.enrollment_id || "-"}</td>
                    <td>₱${Number(p.amount || 0).toLocaleString()}</td>
                    <td>${escapeHtml(p.status || "")}</td>
                `;
                tbody.appendChild(tr);

                if (p.status === "Completed") {
                    totalRevenue += Number(p.amount || 0);
                } else if (p.status === "Pending" || p.status === "Failed") {
                    pending += Number(p.amount || 0);
                }
            });

            document.getElementById("paymentLabel").textContent = `${res.data.payments.length} payment(s)`;
            document.getElementById("totalRevenue").textContent = `₱${totalRevenue.toLocaleString()}`;
            document.getElementById("pendingAmount").textContent = `₱${pending.toLocaleString()}`;
        })
        .catch(() => {
            const tbody = document.querySelector("#paymentTable tbody");
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Unable to load payments.</td></tr>`;
            document.getElementById("paymentLabel").textContent = "Error";
            document.getElementById("totalRevenue").textContent = "₱0";
            document.getElementById("pendingAmount").textContent = "₱0";
        });
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
}

function logout() {
    axios.post(baseApi, { action: "logout" })
        .then(() => window.location.href = "../../index.html")
        .catch(() => window.location.href = "../../index.html");
}
*** End Patch
```} to=functions.apply_patch χουνassistant to=functions.apply_patch ציורassistant to=functions.apply_patch ***!
