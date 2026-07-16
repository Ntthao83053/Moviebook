<?php

namespace App\Controllers;

use Core\Controller;
use App\Models\TheLoai;

class TheLoaiController extends Controller {

    private $theLoaiModel;

    public function __construct() {
        $this->theLoaiModel = new TheLoai();
    }

    /**
     * GET /theloai - danh sách thể loại (dùng cho dropdown lọc)
     */
    public function index() {
        $data = $this->theLoaiModel->all();
        $this->success('Danh sách thể loại', $data);
    }

    /**
     * POST /theloai (admin) - Body: { ten, mo_ta }
     */
    public function store() {
        \App\Middleware\AuthMiddleware::adminOnly();

        $data = $this->input();
        $ten = trim($data['ten'] ?? '');

        if ($ten === '') {
            $this->error('Tên thể loại không được để trống', 400);
            return;
        }

        $id = $this->theLoaiModel->create($ten, $data['mo_ta'] ?? null);
        if ($id) {
            $this->success('Tạo thể loại thành công', ['id' => $id]);
        } else {
            $this->error('Không thể tạo thể loại (có thể tên đã tồn tại)', 500);
        }
    }

    /**
     * PUT /theloai/{id} (admin) - Body: { ten, mo_ta }
     */
    public function update() {
        \App\Middleware\AuthMiddleware::adminOnly();

        $id = $this->getIdFromUrl();
        $data = $this->input();
        $ten = trim($data['ten'] ?? '');

        if ($ten === '') {
            $this->error('Tên thể loại không được để trống', 400);
            return;
        }

        if ($this->theLoaiModel->update($id, $ten, $data['mo_ta'] ?? null)) {
            $this->success('Cập nhật thể loại thành công');
        } else {
            $this->error('Không thể cập nhật thể loại', 500);
        }
    }

    /**
     * DELETE /theloai/{id} (admin)
     */
    public function destroy() {
        \App\Middleware\AuthMiddleware::adminOnly();

        $id = $this->getIdFromUrl();

        if ($this->theLoaiModel->delete($id)) {
            $this->success('Đã xóa thể loại');
        } else {
            $this->error('Không thể xóa thể loại', 500);
        }
    }

    private function getIdFromUrl() {
        $url = $_GET['url'] ?? '';
        $parts = explode('/', trim($url, '/'));
        return end($parts);
    }

    /**
     * GET /theloai/thongke
     * Điểm trung bình theo thể loại - dùng AVG/COUNT + GROUP BY ở tầng SQL.
     */
    public function thongKe() {
        $data = $this->theLoaiModel->thongKeDiemTrungBinh();
        $this->success('Thống kê điểm trung bình theo thể loại', $data);
    }
}
