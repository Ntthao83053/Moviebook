<?php

namespace App\Models;

use Core\Model;
use PDO;

class TacPham extends Model
{
    protected $table = 'tac_pham';

    /**
     * Tra cứu / tìm kiếm tác phẩm theo:
     * - loai: 'phim' | 'sach'
     * - q: từ khóa tìm trong tiêu đề HOẶC tác giả/đạo diễn
     * - the_loai_id: lọc theo thể loại
     * Kèm điểm trung bình + số lượt đánh giá (AVG/COUNT + GROUP BY).
     */
    public function search($filters = [])
    {
        $where = [];
        $params = [];

        if (!empty($filters['loai'])) {
            $where[] = 'tp.loai = ?';
            $params[] = $filters['loai'];
        }

        if (!empty($filters['q'])) {
            $where[] = '(tp.tieu_de LIKE ? OR tp.nguoi_sang_tao LIKE ?)';
            $keyword = '%' . $filters['q'] . '%';
            $params[] = $keyword;
            $params[] = $keyword;
        }

        $joinTheLoai = '';
        if (!empty($filters['the_loai_id'])) {
            $joinTheLoai = 'INNER JOIN tac_pham_the_loai f_tptl ON f_tptl.tac_pham_id = tp.id AND f_tptl.the_loai_id = ?';
            // Chèn param này lên đầu vì JOIN xuất hiện trước WHERE trong câu SQL
            array_unshift($params, $filters['the_loai_id']);
        }

        $whereSql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $sql = "SELECT
                    tp.*,
                    ROUND(AVG(dg.diem), 2) AS diem_trung_binh,
                    COUNT(DISTINCT dg.id) AS so_luot_danh_gia,
                    GROUP_CONCAT(DISTINCT tl.ten ORDER BY tl.ten SEPARATOR ', ') AS ten_the_loai
                FROM tac_pham tp
                $joinTheLoai
                LEFT JOIN danh_gia dg ON dg.tac_pham_id = tp.id
                LEFT JOIN tac_pham_the_loai tptl ON tptl.tac_pham_id = tp.id
                LEFT JOIN the_loai tl ON tl.id = tptl.the_loai_id
                $whereSql
                GROUP BY tp.id
                ORDER BY tp.created_at DESC";

        $stmt = $this->query($sql, $params);
        return $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    /**
     * Chi tiết 1 tác phẩm + điểm trung bình, số lượt đánh giá, danh sách thể loại.
     */
    public function findDetail($id)
    {
        $sql = "SELECT
                    tp.*,
                    ROUND(AVG(dg.diem), 2) AS diem_trung_binh,
                    COUNT(DISTINCT dg.id) AS so_luot_danh_gia
                FROM tac_pham tp
                LEFT JOIN danh_gia dg ON dg.tac_pham_id = tp.id
                WHERE tp.id = ?
                GROUP BY tp.id";

        $stmt = $this->query($sql, [$id]);
        $tacPham = $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : null;

        if (!$tacPham) {
            return null;
        }

        $sqlTheLoai = "SELECT tl.id, tl.ten
                       FROM the_loai tl
                       INNER JOIN tac_pham_the_loai tptl ON tptl.the_loai_id = tl.id
                       WHERE tptl.tac_pham_id = ?
                       ORDER BY tl.ten";
        $stmtTL = $this->query($sqlTheLoai, [$id]);
        $tacPham['the_loai'] = $stmtTL ? $stmtTL->fetchAll(PDO::FETCH_ASSOC) : [];

        return $tacPham;
    }

    // public function create($data) {
    //     $sql = "INSERT INTO {$this->table} (loai, tieu_de, nguoi_sang_tao, nam_phat_hanh, mo_ta, anh_bia)
    //             VALUES (?, ?, ?, ?, ?, ?)";
    //     $stmt = $this->query($sql, [
    //         $data['loai'],
    //         $data['tieu_de'],
    //         $data['nguoi_sang_tao'] ?? null,
    //         $data['nam_phat_hanh'] ?? null,
    //         $data['mo_ta'] ?? null,
    //         $data['anh_bia'] ?? null,
    //     ]);
    //     return $stmt ? $this->db->lastInsertId() : false;
    // }
    public function create($data)
    {
        $sql = "INSERT INTO {$this->table}
            (
                loai,
                tieu_de,
                nguoi_sang_tao,
                nam_phat_hanh,
                quoc_gia,
                ngon_ngu,
                thoi_luong,
                so_trang,
                nha_xuat_ban,
                mo_ta,
                anh_bia
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        $stmt = $this->query($sql, [
            $data['loai'],
            $data['tieu_de'],
            $data['nguoi_sang_tao'] ?? null,
            $data['nam_phat_hanh'] ?? null,
            $data['quoc_gia'] ?? null,
            $data['ngon_ngu'] ?? null,
            $data['thoi_luong'] ?? null,
            $data['so_trang'] ?? null,
            $data['nha_xuat_ban'] ?? null,
            $data['mo_ta'] ?? null,
            $data['anh_bia'] ?? null,
        ]);

        return $stmt ? $this->db->lastInsertId() : false;
    }

    public function ganTheLoai($tacPhamId, array $theLoaiIds)
    {
        $sql = "INSERT IGNORE INTO tac_pham_the_loai (tac_pham_id, the_loai_id) VALUES (?, ?)";
        foreach ($theLoaiIds as $theLoaiId) {
            $this->query($sql, [$tacPhamId, $theLoaiId]);
        }
        return true;
    }

    /**
     * Thay thế TOÀN BỘ danh sách thể loại của 1 tác phẩm (dùng khi sửa).
     */
    public function capNhatTheLoai($tacPhamId, array $theLoaiIds)
    {
        $this->query("DELETE FROM tac_pham_the_loai WHERE tac_pham_id = ?", [$tacPhamId]);
        return $this->ganTheLoai($tacPhamId, $theLoaiIds);
    }

    // public function update($id, $data) {
    //     $sql = "UPDATE {$this->table}
    //             SET loai = ?, tieu_de = ?, nguoi_sang_tao = ?, nam_phat_hanh = ?, mo_ta = ?, anh_bia = ?
    //             WHERE id = ?";
    //     $stmt = $this->query($sql, [
    //         $data['loai'],
    //         $data['tieu_de'],
    //         $data['nguoi_sang_tao'] ?? null,
    //         $data['nam_phat_hanh'] ?? null,
    //         $data['mo_ta'] ?? null,
    //         $data['anh_bia'] ?? null,
    //         $id,
    //     ]);
    //     return $stmt !== false;
    // }
    public function update($id, $data)
    {

        $sql = "UPDATE {$this->table}
            SET
                loai = ?,
                tieu_de = ?,
                nguoi_sang_tao = ?,
                nam_phat_hanh = ?,
                quoc_gia = ?,
                ngon_ngu = ?,
                thoi_luong = ?,
                so_trang = ?,
                nha_xuat_ban = ?,
                mo_ta = ?,
                anh_bia = ?
            WHERE id = ?";

        $stmt = $this->query($sql, [

            $data['loai'],
            $data['tieu_de'],
            $data['nguoi_sang_tao'] ?? null,
            $data['nam_phat_hanh'] ?? null,

            $data['quoc_gia'] ?? null,
            $data['ngon_ngu'] ?? null,
            $data['thoi_luong'] ?? null,
            $data['so_trang'] ?? null,
            $data['nha_xuat_ban'] ?? null,

            $data['mo_ta'] ?? null,
            $data['anh_bia'] ?? null,

            $id
        ]);

        return $stmt !== false;
    }

    /**
     * Xóa tác phẩm. FOREIGN KEY ... ON DELETE CASCADE ở danh_gia, binh_luan,
     * tac_pham_the_loai, favorites sẽ tự dọn theo.
     */
    public function delete($id)
    {
        $sql = "DELETE FROM {$this->table} WHERE id = ?";
        $stmt = $this->query($sql, [$id]);
        return $stmt !== false;
    }

    /**
     * Gợi ý tác phẩm tương tự dựa trên:
     * 1) Số thể loại trùng khớp nhiều nhất với tác phẩm gốc
     * 2) Nếu không cùng thể loại nào, fallback theo cùng "loai" (phim/sách) + điểm trung bình cao
     */
    public function goiYTuongTu($id, $limit = 6)
    {
        $sql = "SELECT
                    tp.*,
                    ROUND(AVG(dg.diem), 2) AS diem_trung_binh,
                    COUNT(DISTINCT tptl2.the_loai_id) AS so_the_loai_trung
                FROM tac_pham tp
                INNER JOIN tac_pham_the_loai tptl2 ON tptl2.tac_pham_id = tp.id
                LEFT JOIN danh_gia dg ON dg.tac_pham_id = tp.id
                WHERE tptl2.the_loai_id IN (
                    SELECT the_loai_id FROM tac_pham_the_loai WHERE tac_pham_id = ?
                )
                AND tp.id != ?
                GROUP BY tp.id
                ORDER BY so_the_loai_trung DESC, diem_trung_binh DESC
                LIMIT ?";

        $stmt = $this->query($sql, [$id, $id, $limit]);
        $result = $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];

        if (count($result) > 0) {
            return $result;
        }

        // Fallback: cùng loại (phim/sách), điểm cao nhất
        $sqlFallback = "SELECT
                            tp.*,
                            ROUND(AVG(dg.diem), 2) AS diem_trung_binh
                        FROM tac_pham tp
                        LEFT JOIN danh_gia dg ON dg.tac_pham_id = tp.id
                        WHERE tp.loai = (SELECT loai FROM tac_pham WHERE id = ?)
                        AND tp.id != ?
                        GROUP BY tp.id
                        ORDER BY diem_trung_binh DESC
                        LIMIT ?";
        $stmt2 = $this->query($sqlFallback, [$id, $id, $limit]);
        return $stmt2 ? $stmt2->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    /**
     * Xu hướng đánh giá theo thời gian (theo tháng) cho 1 tác phẩm - phục vụ vẽ biểu đồ.
     */
    public function xuHuongDanhGia($id)
    {
        $sql = "SELECT
                    DATE_FORMAT(created_at, '%Y-%m') AS thang,
                    ROUND(AVG(diem), 2) AS diem_trung_binh,
                    COUNT(*) AS so_luot
                FROM danh_gia
                WHERE tac_pham_id = ?
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY thang ASC";

        $stmt = $this->query($sql, [$id]);
        return $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
    }
}
