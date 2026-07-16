<?php

namespace App\Models;

use Core\Model;

class PasswordReset extends Model {
    protected $table = 'password_resets';

    /**
     * Tạo bản ghi OTP mới (hết hạn sau $ttlMinutes phút)
     */
    public function create($userId, $email, $otp, $ttlMinutes = 10) {
        $sql = "INSERT INTO {$this->table} (user_id, email, otp, expires_at)
                VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))";
        $stmt = $this->query($sql, [$userId, $email, $otp, $ttlMinutes]);
        return $stmt ? $this->db->lastInsertId() : false;
    }

    /**
     * Tìm bản ghi OTP còn hiệu lực (chưa dùng, chưa hết hạn) khớp email + otp
     */
    public function findValid($email, $otp) {
        $sql = "SELECT * FROM {$this->table}
                WHERE email = ? AND otp = ? AND is_used = 0 AND expires_at >= NOW()
                ORDER BY id DESC LIMIT 1";
        $stmt = $this->query($sql, [$email, $otp]);
        return $stmt ? $stmt->fetch(\PDO::FETCH_ASSOC) : null;
    }

    /**
     * Đánh dấu OTP đã được sử dụng
     */
    public function markUsed($id) {
        $sql = "UPDATE {$this->table} SET is_used = 1 WHERE id = ?";
        $stmt = $this->query($sql, [$id]);
        return $stmt !== false;
    }

    /**
     * Vô hiệu hóa toàn bộ OTP cũ chưa dùng của 1 email (khi tạo OTP mới)
     */
    public function invalidateOld($email) {
        $sql = "UPDATE {$this->table} SET is_used = 1 WHERE email = ? AND is_used = 0";
        $this->query($sql, [$email]);
    }
}
