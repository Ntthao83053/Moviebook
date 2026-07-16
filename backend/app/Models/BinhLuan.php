<?php

namespace App\Models;

use Core\Model;
use PDO;

class BinhLuan extends Model
{
    protected $table = 'binh_luan';

    public function create($tacPhamId, $nguoiDungId, $noiDung, $parentId = null)
    {
        $sql = "INSERT INTO {$this->table} (tac_pham_id, nguoi_dung_id, parent_id, noi_dung)
                VALUES (?, ?, ?, ?)";
        $stmt = $this->query($sql, [$tacPhamId, $nguoiDungId, $parentId, $noiDung]);
        return $stmt ? $this->db->lastInsertId() : false;
    }

    public function hasRootComment($tacPhamId, $nguoiDungId)
    {
        $sql = "SELECT id
            FROM {$this->table}
            WHERE tac_pham_id = ?
              AND nguoi_dung_id = ?
              AND parent_id IS NULL
            LIMIT 1";

        $stmt = $this->query($sql, [$tacPhamId, $nguoiDungId]);

        return $stmt && $stmt->fetch(PDO::FETCH_ASSOC);
    }

    /**
     * Lấy toàn bộ bình luận của 1 tác phẩm dưới dạng CÂY (nested):
     * mỗi bình luận có mảng con 'replies' chứa các phản hồi trực tiếp.
     */
    public function getTree($tacPhamId)
    {
        $sql = "SELECT bl.*, u.fullname AS ten_nguoi_dung, u.avatar
                FROM {$this->table} bl
                INNER JOIN users u ON u.id = bl.nguoi_dung_id
                WHERE bl.tac_pham_id = ?
                ORDER BY bl.created_at ASC";

        $stmt = $this->query($sql, [$tacPhamId]);
        $flat = $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];

        return $this->buildTree($flat);
    }

    private function buildTree(array $flat, $parentId = null)
    {
        $tree = [];
        foreach ($flat as $item) {
            $itemParent = $item['parent_id'] !== null ? (int) $item['parent_id'] : null;
            if ($itemParent === $parentId) {
                $item['replies'] = $this->buildTree($flat, (int) $item['id']);
                $tree[] = $item;
            }
        }
        return $tree;
    }

    public function find($id)
    {
        $sql = "SELECT * FROM {$this->table} WHERE id = ?";
        $stmt = $this->query($sql, [$id]);
        return $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : null;
    }

    public function update($id, $noiDung)
    {
        $sql = "UPDATE {$this->table} SET noi_dung = ? WHERE id = ?";
        $stmt = $this->query($sql, [$noiDung, $id]);
        return $stmt !== false;
    }

    /**
     * Xóa bình luận. Nhờ FOREIGN KEY parent_id ... ON DELETE CASCADE ở schema,
     * xóa 1 bình luận gốc sẽ tự động xóa toàn bộ nhánh phản hồi con của nó.
     */
    public function delete($id)
    {
        $sql = "DELETE FROM {$this->table} WHERE id = ?";
        $stmt = $this->query($sql, [$id]);
        return $stmt !== false;
    }
}
