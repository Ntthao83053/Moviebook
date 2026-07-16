<?php

namespace App\Controllers;

use Core\Controller;
use App\Models\TacPham;
use App\Models\ActivityLog;

class TacPhamController extends Controller
{
    private $tacPhamModel;
    private $activityLog;

    public function __construct()
    {
        $this->tacPhamModel = new TacPham();
        $this->activityLog = new ActivityLog();
    }

    /**
     * GET /tacpham?loai=phim&q=dune&the_loai_id=1
     */
    public function index()
    {
        $filters = [
            'loai'        => $_GET['loai'] ?? null,
            'q'           => $_GET['q'] ?? null,
            'the_loai_id' => $_GET['the_loai_id'] ?? null,
        ];

        $data = $this->tacPhamModel->search($filters);
        $this->success('Danh sách tác phẩm', $data);
    }

    /**
     * GET /tacpham/{id}
     */
    public function show()
    {
        $id = $this->getIdFromUrl();

        if (!$id) {
            $this->error('ID tác phẩm không hợp lệ', 400);
            return;
        }

        $tacPham = $this->tacPhamModel->findDetail($id);

        if ($tacPham) {
            $this->success('Chi tiết tác phẩm', $tacPham);
        } else {
            $this->error('Không tìm thấy tác phẩm', 404);
        }
    }

    /**
     * POST /tacpham
     */
    public function store()
    {
        \App\Middleware\AuthMiddleware::adminOnly();

        $data = $this->input();

        if (empty($data['tieu_de']) || empty($data['loai'])) {
            $this->error('Thiếu tiêu đề hoặc loại tác phẩm', 400);
            return;
        }

        $id = $this->tacPhamModel->create($data);

        if ($id) {
            if (!empty($data['the_loai_ids']) && is_array($data['the_loai_ids'])) {
                $this->tacPhamModel->ganTheLoai($id, $data['the_loai_ids']);
            }

            $this->activityLog->log($_SESSION['user_id'], 'create_tacpham', 'tac_pham', $id);
            $this->success('Tạo tác phẩm thành công', ['id' => $id]);
        } else {
            $this->error('Không thể tạo tác phẩm', 500);
        }
    }

    /**
     * GET /tacpham/{id}/similar
     */
    public function similar()
    {
        $id = $this->getIdFromUrl();

        if (!$id) {
            $this->error('ID tác phẩm không hợp lệ', 400);
            return;
        }

        $data = $this->tacPhamModel->goiYTuongTu($id);
        $this->success('Tác phẩm tương tự', $data);
    }

    /**
     * GET /tacpham/{id}/trend
     */
    public function trend()
    {
        $id = $this->getIdFromUrl();

        if (!$id) {
            $this->error('ID tác phẩm không hợp lệ', 400);
            return;
        }

        $data = $this->tacPhamModel->xuHuongDanhGia($id);
        $this->success('Xu hướng đánh giá', $data);
    }

    /**
     * PUT /tacpham/{id}
     */
    public function update()
    {
        \App\Middleware\AuthMiddleware::adminOnly();

        $id = $this->getIdFromUrl();
        $data = $this->input();

        if (!$id) {
            $this->error('ID tác phẩm không hợp lệ', 400);
            return;
        }

        if (empty($data['tieu_de']) || empty($data['loai'])) {
            $this->error('Thiếu tiêu đề hoặc loại tác phẩm', 400);
            return;
        }

        if ($this->tacPhamModel->update($id, $data)) {

            if (isset($data['the_loai_ids']) && is_array($data['the_loai_ids'])) {
                $this->tacPhamModel->capNhatTheLoai($id, $data['the_loai_ids']);
            }

            $this->activityLog->log($_SESSION['user_id'], 'update_tacpham', 'tac_pham', $id);
            $this->success('Cập nhật tác phẩm thành công');

        } else {
            $this->error('Không thể cập nhật tác phẩm', 500);
        }
    }

    /**
     * DELETE /tacpham/{id}
     */
    public function destroy()
    {
        \App\Middleware\AuthMiddleware::adminOnly();

        $id = $this->getIdFromUrl();

        if (!$id) {
            $this->error('ID tác phẩm không hợp lệ', 400);
            return;
        }

        if ($this->tacPhamModel->delete($id)) {

            $this->activityLog->log($_SESSION['user_id'], 'delete_tacpham', 'tac_pham', $id);
            $this->success('Đã xóa tác phẩm');

        } else {
            $this->error('Không thể xóa tác phẩm', 500);
        }
    }

    /**
     * Lấy ID từ URL.
     * Hỗ trợ:
     * /tacpham/1
     * /tacpham/1/similar
     * /tacpham/1/trend
     */
    private function getIdFromUrl()
    {
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

        $parts = array_values(array_filter(explode('/', trim($path, '/'))));

        foreach ($parts as $part) {
            if (ctype_digit($part)) {
                return (int)$part;
            }
        }

        return null;
    }
}