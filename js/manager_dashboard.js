const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

// Check session on load
window.addEventListener('DOMContentLoaded', function() {
    checkSession();
    loadPendingStudents();
});

function checkSession() {
    axios.post(baseApi, { action: "check_session" })
        .then(res => {
            if (res.data.status === "success" && res.data.user.role_name === "manager") {
                // Manager logged in successfully
            } else {
                window.location.href = "../../index.html";
            }
        })
        .catch(err => {
            console.error(err);
            window.location.href = "../../index.html";
        });
}

function loadPendingStudents() {
    document.getElementById("loading").style.display = "block";
    document.getElementById("studentList").innerHTML = "";

    axios.post(baseApi, { action: "get_pending_students" })
        .then(res => {
            document.getElementById("loading").style.display = "none";

            if (res.data.status === "success") {
                const students = res.data.students || [];
                document.getElementById("pendingCount").textContent = students.length;

                if (students.length === 0) {
                    document.getElementById("studentList").innerHTML =
                        '<div class="empty-state"><p>No pending student registrations</p></div>';
                } else {
                    let html = "";
                    students.forEach(student => {
                        const date = new Date(student.created_at);
                        const formattedDate = date.toLocaleDateString() + " " + date.toLocaleTimeString();

                        const paymentStatus = student.payment_status || 'unpaid';
                        const statusClass = paymentStatus.toLowerCase();
                        const statusDisplay = paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1);

                        html += `
                            <div class="student-item">
                                <div class="student-info">
                                    <h3>${escapeHtml(student.username)} <span class="payment-status ${statusClass}">${statusDisplay}</span></h3>
                                    <p><strong>Email:</strong> ${escapeHtml(student.email)}</p>
                                    <p><strong>Registered:</strong> ${formattedDate}</p>
                                    <p><strong>Payment Status:</strong> <span class="payment-status ${statusClass}">${statusDisplay}</span></p>
                                </div>
                                <div class="student-actions">
                                    <button class="btn btn-approve" onclick="approveStudent(${student.id}, '${escapeHtml(student.username)}')">
                                        Approve
                                    </button>
                                    <button class="btn btn-reject" onclick="rejectStudent(${student.id}, '${escapeHtml(student.username)}')">
                                        Reject
                                    </button>
                                </div>
                            </div>
                        `;
                    });
                    document.getElementById("studentList").innerHTML = html;
                }
            } else {
                showMessage("Error loading students: " + res.data.message, "error");
            }
        })
        .catch(err => {
            document.getElementById("loading").style.display = "none";
            console.error(err);
            showMessage("Failed to load pending students", "error");
        });
}

function approveStudent(studentId, username) {
    if (!confirm(`Approve student "${username}"? This will allow them to access the system.`)) {
        return;
    }

    axios.post(baseApi, { action: "approve_student", student_id: studentId })
        .then(res => {
            if (res.data.status === "success") {
                showMessage(`Student "${username}" has been approved successfully!`, "success");
                loadPendingStudents();
            } else {
                showMessage("Error: " + res.data.message, "error");
            }
        })
        .catch(err => {
            console.error(err);
            showMessage("Failed to approve student", "error");
        });
}

function rejectStudent(studentId, username) {
    if (!confirm(`Reject student "${username}"? This will permanently delete their registration.`)) {
        return;
    }

    axios.post(baseApi, { action: "reject_student", student_id: studentId })
        .then(res => {
            if (res.data.status === "success") {
                showMessage(`Student "${username}" has been rejected and removed.`, "success");
                loadPendingStudents();
            } else {
                showMessage("Error: " + res.data.message, "error");
            }
        })
        .catch(err => {
            console.error(err);
            showMessage("Failed to reject student", "error");
        });
}

function logout() {
    axios.post(baseApi, { action: "logout" })
        .then(() => {
            window.location.href = "../../index.html";
        })
        .catch(err => {
            console.error(err);
            window.location.href = "../../index.html";
        });
}

function showMessage(text, type) {
    const messageEl = document.getElementById("message");
    messageEl.textContent = text;
    messageEl.className = "message " + type;
    messageEl.style.display = "block";

    setTimeout(() => {
        messageEl.style.display = "none";
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}
