<?php

namespace App\Models;

use Core\Model;
use PDO;

class DanhGia extends Model {
    protected $table = 'danh_gia';

    /**
     * Chấm điểm cho tác phẩm.
     * Nhờ UNIQUE KEY(nguoi_dung_id, tac_pham_id) ở tầng DB, dùng
     * INSERT ... ON DUPLICATE KEY UPDATE để: nếu chưa từng đánh giá -> tạo mới,
     * nếu đã đánh giá rồi -> cập nhật lại điểm (không tạo bản ghi trùng).
     */
    public function upsert($nguoiDungId, $tacPhamId, $diem) {
        $sql = "INSERT INTO {$this->table} (nguoi_dung_id, tac_pham_id, diem)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE diem = VALUES(diem), updated_at = CURRENT_TIMESTAMP";

        $stmt = $this->query($sql, [$nguoiDungId, $tacPhamId, $diem]);
        return $stmt !== false;
    }

    public function getByUserAndTacPham($nguoiDungId, $tacPhamId) {
        $sql = "SELECT * FROM {$this->table} WHERE nguoi_dung_id = ? AND tac_pham_id = ?";
        $stmt = $this->query($sql, [$nguoiDungId, $tacPhamId]);
        return $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : null;
    }

    /**
     * Thống kê điểm trung bình + số lượt đánh giá cho 1 tác phẩm.
     */
    public function thongKe($tacPhamId) {
        $sql = "SELECT
                    ROUND(AVG(diem), 2) AS diem_trung_binh,
                    COUNT(*) AS so_luot_danh_gia
                FROM {$this->table}
                WHERE tac_pham_id = ?";
        $stmt = $this->query($sql, [$tacPhamId]);
        return $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : ['diem_trung_binh' => null, 'so_luot_danh_gia' => 0];
    }
}
