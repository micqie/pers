const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener("DOMContentLoaded", () => {
    checkSessionForAdminAudit();
    loadAudit();
});

function checkSessionForAdminAudit() {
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

function loadAudit() {
    axios.post(baseApi, { action: "admin_list_audit" })
        .then(res => {
            const tbody = document.querySelector("#auditTable tbody");
            tbody.innerHTML = "";

            if (res.data.status !== "success" || !Array.isArray(res.data.logs) || res.data.logs.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="muted">No audit records found yet. (Empty records)</td>`;
                tbody.appendChild(tr);
                document.getElementById("auditLabel").textContent = "0 events";
                return;
            }

            res.data.logs.forEach(l => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${escapeHtml(l.created_at || "")}</td>
                    <td>${escapeHtml(l.table_name || "")}</td>
                    <td>${escapeHtml(l.action || "")}</td>
                    <td>${escapeHtml(l.user_email || "System")}</td>
                `;
                tbody.appendChild(tr);
            });

            document.getElementById("auditLabel").textContent = `${res.data.logs.length} event(s)`;
        })
        .catch(() => {
            const tbody = document.querySelector("#auditTable tbody");
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Unable to load audit logs.</td></tr>`;
            document.getElementById("auditLabel").textContent = "Error";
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
```}"/>
 */
*** End Patch
```} to=functions.apply_patch okableCallassistant to=functions.apply_patch ***!
