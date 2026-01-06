const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener("DOMContentLoaded", () => {
    checkSessionForAdminCourses();
    loadCourses();
});

function checkSessionForAdminCourses() {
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

function loadCourses() {
    axios.post(baseApi, { action: "admin_list_courses" })
        .then(res => {
            const tbody = document.querySelector("#courseTable tbody");
            tbody.innerHTML = "";

            if (res.data.status !== "success" || !Array.isArray(res.data.courses) || res.data.courses.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="muted">No course records found yet. (Empty records)</td>`;
                tbody.appendChild(tr);
                document.getElementById("courseLabel").textContent = "0 courses";
                return;
            }

            res.data.courses.forEach(c => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${escapeHtml(c.class_name || "")}</td>
                    <td>${c.duration_hours || 0} hrs</td>
                    <td>₱${Number(c.fee || 0).toLocaleString()}</td>
                    <td>${c.is_active ? "Active" : "Inactive"}</td>
                `;
                tbody.appendChild(tr);
            });

            document.getElementById("courseLabel").textContent = `${res.data.courses.length} course(s)`;
        })
        .catch(() => {
            const tbody = document.querySelector("#courseTable tbody");
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Unable to load courses.</td></tr>`;
            document.getElementById("courseLabel").textContent = "Error";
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
```} }}
