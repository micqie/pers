<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include "db.php";

$input = json_decode(file_get_contents("php://input"), true);
$action = $input['action'] ?? $_GET['action'] ?? '';

switch ($action) {

    case "register":
        $username = trim($input['username'] ?? '');
        $email = trim($input['email'] ?? '');
        $password = trim($input['password'] ?? '');

        if (!$username || !$email || !$password) {
            echo json_encode(["status" => "error", "message" => "Username, email and password are required"]);
            break;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(["status" => "error", "message" => "Invalid email format"]);
            break;
        }

        $hashed = password_hash($password, PASSWORD_DEFAULT);

        // Map to current schema: user table, role_id=2 (Student), status_id=3 (Pending)
        $stmt = $pdo->prepare("
            INSERT INTO user (
                role_id,
                first_name,
                mid_name,
                last_name,
                suffix,
                email,
                password,
                address,
                contact_num,
                status_id
            ) VALUES (2, ?, NULL, 'Student', NULL, ?, ?, 'N/A', '0000000000', 3)
        ");

        try {
            $stmt->execute([$username, $email, $hashed]);
            echo json_encode(["status" => "success", "message" => "Registration successful! Please wait for approval before logging in."]);
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) {
                echo json_encode(["status" => "error", "message" => "Username or email already exists"]);
            } else {
                echo json_encode(["status" => "error", "message" => "Registration failed: " . $e->getMessage()]);
            }
        }
        break;

    case "login":
        $email = trim($input['email'] ?? '');
        $password = trim($input['password'] ?? '');

        if (!$email || !$password) {
            echo json_encode(["status" => "error", "message" => "Email and password are required"]);
            break;
        }

        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(["status" => "error", "message" => "Invalid email format"]);
            break;
        }

        // Join with role to get role_name - login with email only
        $stmt = $pdo->prepare("
            SELECT u.*, r.role_name
            FROM user u
            INNER JOIN role r ON u.role_id = r.role_id
            WHERE u.email = ?
        ");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && password_verify($password, $user['password'])) {
            // Check if account is approved for students using status_id (3 = Pending)
            if ($user['status_id'] == 3 && strtolower($user['role_name']) == 'student') {
                echo json_encode(["status" => "error", "message" => "Your account is pending approval. Please wait for manager approval."]);
                break;
            }

            // Set session
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['username'] = $user['first_name'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['role_id'] = $user['role_id'];
            $_SESSION['role_name'] = $user['role_name'];
            $_SESSION['is_approved'] = $user['status_id'] != 3 ? 1 : 0;

            echo json_encode([
                "status" => "success",
                "message" => "Login successful",
                "user" => [
                    "id" => $user['user_id'],
                    "username" => $user['first_name'],
                    "email" => $user['email'],
                    "role_id" => $user['role_id'],
                    "role_name" => $user['role_name'],
                    "is_approved" => $user['status_id'] != 3 ? 1 : 0
                ]
            ]);
        } else {
            // More specific error messages
            if (!$user) {
                echo json_encode(["status" => "error", "message" => "Invalid email or account not found"]);
            } else {
                echo json_encode(["status" => "error", "message" => "Invalid password"]);
            }
        }
        break;

    case "logout":
        session_destroy();
        echo json_encode(["status" => "success", "message" => "Logged out successfully"]);
        break;

    case "get_pending_students":
        // Check if user is logged in as manager (or admin as fallback)
        if (!isset($_SESSION['role_name']) || !in_array(strtolower($_SESSION['role_name']), ['manager', 'admin'])) {
            echo json_encode(["status" => "error", "message" => "Unauthorized access"]);
            break;
        }

        // Get pending students with role information (status_id = 3 Pending)
        $stmt = $pdo->prepare("
            SELECT
                u.user_id,
                u.first_name,
                u.email,
                u.created_at,
                r.role_name,
                u.status_id
            FROM user u
            INNER JOIN role r ON u.role_id = r.role_id
            WHERE r.role_name = 'Student' AND u.status_id = 3
            ORDER BY u.created_at DESC
        ");
        $stmt->execute();
        $students_raw = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Process to handle multiple transactions - get the latest one for each student
        $students = [];
        foreach ($students_raw as $row) {
            $user_id = $row['user_id'];
            if (!isset($students[$user_id])) {
                $students[$user_id] = [
                    'id' => $row['user_id'],
                    'username' => $row['first_name'],
                    'email' => $row['email'],
                    'created_at' => $row['created_at'],
                    'role_name' => $row['role_name'],
                    'payment_status' => 'pending',
                    'payment_status_id' => $row['status_id'],
                    'transaction_amount' => 0.00,
                    'payment_notes' => null
                ];
            }
        }
        $students = array_values($students);

        echo json_encode(["status" => "success", "students" => $students]);
        break;

    case "approve_student":
        // Check if user is logged in as manager (or admin as fallback)
        if (!isset($_SESSION['role_name']) || !in_array(strtolower($_SESSION['role_name']), ['manager', 'admin'])) {
            echo json_encode(["status" => "error", "message" => "Unauthorized access"]);
            break;
        }

        $student_id = intval($input['student_id'] ?? 0);
        if (!$student_id) {
            echo json_encode(["status" => "error", "message" => "Student ID is required"]);
            break;
        }

        // Verify the user is a student before approving
        $stmt = $pdo->prepare("
            UPDATE user u
            INNER JOIN role r ON u.role_id = r.role_id
            SET u.status_id = 4
            WHERE u.user_id = ? AND r.role_name = 'Student'
        ");
        $stmt->execute([$student_id]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "success", "message" => "Student approved successfully"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Student not found or already approved"]);
        }
        break;

    case "reject_student":
        // Check if user is logged in as manager (or admin as fallback)
        if (!isset($_SESSION['role_name']) || !in_array(strtolower($_SESSION['role_name']), ['manager', 'admin'])) {
            echo json_encode(["status" => "error", "message" => "Unauthorized access"]);
            break;
        }

        $student_id = intval($input['student_id'] ?? 0);
        if (!$student_id) {
            echo json_encode(["status" => "error", "message" => "Student ID is required"]);
            break;
        }

        // Delete pending student registration
        $stmt = $pdo->prepare("
            DELETE u FROM user u
            INNER JOIN role r ON u.role_id = r.role_id
            WHERE u.user_id = ? AND r.role_name = 'Student' AND u.status_id = 3
        ");
        $stmt->execute([$student_id]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "success", "message" => "Student registration rejected and removed"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Student not found or cannot be rejected"]);
        }
        break;

    case "check_session":
        if (isset($_SESSION['user_id'])) {
            echo json_encode([
                "status" => "success",
                "user" => [
                    "id" => $_SESSION['user_id'],
                    "username" => $_SESSION['username'],
                    "email" => $_SESSION['email'] ?? '',
                    "role_id" => $_SESSION['role_id'],
                    "role_name" => $_SESSION['role_name'],
                    "is_approved" => $_SESSION['is_approved'] ?? 0
                ]
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Not logged in"]);
        }
        break;

    case "admin_list_users":
        if (!isset($_SESSION['role_name']) || strtolower($_SESSION['role_name']) !== 'admin') {
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            break;
        }
        $stmt = $pdo->query("
            SELECT u.user_id,
                   CONCAT(u.first_name, ' ', u.last_name) AS name,
                   u.email,
                   r.role_name,
                   s.status_name
            FROM user u
            INNER JOIN role r ON u.role_id = r.role_id
            LEFT JOIN status s ON u.status_id = s.status_id
            ORDER BY u.created_at DESC
            LIMIT 100
        ");
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "users" => $users]);
        break;

    case "admin_list_payments":
        if (!isset($_SESSION['role_name']) || strtolower($_SESSION['role_name']) !== 'admin') {
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            break;
        }
        $stmt = $pdo->query("
            SELECT payment_id,
                   enrollment_id,
                   amount,
                   status,
                   payment_date
            FROM payment
            ORDER BY payment_date DESC
            LIMIT 50
        ");
        $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "payments" => $payments]);
        break;

    case "admin_list_vehicles":
        if (!isset($_SESSION['role_name']) || strtolower($_SESSION['role_name']) !== 'admin') {
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            break;
        }
        $stmt = $pdo->query("
            SELECT v.vehicle_id,
                   v.model,
                   v.plate_number,
                   v.transmission_type,
                   s.status_name
            FROM vehicle v
            LEFT JOIN status s ON v.status_id = s.status_id
            ORDER BY v.created_at DESC
        ");
        $vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "vehicles" => $vehicles]);
        break;

    case "admin_list_audit":
        if (!isset($_SESSION['role_name']) || strtolower($_SESSION['role_name']) !== 'admin') {
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            break;
        }
        $stmt = $pdo->query("
            SELECT a.audit_id,
                   a.table_name,
                   a.action,
                   a.created_at,
                   u.email AS user_email
            FROM audit_log a
            LEFT JOIN user u ON a.user_id = u.user_id
            ORDER BY a.created_at DESC
            LIMIT 50
        ");
        $logs = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "logs" => $logs]);
        break;

    case "admin_list_courses":
        if (!isset($_SESSION['role_name']) || strtolower($_SESSION['role_name']) !== 'admin') {
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            break;
        }
        $stmt = $pdo->query("
            SELECT driving_class_id,
                   class_name,
                   duration_hours,
                   fee,
                   is_active
            FROM driving_class
            ORDER BY created_at DESC
        ");
        $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "courses" => $courses]);
        break;

    default:
        echo json_encode(["status" => "error", "message" => "Invalid action"]);
        break;
}
?>
