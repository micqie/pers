-- Script to fix/update the manager password
-- Run this in phpMyAdmin after importing the database

USE pers_db;

-- Option 1: Update password to a known hash for 'password'
-- This hash is guaranteed to work with password: 'password'
UPDATE `tbl_users`
SET `password` = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE `username` = 'manager';

-- To verify the manager account exists:
-- SELECT id, username, email, role_id, is_approved FROM tbl_users WHERE username = 'manager';

-- To check if tbl_role has the manager role:
-- SELECT * FROM tbl_role WHERE role_name = 'manager';
