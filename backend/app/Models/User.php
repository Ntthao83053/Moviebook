<?php

namespace App\Models;

use Core\Model;

class User extends Model {
    protected $table = 'users';

    public function findByEmail($email) {
        $sql = "SELECT * FROM {$this->table} WHERE email = ?";
        $stmt = $this->query($sql, [$email]);
        return $stmt ? $stmt->fetch(\PDO::FETCH_ASSOC) : null;
    }

    public function create($data) {
        $sql = "INSERT INTO {$this->table} (fullname, email, password, role) 
                VALUES (?, ?, ?, ?)";
        
        $stmt = $this->query($sql, [
            $data['fullname'],
            $data['email'],
            $data['password'],
            $data['role']
        ]);

        return $stmt ? $this->db->lastInsertId() : false;
    }

    public function updateProfile($id, $data) {
        $sql = "UPDATE {$this->table} SET fullname = ?, avatar = ? WHERE id = ?";
        $stmt = $this->query($sql, [$data['fullname'], $data['avatar'], $id]);
        return $stmt !== false;
    }

    /**
     * Cập nhật thông tin cơ bản (họ tên). Có thể mở rộng thêm field sau này
     * (vd: số điện thoại, ngày sinh...) nếu bảng users được bổ sung cột.
     */
    public function updateBasicInfo($id, $fullname) {
        $sql = "UPDATE {$this->table} SET fullname = ? WHERE id = ?";
        $stmt = $this->query($sql, [$fullname, $id]);
        return $stmt !== false;
    }

    /**
     * Cập nhật đường dẫn avatar
     */
    public function updateAvatar($id, $avatarPath) {
        $sql = "UPDATE {$this->table} SET avatar = ? WHERE id = ?";
        $stmt = $this->query($sql, [$avatarPath, $id]);
        return $stmt !== false;
    }

    /**
     * Cập nhật mật khẩu (đã hash sẵn từ Controller)
     */
    public function updatePassword($id, $hashedPassword) {
        $sql = "UPDATE {$this->table} SET password = ? WHERE id = ?";
        $stmt = $this->query($sql, [$hashedPassword, $id]);
        return $stmt !== false;
    }

    /**
     * Đặt lại mật khẩu theo email (dùng cho luồng quên mật khẩu, không cần biết id)
     */
    public function updatePasswordByEmail($email, $hashedPassword) {
        $sql = "UPDATE {$this->table} SET password = ? WHERE email = ?";
        $stmt = $this->query($sql, [$hashedPassword, $email]);
        return $stmt !== false;
    }
}