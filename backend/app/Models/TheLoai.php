<?php

namespace App\Models;

use Core\Model;

class TheLoai extends Model {
    protected $table = 'the_loai';

    public function all() {
        $sql = "SELECT * FROM {$this->table} ORDER BY ten ASC";
        $stmt = $this->query($sql);
        return $stmt ? $stmt->fetchAll(\PDO::FETCH_ASSOC) : [];
    }

    public function find($id) {
        $sql = "SELECT * FROM {$this->table} WHERE id = ?";
        $stmt = $this->query($sql, [$id]);
        return $stmt ? $stmt->fetch(\PDO::FETCH_ASSOC) : null;
    }

    public function create($ten, $moTa = null) {
        $sql = "INSERT INTO {$this->table} (ten, mo_ta) VALUES (?, ?)";
        $stmt = $this->query($sql, [$ten, $moTa]);
        return $stmt ? $this->db->lastInsertId() : false;
    }

    public function update($id, $ten, $moTa = null) {
        $sql = "UPDATE {$this->table} SET ten = ?, mo_ta = ? WHERE id = ?";
        $stmt = $this->query($sql, [$ten, $moTa, $id]);
        return $stmt !== false;
    }

    /**
     * Xóa thể loại. FOREIGN KEY tac_pham_the_loai ... ON DELETE CASCADE sẽ tự
     * gỡ liên kết với các tác phẩm, KHÔNG xóa tác phẩm.
     */
    public function delete($id) {
        $sql = "DELETE FROM {$this->table} WHERE id = ?";
        $stmt = $this->query($sql, [$id]);
        return $stmt !== false;
    }

    /**
     * Điểm trung bình + số lượt đánh giá theo TỪNG thể loại.
     * Dùng hàm tổng hợp AVG/COUNT kết hợp GROUP BY ngay trong SQL,
     * tránh phải loop tính toán lại ở tầng ứng dụng.
     */
    public function thongKeDiemTrungBinh() {
        $sql = "SELECT
                    tl.id AS the_loai_id,
                    tl.ten AS ten_the_loai,
                    COUNT(DISTINCT tp.id) AS so_tac_pham,
                    COUNT(dg.id) AS so_luot_danh_gia,
                    ROUND(AVG(dg.diem), 2) AS diem_trung_binh
                FROM the_loai tl
                LEFT JOIN tac_pham_the_loai tptl ON tptl.the_loai_id = tl.id
                LEFT JOIN tac_pham tp ON tp.id = tptl.tac_pham_id
                LEFT JOIN danh_gia dg ON dg.tac_pham_id = tp.id
                GROUP BY tl.id, tl.ten
                ORDER BY diem_trung_binh DESC";

        $stmt = $this->query($sql);
        return $stmt ? $stmt->fetchAll(\PDO::FETCH_ASSOC) : [];
    }
}
