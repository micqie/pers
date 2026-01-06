const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener("DOMContentLoaded", () => {
    checkSessionForAdminVehicles();
    loadVehicles();
});

function checkSessionForAdminVehicles() {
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

function loadVehicles() {
    axios.post(baseApi, { action: "admin_list_vehicles" })
        .then(res => {
            const tbody = document.querySelector("#vehicleTable tbody");
            tbody.innerHTML = "";

            if (res.data.status !== "success" || !Array.isArray(res.data.vehicles) || res.data.vehicles.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="muted">No vehicle records found yet. (Empty records)</td>`;
                tbody.appendChild(tr);
                document.getElementById("vehicleLabel").textContent = "0 vehicles";
                return;
            }

            res.data.vehicles.forEach(v => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${escapeHtml(v.model || "")}</td>
                    <td>${escapeHtml(v.plate_number || "")}</td>
                    <td>${escapeHtml(v.transmission_type || "")}</td>
                    <td>${escapeHtml(v.status_name || "")}</td>
                `;
                tbody.appendChild(tr);
            });

            document.getElementById("vehicleLabel").textContent = `${res.data.vehicles.length} vehicle(s)`;
        })
        .catch(() => {
            const tbody = document.querySelector("#vehicleTable tbody");
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Unable to load vehicles.</td></tr>`;
            document.getElementById("vehicleLabel").textContent = "Error";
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
```}￼assistant to=functions.apply_patch барлиқояassistant to=functions.apply_patch ***!
