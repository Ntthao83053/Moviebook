<?php

namespace App\Models;

use Core\Model;
use PDO;

class Favorite extends Model
{
    protected $table = "favorites";

    /**
     * Lấy danh sách yêu thích của người dùng
     */
    public function getByUser($userId)
    {
        $sql = "SELECT
                    tp.*,
                    f.id AS favorite_id,
                    ROUND(AVG(dg.diem),2) AS diem_trung_binh,
                    COUNT(DISTINCT dg.id) AS so_luot_danh_gia
                FROM favorites f
                INNER JOIN tac_pham tp
                    ON tp.id = f.tac_pham_id
                LEFT JOIN danh_gia dg
                    ON dg.tac_pham_id = tp.id
                WHERE f.user_id = ?
                GROUP BY tp.id
                ORDER BY f.created_at DESC";

        $stmt = $this->query($sql, [$userId]);

        return $stmt
            ? $stmt->fetchAll(PDO::FETCH_ASSOC)
            : [];
    }

    /**
     * Kiểm tra đã yêu thích chưa
     */
    public function exists($userId, $tacPhamId)
    {
        $sql = "SELECT id
                FROM favorites
                WHERE user_id = ?
                AND tac_pham_id = ?";

        $stmt = $this->query($sql, [
            $userId,
            $tacPhamId
        ]);

        return $stmt
            ? $stmt->fetch(PDO::FETCH_ASSOC)
            : null;
    }

    /**
     * Thêm yêu thích
     */
    public function create($userId, $tacPhamId)
    {
        $sql = "INSERT INTO favorites
                (user_id, tac_pham_id)
                VALUES (?, ?)";

        return $this->query($sql, [
            $userId,
            $tacPhamId
        ]) !== false;
    }

    /**
     * Xóa yêu thích
     */
    // public function delete($userId, $tacPhamId)
    // {
    //     $sql = "DELETE FROM favorites
    //             WHERE nguoi_dung_id = ?
    //             AND tac_pham_id = ?";

    //     return $this->query($sql, [
    //         $userId,
    //         $tacPhamId
    //     ]) !== false;
    // }\
    public function remove($userId, $tacPhamId)
    {
        $sql = "DELETE FROM favorites
            WHERE user_id = ?
            AND tac_pham_id = ?";

        return $this->query($sql, [
            $userId,
            $tacPhamId
        ]) !== false;
    }
}