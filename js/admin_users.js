const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener("DOMContentLoaded", () => {
    checkSessionForAdminUsers();
    loadUsers();
});

function checkSessionForAdminUsers() {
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

function loadUsers() {
    axios.post(baseApi, { action: "admin_list_users" })
        .then(res => {
            const tbody = document.querySelector("#userTable tbody");
            tbody.innerHTML = "";

            if (res.data.status !== "success" || !Array.isArray(res.data.users) || res.data.users.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="muted">No user records found yet. (Empty records)</td>`;
                tbody.appendChild(tr);
                document.getElementById("userCountLabel").textContent = "0 users";
                return;
            }

            const users = res.data.users;
            users.forEach(u => {
                const tr = document.createElement("tr");
                const statusText = u.status_name || "Unknown";
                tr.innerHTML = `
                    <td>${escapeHtml(u.name)}</td>
                    <td>${escapeHtml(u.email || "")}</td>
                    <td>${escapeHtml(u.role_name || "")}</td>
                    <td>${escapeHtml(statusText)}</td>
                `;
                tbody.appendChild(tr);
            });

            document.getElementById("userCountLabel").textContent = `${users.length} user(s)`;
        })
        .catch(() => {
            const tbody = document.querySelector("#userTable tbody");
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Unable to load users.</td></tr>`;
            document.getElementById("userCountLabel").textContent = "Error";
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
```}ouse.gson to=functions.apply_patch /Subthreshold to=functions.apply_patch ҟәыassistant to=functions.apply_patchaborador учетной записью to=functions.apply_patch ***!
