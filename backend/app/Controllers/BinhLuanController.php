<?php

namespace App\Controllers;

use Core\Controller;
use App\Models\BinhLuan;
use App\Models\ActivityLog;

class BinhLuanController extends Controller
{

    private $binhLuanModel;
    private $activityLog;

    public function __construct()
    {
        $this->binhLuanModel = new BinhLuan();
        $this->activityLog = new ActivityLog();
    }

    /**
     * POST /binhluan
     * Body: { tac_pham_id, noi_dung, parent_id (optional - null nếu là bình luận gốc) }
     */
    public function store()
    {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->input();
        $tacPhamId = $data['tac_pham_id'] ?? null;
        $noiDung = trim($data['noi_dung'] ?? '');
        $parentId = !empty($data['parent_id']) ? (int) $data['parent_id'] : null;

        if (!$tacPhamId || $noiDung === '') {
            $this->error('Thiếu tac_pham_id hoặc nội dung bình luận', 400);
            return;
        }

        // Nếu là phản hồi, kiểm tra bình luận cha có tồn tại và thuộc đúng tác phẩm
        if ($parentId !== null) {
            $parent = $this->binhLuanModel->find($parentId);
            if (!$parent || (int) $parent['tac_pham_id'] !== (int) $tacPhamId) {
                $this->error('Bình luận cha không hợp lệ', 400);
                return;
            }
        }
        // Nếu là bình luận gốc thì chỉ được bình luận 1 lần
        if ($parentId === null && $this->binhLuanModel->hasRootComment($tacPhamId, $_SESSION['user_id'])) {
            $this->error('Bạn chỉ được bình luận một lần cho tác phẩm này', 400);
            return;
        }

        $userId = $_SESSION['user_id'];
        $id = $this->binhLuanModel->create($tacPhamId, $userId, $noiDung, $parentId);

        if ($id) {
            $this->activityLog->log($userId, 'binh_luan', 'binh_luan', $id);
            $this->success('Bình luận đã được đăng', ['id' => $id]);
        } else {
            $this->error('Không thể đăng bình luận', 500);
        }
    }

    /**
     * GET /binhluan/{tacPhamId}
     * Trả về toàn bộ bình luận của 1 tác phẩm dưới dạng cây lồng nhau.
     */



    public function index()
    {
        $tacPhamId = (int) ($_GET['id'] ?? 0);

        if (!$tacPhamId) {
            $this->error('ID tác phẩm không hợp lệ', 400);
            return;
        }

        $tree = $this->binhLuanModel->getTree($tacPhamId);

        $this->success('Danh sách bình luận', $tree);
    }

    /**
     * PUT /binhluan/{id} - Body: { noi_dung }
     * Chỉ chủ bình luận hoặc admin mới được sửa.
     */
    public function update()
    {
        \App\Middleware\AuthMiddleware::check();

        $id = $this->getId();   // <-- sửa dòng này
        $comment = $this->binhLuanModel->find($id);

        if (!$comment) {
            $this->error('Không tìm thấy bình luận', 404);
            return;
        }

        $isOwner = (int) $comment['nguoi_dung_id'] === (int) $_SESSION['user_id'];
        $isAdmin = ($_SESSION['role'] ?? '') === 'admin';

        if (!$isOwner && !$isAdmin) {
            $this->error('Bạn không có quyền sửa bình luận này', 403);
            return;
        }

        $data = $this->input();
        $noiDung = trim($data['noi_dung'] ?? '');

        if ($noiDung === '') {
            $this->error('Nội dung bình luận không được để trống', 400);
            return;
        }

        if ($this->binhLuanModel->update($id, $noiDung)) {
            $this->activityLog->log($_SESSION['user_id'], 'update_binhluan', 'binh_luan', $id);
            $this->success('Cập nhật bình luận thành công');
        } else {
            $this->error('Không thể cập nhật bình luận', 500);
        }
    }
    /**
     * DELETE /binhluan/{id}
     * Chỉ chủ bình luận hoặc admin mới được xóa. Xóa gốc sẽ xóa luôn các phản hồi con (CASCADE).
     */
    public function destroy()
    {
        \App\Middleware\AuthMiddleware::check();

        $id = $this->getId();   // <-- sửa dòng này
        $comment = $this->binhLuanModel->find($id);

        if (!$comment) {
            $this->error('Không tìm thấy bình luận', 404);
            return;
        }

        $isOwner = (int) $comment['nguoi_dung_id'] === (int) $_SESSION['user_id'];
        $isAdmin = ($_SESSION['role'] ?? '') === 'admin';

        if (!$isOwner && !$isAdmin) {
            $this->error('Bạn không có quyền xóa bình luận này', 403);
            return;
        }

        if ($this->binhLuanModel->delete($id)) {
            $this->activityLog->log($_SESSION['user_id'], 'delete_binhluan', 'binh_luan', $id);
            $this->success('Đã xóa bình luận');
        } else {
            $this->error('Không thể xóa bình luận', 500);
        }
    }

    private function getId()
    {
        return (int) ($_GET['id'] ?? 0);
    }
}
