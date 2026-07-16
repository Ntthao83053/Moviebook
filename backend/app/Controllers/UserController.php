<?php

namespace App\Controllers;

use Core\Controller;
use App\Models\User;
use App\Models\ActivityLog;

class UserController extends Controller {
    
    private $userModel;
    private $activityLog;

    public function __construct() {
        $this->userModel = new User();
        $this->activityLog = new ActivityLog();
    }

    // Lấy danh sách user (Admin only)
    public function index() {
        \App\Middleware\AuthMiddleware::adminOnly();

        $users = $this->userModel->all();
        $this->success('Danh sách người dùng', $users);
    }

    // Lấy thông tin user hiện tại
    public function profile() {
        \App\Middleware\AuthMiddleware::check();

        $user = $this->userModel->find($_SESSION['user_id']);
        if ($user) {
            unset($user['password']);
            $this->success('Thông tin hồ sơ', $user);
        } else {
            $this->error('Không tìm thấy người dùng', 404);
        }
    }

    // Cập nhật thông tin cơ bản (họ tên)
    // PUT /profile   Body: { fullname }
    public function update() {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->input();
        $userId = $_SESSION['user_id'];
        $fullname = trim($data['fullname'] ?? '');

        if (mb_strlen($fullname) < 2) {
            $this->error(['fullname' => 'Tên phải có ít nhất 2 ký tự'], 400);
            return;
        }

        if ($this->userModel->updateBasicInfo($userId, $fullname)) {
            $this->activityLog->log($userId, 'update_profile', 'users', $userId);

            $user = $this->userModel->find($userId);
            unset($user['password']);
            $this->success('Cập nhật hồ sơ thành công', ['user' => $user]);
        } else {
            $this->error('Không thể cập nhật hồ sơ', 500);
        }
    }

    // Đổi ảnh đại diện (multipart/form-data, field name: avatar)
    // POST /profile/avatar
    public function uploadAvatar() {
        \App\Middleware\AuthMiddleware::check();

        $userId = $_SESSION['user_id'];

        if (empty($_FILES['avatar']) || $_FILES['avatar']['error'] !== UPLOAD_ERR_OK) {
            $this->error('Vui lòng chọn một file ảnh hợp lệ', 400);
            return;
        }

        $file = $_FILES['avatar'];

        // Giới hạn 2MB
        $maxSize = 2 * 1024 * 1024;
        if ($file['size'] > $maxSize) {
            $this->error('Ảnh đại diện tối đa 2MB', 400);
            return;
        }

        // Kiểm tra đúng là file ảnh (đọc thực tế mimetype, không tin tên file)
        $allowed = [
            'image/jpeg' => 'jpg',
            'image/png'  => 'png',
            'image/webp' => 'webp',
            'image/gif'  => 'gif',
        ];

        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!isset($allowed[$mime])) {
            $this->error('Chỉ chấp nhận ảnh định dạng JPG, PNG, WEBP hoặc GIF', 400);
            return;
        }

        $ext = $allowed[$mime];
        $filename = 'user_' . $userId . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;

        $uploadDir = __DIR__ . '/../../uploads/avatars/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0775, true);
        }

        if (!move_uploaded_file($file['tmp_name'], $uploadDir . $filename)) {
            $this->error('Không thể lưu file ảnh lên máy chủ', 500);
            return;
        }

        // Xóa avatar cũ trên đĩa nếu không phải avatar mặc định
        $current = $this->userModel->find($userId);
        if ($current && $current['avatar'] && $current['avatar'] !== 'default-avatar.png') {
            $oldPath = $uploadDir . basename($current['avatar']);
            if (is_file($oldPath)) {
                @unlink($oldPath);
            }
        }

        $relativePath = 'uploads/avatars/' . $filename;

        if ($this->userModel->updateAvatar($userId, $relativePath)) {
            $this->activityLog->log($userId, 'update_avatar', 'users', $userId);
            $this->success('Cập nhật ảnh đại diện thành công', ['avatar' => $relativePath]);
        } else {
            $this->error('Không thể cập nhật ảnh đại diện', 500);
        }
    }

    // Đổi mật khẩu (yêu cầu đã đăng nhập + nhập đúng mật khẩu hiện tại)
    // PUT /profile/password   Body: { currentPassword, newPassword, confirmPassword }
    public function changePassword() {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->input();
        $userId = $_SESSION['user_id'];

        $currentPassword = $data['currentPassword'] ?? '';
        $newPassword = $data['newPassword'] ?? '';
        $confirmPassword = $data['confirmPassword'] ?? '';

        $user = $this->userModel->find($userId);
        if (!$user) {
            $this->error('Không tìm thấy người dùng', 404);
            return;
        }

        if (!password_verify($currentPassword, $user['password'])) {
            $this->error(['currentPassword' => 'Mật khẩu hiện tại không đúng'], 400);
            return;
        }

        $errors = [];
        if (mb_strlen($newPassword) < 8) {
            $errors['newPassword'] = 'Mật khẩu mới phải có ít nhất 8 ký tự';
        }
        if ($newPassword !== $confirmPassword) {
            $errors['confirmPassword'] = 'Mật khẩu xác nhận không khớp';
        }
        if ($newPassword === $currentPassword) {
            $errors['newPassword'] = 'Mật khẩu mới phải khác mật khẩu hiện tại';
        }
        if (!empty($errors)) {
            $this->error($errors, 400);
            return;
        }

        $hashed = password_hash($newPassword, PASSWORD_BCRYPT);

        if ($this->userModel->updatePassword($userId, $hashed)) {
            $this->activityLog->log($userId, 'change_password', 'users', $userId);
            $this->success('Đổi mật khẩu thành công');
        } else {
            $this->error('Không thể đổi mật khẩu', 500);
        }
    }

    // Tự xóa tài khoản của chính mình (yêu cầu xác nhận mật khẩu)
    // DELETE /profile   Body: { password }
    public function deleteSelf() {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->input();
        $userId = $_SESSION['user_id'];
        $password = $data['password'] ?? '';

        $user = $this->userModel->find($userId);
        if (!$user) {
            $this->error('Không tìm thấy người dùng', 404);
            return;
        }

        if (!password_verify($password, $user['password'])) {
            $this->error(['password' => 'Mật khẩu không đúng, không thể xóa tài khoản'], 400);
            return;
        }

        // Xóa avatar trên đĩa nếu không phải mặc định
        if ($user['avatar'] && $user['avatar'] !== 'default-avatar.png') {
            $oldPath = __DIR__ . '/../../uploads/avatars/' . basename($user['avatar']);
            if (is_file($oldPath)) {
                @unlink($oldPath);
            }
        }

        $this->activityLog->log($userId, 'delete_own_account', 'users', $userId);

        if ($this->userModel->delete($userId)) {
            session_destroy();
            $this->success('Tài khoản đã được xóa vĩnh viễn');
        } else {
            $this->error('Không thể xóa tài khoản', 500);
        }
    }

    // Admin: Xóa user
    public function delete() {
        \App\Middleware\AuthMiddleware::adminOnly();

        $url = $_GET['url'] ?? '';
        $parts = explode('/', trim($url, '/'));
        $id = end($parts);

        if ($this->userModel->delete($id)) {
            $this->activityLog->log($_SESSION['user_id'], 'delete_user', 'users', $id);
            $this->success('Xóa người dùng thành công');
        } else {
            $this->error('Không thể xóa người dùng', 500);
        }
    }
}