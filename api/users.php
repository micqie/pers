<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include "db.php"; // your PDO connection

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

        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(["status" => "error", "message" => "Invalid email format"]);
            break;
        }

        $hashed = password_hash($password, PASSWORD_DEFAULT);

        // New registrations are always students (role_id = 4) and pending approval (is_approved = 0)
        $stmt = $pdo->prepare("INSERT INTO tbl_users (username, email, password, role_id, is_approved) VALUES (?, ?, ?, 4, 0)");
        try {
            $stmt->execute([$username, $email, $hashed]);
            $user_id = $pdo->lastInsertId();

            // Create default unpaid transaction for the new student
            // Default amount can be set - using 0.00 as default, or you can configure it
            $default_amount = 0.00; // You can change this to a fixed registration fee
            $stmt_transaction = $pdo->prepare("INSERT INTO tbl_transaction (user_id, amount, description) VALUES (?, ?, ?)");
            $stmt_transaction->execute([$user_id, $default_amount, "Registration payment"]);
            $transaction_id = $pdo->lastInsertId();

            // Create status record with unpaid status (status_type_id = 2 for unpaid)
            $stmt_status = $pdo->prepare("INSERT INTO tbl_status (transaction_id, status_type_id, notes) VALUES (?, 2, ?)");
            $stmt_status->execute([$transaction_id, "Pending payment"]);

            echo json_encode(["status" => "success", "message" => "Registration successful! Please wait for manager approval before logging in."]);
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

        // Join with tbl_role to get role_name - login with email only
        $stmt = $pdo->prepare("
            SELECT u.*, r.role_name
            FROM tbl_users u
            INNER JOIN tbl_role r ON u.role_id = r.id
            WHERE u.email = ?
        ");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && password_verify($password, $user['password'])) {
            // Check if account is approved for students
            if ($user['is_approved'] == 0 && $user['role_name'] == 'student') {
                echo json_encode(["status" => "error", "message" => "Your account is pending approval. Please wait for manager approval."]);
                break;
            }

            // Set session
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['role_id'] = $user['role_id'];
            $_SESSION['role_name'] = $user['role_name'];
            $_SESSION['is_approved'] = $user['is_approved'];

            echo json_encode([
                "status" => "success",
                "message" => "Login successful",
                "user" => [
                    "id" => $user['id'],
                    "username" => $user['username'],
                    "email" => $user['email'],
                    "role_id" => $user['role_id'],
                    "role_name" => $user['role_name'],
                    "is_approved" => $user['is_approved']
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
        // Check if user is logged in as manager
        if (!isset($_SESSION['role_name']) || $_SESSION['role_name'] != 'manager') {
            echo json_encode(["status" => "error", "message" => "Unauthorized access"]);
            break;
        }

        // Get pending students with role information and payment status
        $stmt = $pdo->prepare("
            SELECT
                u.id,
                u.username,
                u.email,
                u.created_at,
                r.role_name,
                t.id as transaction_id,
                t.amount as transaction_amount,
                s.status_type_id,
                s.notes as payment_notes,
                COALESCE(stt.status_name, 'unpaid') as payment_status
            FROM tbl_users u
            INNER JOIN tbl_role r ON u.role_id = r.id
            LEFT JOIN tbl_transaction t ON t.user_id = u.id
            LEFT JOIN tbl_status s ON s.transaction_id = t.id
            LEFT JOIN tbl_status_type stt ON stt.id = s.status_type_id
            WHERE r.role_name = 'student' AND u.is_approved = 0
            ORDER BY u.created_at DESC
        ");
        $stmt->execute();
        $students_raw = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Process to handle multiple transactions - get the latest one for each student
        $students = [];
        foreach ($students_raw as $row) {
            $user_id = $row['id'];
            if (!isset($students[$user_id])) {
                $students[$user_id] = [
                    'id' => $row['id'],
                    'username' => $row['username'],
                    'email' => $row['email'],
                    'created_at' => $row['created_at'],
                    'role_name' => $row['role_name'],
                    'payment_status' => $row['payment_status'] ?? 'unpaid',
                    'payment_status_id' => $row['status_type_id'] ?? 2,
                    'transaction_amount' => $row['transaction_amount'] ?? 0.00,
                    'payment_notes' => $row['payment_notes'] ?? null
                ];
            }
        }
        $students = array_values($students);

        echo json_encode(["status" => "success", "students" => $students]);
        break;

    case "approve_student":
        // Check if user is logged in as manager
        if (!isset($_SESSION['role_name']) || $_SESSION['role_name'] != 'manager') {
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
            UPDATE tbl_users u
            INNER JOIN tbl_role r ON u.role_id = r.id
            SET u.is_approved = 1
            WHERE u.id = ? AND r.role_name = 'student'
        ");
        $stmt->execute([$student_id]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "success", "message" => "Student approved successfully"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Student not found or already approved"]);
        }
        break;

    case "reject_student":
        // Check if user is logged in as manager
        if (!isset($_SESSION['role_name']) || $_SESSION['role_name'] != 'manager') {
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
            DELETE u FROM tbl_users u
            INNER JOIN tbl_role r ON u.role_id = r.id
            WHERE u.id = ? AND r.role_name = 'student' AND u.is_approved = 0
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

    default:
        echo json_encode(["status" => "error", "message" => "Invalid action"]);
        break;
}
?>
