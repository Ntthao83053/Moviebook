<?php

namespace App\Controllers;

use Core\Controller;
use App\Models\DanhGia;
use App\Models\ActivityLog;

class DanhGiaController extends Controller {

    private $danhGiaModel;
    private $activityLog;

    public function __construct() {
        $this->danhGiaModel = new DanhGia();
        $this->activityLog = new ActivityLog();
    }

    /**
     * POST /danhgia
     * Body: { tac_pham_id, diem }
     * Mỗi người dùng chỉ có 1 đánh giá / tác phẩm: nếu đã có -> cập nhật điểm (upsert),
     * nếu chưa có -> tạo mới. Không bao giờ sinh ra bản ghi trùng lặp.
     */
    public function store() {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->input();
        $tacPhamId = $data['tac_pham_id'] ?? null;
        $diem = isset($data['diem']) ? (int)$data['diem'] : null;

        if (!$tacPhamId || $diem === null) {
            $this->error('Thiếu tac_pham_id hoặc diem', 400);
            return;
        }

        if ($diem < 1 || $diem > 10) {
            $this->error('Điểm đánh giá phải trong khoảng 1-10', 400);
            return;
        }

        $userId = $_SESSION['user_id'];
        $ok = $this->danhGiaModel->upsert($userId, $tacPhamId, $diem);

        if ($ok) {
            $this->activityLog->log($userId, 'danh_gia', 'tac_pham', $tacPhamId);
            $thongKe = $this->danhGiaModel->thongKe($tacPhamId);
            $this->success('Đánh giá đã được ghi nhận', $thongKe);
        } else {
            $this->error('Không thể lưu đánh giá', 500);
        }
    }

    /**
     * GET /danhgia/{tacPhamId}/me
     * Lấy điểm mà người dùng hiện tại đã chấm cho 1 tác phẩm (nếu có) -
     * để frontend hiển thị lại số sao đã chọn trước đó.
     */
    // public function me() {
    //     \App\Middleware\AuthMiddleware::check();

    //     $url = $_GET['url'] ?? '';
    //     $parts = explode('/', trim($url, '/'));
    //     array_pop($parts); // bỏ "me"
    //     $tacPhamId = end($parts);

    //     $danhGia = $this->danhGiaModel->getByUserAndTacPham($_SESSION['user_id'], $tacPhamId);
    //     $this->success('Đánh giá của bạn', $danhGia);
    // }
    public function me()
{
    \App\Middleware\AuthMiddleware::check();

    $tacPhamId = (int)($_GET['id'] ?? 0);

    if (!$tacPhamId) {
        $this->error('ID tác phẩm không hợp lệ', 400);
        return;
    }

    $danhGia = $this->danhGiaModel->getByUserAndTacPham(
        $_SESSION['user_id'],
        $tacPhamId
    );

    $this->success('Đánh giá của bạn', $danhGia);
 }
}
