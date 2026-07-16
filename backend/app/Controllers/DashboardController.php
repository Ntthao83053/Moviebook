<?php

namespace App\Controllers;

use Core\Controller;

class DashboardController extends Controller
{

    public function stats()
    {
        try {
            $db = \Core\Database::getInstance();

            $users = $db->query("SELECT COUNT(*) as total FROM users")->fetch(\PDO::FETCH_ASSOC);

            $movies = $db->query("SELECT COUNT(*) as total FROM tac_pham WHERE loai = 'phim'")->fetch(\PDO::FETCH_ASSOC);

            $books = $db->query("SELECT COUNT(*) as total FROM tac_pham WHERE loai = 'sach'")->fetch(\PDO::FETCH_ASSOC);

            $danhGia = $db->query("SELECT COUNT(*) as total FROM danh_gia")->fetch(\PDO::FETCH_ASSOC);

            $avgRating = $db->query("SELECT AVG(diem) as avg FROM danh_gia")->fetch(\PDO::FETCH_ASSOC);

            // Top tác phẩm điểm cao nhất (AVG + GROUP BY)
            $top = $db->query(
                "SELECT
                tp.id,
                tp.tieu_de,
                tp.loai,
              ROUND(COALESCE(AVG(dg.diem), 0), 2) AS diem_trung_binh,
              COUNT(dg.id) AS so_luot_danh_gia
             FROM tac_pham tp
             LEFT JOIN danh_gia dg
             ON dg.tac_pham_id = tp.id
             GROUP BY tp.id
             ORDER BY diem_trung_binh DESC, so_luot_danh_gia DESC"
            )->fetchAll(\PDO::FETCH_ASSOC);

            $this->success('Thống kê dashboard', [
                'total_users' => (int) $users['total'],
                'total_movies' => (int) $movies['total'],
                'total_books' => (int) $books['total'],
                'total_danh_gia' => (int) $danhGia['total'],
                'avg_rating' => round($avgRating['avg'] ?? 0, 1),
                'top_tac_pham' => $top
            ]);
        } catch (\Exception $e) {

            echo "<pre>";
            echo $e->getMessage();
            echo "</pre>";
            exit;

        }

    }
}
