-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 01, 2026 at 02:04 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `pers`
--

-- --------------------------------------------------------

--
-- Table structure for table `audit_log`
--

CREATE TABLE `audit_log` (
  `audit_id` int(11) NOT NULL,
  `table_name` varchar(100) NOT NULL,
  `record_id` int(11) NOT NULL,
  `action` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `old_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`old_values`)),
  `new_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`new_values`)),
  `user_id` int(11) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `driving_class`
--

CREATE TABLE `driving_class` (
  `driving_class_id` int(11) NOT NULL,
  `class_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `duration_hours` int(11) NOT NULL DEFAULT 8,
  `theoretical_hours` int(11) NOT NULL DEFAULT 4,
  `practical_hours` int(11) NOT NULL DEFAULT 4,
  `fee` decimal(10,2) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `driving_class`
--

INSERT INTO `driving_class` (`driving_class_id`, `class_name`, `description`, `duration_hours`, `theoretical_hours`, `practical_hours`, `fee`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Beginner Course', 'Basic driving course for new drivers', 20, 8, 12, 8000.00, 1, '2026-01-01 08:16:57', '2026-01-01 08:16:57'),
(2, 'Advanced Course', 'Advanced driving techniques', 15, 5, 10, 12000.00, 1, '2026-01-01 08:16:57', '2026-01-01 08:16:57'),
(3, 'Defensive Driving', 'Defensive driving strategies', 10, 4, 6, 15000.00, 1, '2026-01-01 08:16:57', '2026-01-01 08:16:57');

-- --------------------------------------------------------

--
-- Table structure for table `enrollment`
--

CREATE TABLE `enrollment` (
  `enrollment_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `driving_class_id` int(11) NOT NULL,
  `vehicle_id` int(11) DEFAULT NULL,
  `enrollment_date` date NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status_id` int(11) NOT NULL,
  `progress_percentage` decimal(5,2) DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `exam_type`
--

CREATE TABLE `exam_type` (
  `exam_type_id` int(11) NOT NULL,
  `exam_type_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `passing_score` int(11) NOT NULL DEFAULT 75,
  `max_score` int(11) NOT NULL DEFAULT 100,
  `is_theoretical` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `exam_type`
--

INSERT INTO `exam_type` (`exam_type_id`, `exam_type_name`, `description`, `passing_score`, `max_score`, `is_theoretical`, `created_at`) VALUES
(1, 'Pre-test', 'Initial assessment test', 70, 100, 1, '2026-01-01 08:16:57'),
(2, 'Mid-term', 'Halfway progress test', 75, 100, 1, '2026-01-01 08:16:57'),
(3, 'Final Exam', 'Final theoretical examination', 80, 100, 1, '2026-01-01 08:16:57'),
(4, 'Practical Assessment', 'Driving skills evaluation', 85, 100, 0, '2026-01-01 08:16:57');

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

CREATE TABLE `feedback` (
  `feedback_id` int(11) NOT NULL,
  `enrollment_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `instructor_id` int(11) NOT NULL,
  `rating` int(11) NOT NULL,
  `comment` text DEFAULT NULL,
  `date_submitted` date NOT NULL,
  `is_anonymous` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `instructor`
--

CREATE TABLE `instructor` (
  `instructor_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `year_experience` int(11) NOT NULL DEFAULT 0,
  `professional_license_no` varchar(50) NOT NULL,
  `medical_cert` varchar(255) DEFAULT NULL,
  `medical_cert_expiry` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_cost`
--

CREATE TABLE `job_cost` (
  `job_cost_id` int(11) NOT NULL,
  `job_order_id` int(11) NOT NULL,
  `labor_cost` decimal(10,2) DEFAULT 0.00,
  `part_cost` decimal(10,2) DEFAULT 0.00,
  `miscellaneous_cost` decimal(10,2) DEFAULT 0.00,
  `discount` decimal(10,2) DEFAULT 0.00,
  `tax` decimal(10,2) DEFAULT 0.00,
  `total_cost` decimal(10,2) GENERATED ALWAYS AS (`labor_cost` + `part_cost` + `miscellaneous_cost` - `discount` + `tax`) STORED,
  `payment_status` enum('Unpaid','Partial','Paid') DEFAULT 'Unpaid',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_detail`
--

CREATE TABLE `job_detail` (
  `job_detail_id` int(11) NOT NULL,
  `job_order_id` int(11) NOT NULL,
  `description` varchar(500) NOT NULL,
  `remarks` text DEFAULT NULL,
  `detail_order` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_order`
--

CREATE TABLE `job_order` (
  `job_order_id` int(11) NOT NULL,
  `vehicle_id` int(11) NOT NULL,
  `job_type_id` int(11) NOT NULL,
  `requested_date` date NOT NULL,
  `scheduled_date` date DEFAULT NULL,
  `completion_date` date DEFAULT NULL,
  `status_id` int(11) NOT NULL,
  `instructor_id` int(11) DEFAULT NULL,
  `priority` enum('Low','Medium','High','Critical') DEFAULT 'Medium',
  `problem_description` text DEFAULT NULL,
  `odometer_reading` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_part`
--

CREATE TABLE `job_part` (
  `job_part_id` int(11) NOT NULL,
  `job_order_id` int(11) NOT NULL,
  `part_name` varchar(200) NOT NULL,
  `part_number` varchar(100) DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL,
  `supplier` varchar(200) DEFAULT NULL,
  `warranty_period_months` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_task`
--

CREATE TABLE `job_task` (
  `job_task_id` int(11) NOT NULL,
  `job_order_id` int(11) NOT NULL,
  `task_description` text NOT NULL,
  `assigned_to` varchar(200) DEFAULT NULL,
  `status_id` int(11) NOT NULL,
  `estimated_hours` decimal(5,2) DEFAULT NULL,
  `actual_hours` decimal(5,2) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `license_type_applied`
--

CREATE TABLE `license_type_applied` (
  `license_type_id` int(11) NOT NULL,
  `license_type_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `license_type_applied`
--

INSERT INTO `license_type_applied` (`license_type_id`, `license_type_name`, `description`, `created_at`) VALUES
(1, 'Student Permit', 'Learner\'s permit for beginner drivers', '2026-01-01 08:16:57'),
(2, 'Non-Professional', 'License for private vehicle drivers', '2026-01-01 08:16:57'),
(3, 'Professional', 'License for commercial vehicle drivers', '2026-01-01 08:16:57');

-- --------------------------------------------------------

--
-- Table structure for table `module`
--

CREATE TABLE `module` (
  `module_id` int(11) NOT NULL,
  `driving_class_id` int(11) NOT NULL,
  `module_name` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `lesson_type` enum('Video','Text','Interactive','Quiz','Practical') NOT NULL,
  `instructor_id` int(11) DEFAULT NULL,
  `module_order` int(11) NOT NULL,
  `duration_minutes` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payment`
--

CREATE TABLE `payment` (
  `payment_id` int(11) NOT NULL,
  `enrollment_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('Cash','Credit Card','Debit Card','Bank Transfer','GCash','PayMaya') NOT NULL,
  `payment_date` datetime NOT NULL,
  `reference_number` varchar(100) DEFAULT NULL,
  `status` enum('Pending','Completed','Failed','Refunded') DEFAULT 'Completed',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `practical_checklist`
--

CREATE TABLE `practical_checklist` (
  `practical_checklist_id` int(11) NOT NULL,
  `module_id` int(11) NOT NULL,
  `description` varchar(500) NOT NULL,
  `skill_level` enum('Beginner','Intermediate','Advanced') DEFAULT 'Beginner',
  `max_score` int(11) DEFAULT 10,
  `is_required` tinyint(1) DEFAULT 1,
  `display_order` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `practical_driving`
--

CREATE TABLE `practical_driving` (
  `practical_driving_id` int(11) NOT NULL,
  `enrollment_id` int(11) NOT NULL,
  `instructor_id` int(11) NOT NULL,
  `vehicle_id` int(11) NOT NULL,
  `session_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `hours_completed` decimal(4,2) NOT NULL,
  `location` varchar(200) DEFAULT NULL,
  `status_id` int(11) NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `practical_driving_check`
--

CREATE TABLE `practical_driving_check` (
  `practical_driving_check_id` int(11) NOT NULL,
  `practical_driving_id` int(11) NOT NULL,
  `practical_checklist_id` int(11) NOT NULL,
  `status_id` int(11) NOT NULL,
  `score` int(11) DEFAULT NULL,
  `instructor_notes` text DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `role`
--

CREATE TABLE `role` (
  `role_id` int(11) NOT NULL,
  `role_name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `role`
--

INSERT INTO `role` (`role_id`, `role_name`, `description`, `created_at`) VALUES
(1, 'Admin', 'System administrator with full access', '2026-01-01 08:16:57'),
(2, 'Student', 'Driving student enrolled in courses', '2026-01-01 08:16:57'),
(3, 'Instructor', 'Driving instructor teaching students', '2026-01-01 08:16:57');

-- --------------------------------------------------------

--
-- Table structure for table `status`
--

CREATE TABLE `status` (
  `status_id` int(11) NOT NULL,
  `status_name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `status_category` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `status`
--

INSERT INTO `status` (`status_id`, `status_name`, `description`, `status_category`, `created_at`) VALUES
(1, 'Active', 'Active status', 'user', '2026-01-01 08:16:57'),
(2, 'Inactive', 'Inactive status', 'user', '2026-01-01 08:16:57'),
(3, 'Pending', 'Pending status', 'enrollment', '2026-01-01 08:16:57'),
(4, 'Approved', 'Approved status', 'enrollment', '2026-01-01 08:16:57'),
(5, 'Completed', 'Completed status', 'enrollment', '2026-01-01 08:16:57'),
(6, 'Cancelled', 'Cancelled status', 'enrollment', '2026-01-01 08:16:57'),
(7, 'Available', 'Vehicle is available', 'vehicle', '2026-01-01 08:16:57'),
(8, 'In Use', 'Vehicle is currently in use', 'vehicle', '2026-01-01 08:16:57'),
(9, 'Under Maintenance', 'Vehicle is under maintenance', 'vehicle', '2026-01-01 08:16:57'),
(10, 'Ongoing', 'Task is ongoing', 'job_order', '2026-01-01 08:16:57'),
(11, 'Finished', 'Task is finished', 'job_order', '2026-01-01 08:16:57');

-- --------------------------------------------------------

--
-- Table structure for table `student`
--

CREATE TABLE `student` (
  `student_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `license_type_id` int(11) NOT NULL,
  `birthdate` date NOT NULL,
  `emergency_contact_name` varchar(200) NOT NULL,
  `emergency_contact_num` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Triggers `student`
--
DELIMITER $$
CREATE TRIGGER `ValidateStudentAge` BEFORE INSERT ON `student` FOR EACH ROW BEGIN
    DECLARE age_years INT;
    SET age_years = TIMESTAMPDIFF(YEAR, NEW.birthdate, CURDATE());
    
    IF age_years < 16 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student must be at least 16 years old';
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `theoretical_exam`
--

CREATE TABLE `theoretical_exam` (
  `exam_id` int(11) NOT NULL,
  `enrollment_id` int(11) NOT NULL,
  `exam_type_id` int(11) NOT NULL,
  `score` decimal(5,2) NOT NULL,
  `date_taken` datetime NOT NULL,
  `time_spent_minutes` int(11) DEFAULT NULL,
  `passed` tinyint(1) GENERATED ALWAYS AS (`score` >= 75) STORED,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `mid_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) NOT NULL,
  `suffix` varchar(10) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `contact_num` varchar(20) NOT NULL,
  `status_id` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `vehicle`
--

CREATE TABLE `vehicle` (
  `vehicle_id` int(11) NOT NULL,
  `model` varchar(100) NOT NULL,
  `plate_number` varchar(20) NOT NULL,
  `transmission_type` enum('Manual','Automatic') NOT NULL,
  `ownership_type` enum('School-owned','Student-owned') NOT NULL,
  `year_manufactured` year(4) DEFAULT NULL,
  `last_maintenance_date` date DEFAULT NULL,
  `next_maintenance_date` date DEFAULT NULL,
  `status_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD PRIMARY KEY (`audit_id`),
  ADD KEY `idx_audit_table` (`table_name`,`record_id`),
  ADD KEY `idx_audit_user` (`user_id`),
  ADD KEY `idx_audit_date` (`created_at`);

--
-- Indexes for table `driving_class`
--
ALTER TABLE `driving_class`
  ADD PRIMARY KEY (`driving_class_id`),
  ADD KEY `idx_class_active` (`is_active`);

--
-- Indexes for table `enrollment`
--
ALTER TABLE `enrollment`
  ADD PRIMARY KEY (`enrollment_id`),
  ADD UNIQUE KEY `unique_active_enrollment` (`student_id`,`driving_class_id`,`status_id`),
  ADD KEY `vehicle_id` (`vehicle_id`),
  ADD KEY `idx_enrollment_status` (`status_id`),
  ADD KEY `idx_enrollment_student` (`student_id`),
  ADD KEY `idx_enrollment_class` (`driving_class_id`);

--
-- Indexes for table `exam_type`
--
ALTER TABLE `exam_type`
  ADD PRIMARY KEY (`exam_type_id`),
  ADD UNIQUE KEY `exam_type_name` (`exam_type_name`);

--
-- Indexes for table `feedback`
--
ALTER TABLE `feedback`
  ADD PRIMARY KEY (`feedback_id`),
  ADD UNIQUE KEY `unique_feedback` (`enrollment_id`,`student_id`,`instructor_id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `idx_feedback_enrollment` (`enrollment_id`),
  ADD KEY `idx_feedback_instructor` (`instructor_id`),
  ADD KEY `idx_feedback_rating` (`rating`);

--
-- Indexes for table `instructor`
--
ALTER TABLE `instructor`
  ADD PRIMARY KEY (`instructor_id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `professional_license_no` (`professional_license_no`),
  ADD KEY `idx_instructor_user` (`user_id`),
  ADD KEY `idx_instructor_license` (`professional_license_no`);

--
-- Indexes for table `job_cost`
--
ALTER TABLE `job_cost`
  ADD PRIMARY KEY (`job_cost_id`),
  ADD UNIQUE KEY `job_order_id` (`job_order_id`),
  ADD KEY `idx_job_cost_order` (`job_order_id`);

--
-- Indexes for table `job_detail`
--
ALTER TABLE `job_detail`
  ADD PRIMARY KEY (`job_detail_id`),
  ADD KEY `idx_job_detail_order` (`job_order_id`);

--
-- Indexes for table `job_order`
--
ALTER TABLE `job_order`
  ADD PRIMARY KEY (`job_order_id`),
  ADD KEY `instructor_id` (`instructor_id`),
  ADD KEY `idx_job_order_vehicle` (`vehicle_id`),
  ADD KEY `idx_job_order_status` (`status_id`),
  ADD KEY `idx_job_order_dates` (`requested_date`,`scheduled_date`);

--
-- Indexes for table `job_part`
--
ALTER TABLE `job_part`
  ADD PRIMARY KEY (`job_part_id`),
  ADD KEY `idx_job_part_order` (`job_order_id`);

--
-- Indexes for table `job_task`
--
ALTER TABLE `job_task`
  ADD PRIMARY KEY (`job_task_id`),
  ADD KEY `idx_job_task_order` (`job_order_id`),
  ADD KEY `idx_job_task_status` (`status_id`);

--
-- Indexes for table `license_type_applied`
--
ALTER TABLE `license_type_applied`
  ADD PRIMARY KEY (`license_type_id`),
  ADD UNIQUE KEY `license_type_name` (`license_type_name`);

--
-- Indexes for table `module`
--
ALTER TABLE `module`
  ADD PRIMARY KEY (`module_id`),
  ADD UNIQUE KEY `unique_module_order` (`driving_class_id`,`module_order`),
  ADD KEY `idx_module_class` (`driving_class_id`),
  ADD KEY `idx_module_instructor` (`instructor_id`);

--
-- Indexes for table `payment`
--
ALTER TABLE `payment`
  ADD PRIMARY KEY (`payment_id`),
  ADD UNIQUE KEY `reference_number` (`reference_number`),
  ADD KEY `idx_payment_enrollment` (`enrollment_id`),
  ADD KEY `idx_payment_date` (`payment_date`);

--
-- Indexes for table `practical_checklist`
--
ALTER TABLE `practical_checklist`
  ADD PRIMARY KEY (`practical_checklist_id`),
  ADD UNIQUE KEY `unique_checklist_order` (`module_id`,`display_order`),
  ADD KEY `idx_checklist_module` (`module_id`);

--
-- Indexes for table `practical_driving`
--
ALTER TABLE `practical_driving`
  ADD PRIMARY KEY (`practical_driving_id`),
  ADD KEY `status_id` (`status_id`),
  ADD KEY `idx_practical_enrollment` (`enrollment_id`),
  ADD KEY `idx_practical_instructor` (`instructor_id`),
  ADD KEY `idx_practical_vehicle` (`vehicle_id`),
  ADD KEY `idx_practical_date` (`session_date`);

--
-- Indexes for table `practical_driving_check`
--
ALTER TABLE `practical_driving_check`
  ADD PRIMARY KEY (`practical_driving_check_id`),
  ADD UNIQUE KEY `unique_driving_checklist` (`practical_driving_id`,`practical_checklist_id`),
  ADD KEY `status_id` (`status_id`),
  ADD KEY `idx_driving_check_driving` (`practical_driving_id`),
  ADD KEY `idx_driving_check_checklist` (`practical_checklist_id`);

--
-- Indexes for table `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`role_id`),
  ADD UNIQUE KEY `role_name` (`role_name`);

--
-- Indexes for table `status`
--
ALTER TABLE `status`
  ADD PRIMARY KEY (`status_id`),
  ADD UNIQUE KEY `status_name` (`status_name`);

--
-- Indexes for table `student`
--
ALTER TABLE `student`
  ADD PRIMARY KEY (`student_id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `license_type_id` (`license_type_id`),
  ADD KEY `idx_student_user` (`user_id`);

--
-- Indexes for table `theoretical_exam`
--
ALTER TABLE `theoretical_exam`
  ADD PRIMARY KEY (`exam_id`),
  ADD UNIQUE KEY `unique_exam_enrollment` (`enrollment_id`,`exam_type_id`),
  ADD KEY `exam_type_id` (`exam_type_id`),
  ADD KEY `idx_exam_enrollment` (`enrollment_id`),
  ADD KEY `idx_exam_date` (`date_taken`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `role_id` (`role_id`),
  ADD KEY `idx_user_email` (`email`),
  ADD KEY `idx_user_status` (`status_id`);

--
-- Indexes for table `vehicle`
--
ALTER TABLE `vehicle`
  ADD PRIMARY KEY (`vehicle_id`),
  ADD UNIQUE KEY `plate_number` (`plate_number`),
  ADD KEY `idx_vehicle_status` (`status_id`),
  ADD KEY `idx_vehicle_plate` (`plate_number`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `audit_log`
--
ALTER TABLE `audit_log`
  MODIFY `audit_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `driving_class`
--
ALTER TABLE `driving_class`
  MODIFY `driving_class_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `enrollment`
--
ALTER TABLE `enrollment`
  MODIFY `enrollment_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `exam_type`
--
ALTER TABLE `exam_type`
  MODIFY `exam_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `feedback`
--
ALTER TABLE `feedback`
  MODIFY `feedback_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `instructor`
--
ALTER TABLE `instructor`
  MODIFY `instructor_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_cost`
--
ALTER TABLE `job_cost`
  MODIFY `job_cost_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_detail`
--
ALTER TABLE `job_detail`
  MODIFY `job_detail_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_order`
--
ALTER TABLE `job_order`
  MODIFY `job_order_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_part`
--
ALTER TABLE `job_part`
  MODIFY `job_part_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_task`
--
ALTER TABLE `job_task`
  MODIFY `job_task_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `license_type_applied`
--
ALTER TABLE `license_type_applied`
  MODIFY `license_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `module`
--
ALTER TABLE `module`
  MODIFY `module_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payment`
--
ALTER TABLE `payment`
  MODIFY `payment_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `practical_checklist`
--
ALTER TABLE `practical_checklist`
  MODIFY `practical_checklist_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `practical_driving`
--
ALTER TABLE `practical_driving`
  MODIFY `practical_driving_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `practical_driving_check`
--
ALTER TABLE `practical_driving_check`
  MODIFY `practical_driving_check_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `role`
--
ALTER TABLE `role`
  MODIFY `role_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `status`
--
ALTER TABLE `status`
  MODIFY `status_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `student`
--
ALTER TABLE `student`
  MODIFY `student_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `theoretical_exam`
--
ALTER TABLE `theoretical_exam`
  MODIFY `exam_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `vehicle`
--
ALTER TABLE `vehicle`
  MODIFY `vehicle_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `enrollment`
--
ALTER TABLE `enrollment`
  ADD CONSTRAINT `enrollment_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `student` (`student_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `enrollment_ibfk_2` FOREIGN KEY (`driving_class_id`) REFERENCES `driving_class` (`driving_class_id`),
  ADD CONSTRAINT `enrollment_ibfk_3` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicle` (`vehicle_id`) ON DELETE SET NULL,
  ADD CONSTRAINT `enrollment_ibfk_4` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `feedback`
--
ALTER TABLE `feedback`
  ADD CONSTRAINT `feedback_ibfk_1` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollment` (`enrollment_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `feedback_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `student` (`student_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `feedback_ibfk_3` FOREIGN KEY (`instructor_id`) REFERENCES `instructor` (`instructor_id`) ON DELETE CASCADE;

--
-- Constraints for table `instructor`
--
ALTER TABLE `instructor`
  ADD CONSTRAINT `instructor_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `job_cost`
--
ALTER TABLE `job_cost`
  ADD CONSTRAINT `job_cost_ibfk_1` FOREIGN KEY (`job_order_id`) REFERENCES `job_order` (`job_order_id`) ON DELETE CASCADE;

--
-- Constraints for table `job_detail`
--
ALTER TABLE `job_detail`
  ADD CONSTRAINT `job_detail_ibfk_1` FOREIGN KEY (`job_order_id`) REFERENCES `job_order` (`job_order_id`) ON DELETE CASCADE;

--
-- Constraints for table `job_order`
--
ALTER TABLE `job_order`
  ADD CONSTRAINT `job_order_ibfk_1` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicle` (`vehicle_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_order_ibfk_2` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`),
  ADD CONSTRAINT `job_order_ibfk_3` FOREIGN KEY (`instructor_id`) REFERENCES `instructor` (`instructor_id`) ON DELETE SET NULL;

--
-- Constraints for table `job_part`
--
ALTER TABLE `job_part`
  ADD CONSTRAINT `job_part_ibfk_1` FOREIGN KEY (`job_order_id`) REFERENCES `job_order` (`job_order_id`) ON DELETE CASCADE;

--
-- Constraints for table `job_task`
--
ALTER TABLE `job_task`
  ADD CONSTRAINT `job_task_ibfk_1` FOREIGN KEY (`job_order_id`) REFERENCES `job_order` (`job_order_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_task_ibfk_2` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `module`
--
ALTER TABLE `module`
  ADD CONSTRAINT `module_ibfk_1` FOREIGN KEY (`driving_class_id`) REFERENCES `driving_class` (`driving_class_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `module_ibfk_2` FOREIGN KEY (`instructor_id`) REFERENCES `instructor` (`instructor_id`) ON DELETE SET NULL;

--
-- Constraints for table `payment`
--
ALTER TABLE `payment`
  ADD CONSTRAINT `payment_ibfk_1` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollment` (`enrollment_id`) ON DELETE CASCADE;

--
-- Constraints for table `practical_checklist`
--
ALTER TABLE `practical_checklist`
  ADD CONSTRAINT `practical_checklist_ibfk_1` FOREIGN KEY (`module_id`) REFERENCES `module` (`module_id`) ON DELETE CASCADE;

--
-- Constraints for table `practical_driving`
--
ALTER TABLE `practical_driving`
  ADD CONSTRAINT `practical_driving_ibfk_1` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollment` (`enrollment_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `practical_driving_ibfk_2` FOREIGN KEY (`instructor_id`) REFERENCES `instructor` (`instructor_id`),
  ADD CONSTRAINT `practical_driving_ibfk_3` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicle` (`vehicle_id`),
  ADD CONSTRAINT `practical_driving_ibfk_4` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `practical_driving_check`
--
ALTER TABLE `practical_driving_check`
  ADD CONSTRAINT `practical_driving_check_ibfk_1` FOREIGN KEY (`practical_driving_id`) REFERENCES `practical_driving` (`practical_driving_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `practical_driving_check_ibfk_2` FOREIGN KEY (`practical_checklist_id`) REFERENCES `practical_checklist` (`practical_checklist_id`),
  ADD CONSTRAINT `practical_driving_check_ibfk_3` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `student`
--
ALTER TABLE `student`
  ADD CONSTRAINT `student_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_ibfk_2` FOREIGN KEY (`license_type_id`) REFERENCES `license_type_applied` (`license_type_id`);

--
-- Constraints for table `theoretical_exam`
--
ALTER TABLE `theoretical_exam`
  ADD CONSTRAINT `theoretical_exam_ibfk_1` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollment` (`enrollment_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `theoretical_exam_ibfk_2` FOREIGN KEY (`exam_type_id`) REFERENCES `exam_type` (`exam_type_id`);

--
-- Constraints for table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `user_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `role` (`role_id`),
  ADD CONSTRAINT `user_ibfk_2` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `vehicle`
--
ALTER TABLE `vehicle`
  ADD CONSTRAINT `vehicle_ibfk_1` FOREIGN KEY (`status_id`) REFERENCES `status` (`status_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
