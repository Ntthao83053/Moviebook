<?php

namespace App\Controllers;

use Core\Controller;
use Core\Mailer;
use App\Models\User;
use App\Models\ActivityLog;
use App\Models\PasswordReset;

class AuthController extends Controller {
    
    private $userModel;
    private $activityLog;
    private $passwordResetModel;

    public function __construct() {
        $this->userModel = new User();
        $this->activityLog = new ActivityLog();
        $this->passwordResetModel = new PasswordReset();
    }

    public function register() {
        $data = $this->input();

        $fullname = trim($data['fullname'] ?? '');
        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        // ==================== VALIDATION ====================
        $errors = [];

        if (mb_strlen($fullname) < 2) {
            $errors['fullname'] = 'Tên phải có ít nhất 2 ký tự';
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Email không hợp lệ';
        }

        if (mb_strlen($password) < 8) {
            $errors['password'] = 'Mật khẩu phải có ít nhất 8 ký tự';
        }

        // Kiểm tra email tồn tại
        if ($this->userModel->findByEmail($email)) {
            $errors['email'] = 'Email đã được sử dụng';
        }

        if (!empty($errors)) {
            $this->error($errors, 400);
            return;
        }

        // ==================== HASH PASSWORD ====================
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        
        $userId = $this->userModel->create([
            'fullname' => $fullname,
            'email' => $email,
            'password' => $hashedPassword,
            'role' => 'user'
        ]);

        if ($userId) {
            $this->activityLog->log($userId, 'register', 'users', $userId);
            $this->success('Đăng ký thành công', ['user_id' => $userId]);
        } else {
            $this->error('Đăng ký thất bại', 500);
        }
    }

    public function login() {
        $data = $this->input();
        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        $user = $this->userModel->findByEmail($email);

        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['role'] = $user['role'];

            unset($user['password']); // Không trả password về client

            $this->activityLog->log($user['id'], 'login', 'users', $user['id']);

            $this->success('Đăng nhập thành công', [
                'user' => $user
            ]);
        } else {
            $this->error('Email hoặc mật khẩu không đúng', 401);
        }
    }

    public function logout() {
        if (isset($_SESSION['user_id'])) {
            $this->activityLog->log($_SESSION['user_id'], 'logout', 'users', $_SESSION['user_id']);
        }
        session_destroy();
        $this->success('Đăng xuất thành công');
    }

    /**
     * POST /forgot-password
     * Body: { email }
     *
     * - Nếu email thuộc tài khoản 'user': gửi OTP qua email thật (SMTP/PHPMailer).
     * - Nếu email thuộc tài khoản 'admin': trả OTP thẳng trong response (chế độ demo,
     *   không cần cấu hình SMTP) để hiển thị ngay trên giao diện.
     * - Nếu email không tồn tại: vẫn trả về thông báo thành công chung chung
     *   (không tiết lộ email có tồn tại hay không, tránh dò quét tài khoản).
     */
    public function forgotPassword() {
        $data = $this->input();
        $email = trim($data['email'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error(['email' => 'Email không hợp lệ'], 400);
            return;
        }

        $user = $this->userModel->findByEmail($email);

        // Email không tồn tại -> vẫn trả thông báo chung, không lộ thông tin
        if (!$user) {
            $this->success('Nếu email tồn tại trong hệ thống, mã OTP đã được gửi.');
            return;
        }

        // Sinh OTP 6 số
        $otp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        $this->passwordResetModel->invalidateOld($email);
        $this->passwordResetModel->create($user['id'], $email, $otp, 10);

        $this->activityLog->log($user['id'], 'forgot_password_request', 'users', $user['id']);

        if ($user['role'] === 'admin') {
            // Chế độ demo cho admin: hiển thị OTP thẳng trên UI, không cần SMTP
            $this->success('Mã OTP dành cho quản trị viên (chế độ demo, hiển thị trực tiếp)', [
                'demo_mode' => true,
                'otp' => $otp,
                'expires_in_minutes' => 10,
            ]);
            return;
        }

        // Tài khoản user thường -> gửi email thật qua SMTP
        $sent = Mailer::send(
            $email,
            $user['fullname'],
            'Mã OTP đặt lại mật khẩu - MovieBook',
            $this->buildOtpEmailHtml($user['fullname'], $otp)
        );

        if (!$sent) {
            $this->error('Không thể gửi email OTP lúc này. Vui lòng kiểm tra cấu hình SMTP hoặc thử lại sau.', 500);
            return;
        }

        $this->success('Mã OTP đã được gửi tới email của bạn. Vui lòng kiểm tra hộp thư (kể cả mục Spam).');
    }

    /**
     * POST /reset-password
     * Body: { email, otp, password, confirmPassword }
     */
    public function resetPassword() {
        $data = $this->input();

        $email = trim($data['email'] ?? '');
        $otp = trim($data['otp'] ?? '');
        $password = $data['password'] ?? '';
        $confirmPassword = $data['confirmPassword'] ?? '';

        $errors = [];

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Email không hợp lệ';
        }
        if (mb_strlen($otp) !== 6) {
            $errors['otp'] = 'Mã OTP phải gồm 6 chữ số';
        }
        if (mb_strlen($password) < 8) {
            $errors['password'] = 'Mật khẩu mới phải có ít nhất 8 ký tự';
        }
        if ($password !== $confirmPassword) {
            $errors['confirmPassword'] = 'Mật khẩu xác nhận không khớp';
        }

        if (!empty($errors)) {
            $this->error($errors, 400);
            return;
        }

        $record = $this->passwordResetModel->findValid($email, $otp);

        if (!$record) {
            $this->error('Mã OTP không đúng hoặc đã hết hạn. Vui lòng yêu cầu mã mới.', 400);
            return;
        }

        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $this->userModel->updatePasswordByEmail($email, $hashed);
        $this->passwordResetModel->markUsed($record['id']);

        $this->activityLog->log($record['user_id'], 'reset_password', 'users', $record['user_id']);

        $this->success('Đặt lại mật khẩu thành công. Vui lòng đăng nhập với mật khẩu mới.');
    }

    private function buildOtpEmailHtml($fullname, $otp) {
        $safeName = htmlspecialchars($fullname, ENT_QUOTES, 'UTF-8');
        return "
            <div style='font-family: Arial, sans-serif; max-width: 480px; margin: auto;'>
                <h2 style='color:#e50914;'>MovieBook</h2>
                <p>Xin chào <strong>{$safeName}</strong>,</p>
                <p>Bạn vừa yêu cầu đặt lại mật khẩu. Mã OTP của bạn là:</p>
                <p style='font-size:28px; font-weight:bold; letter-spacing:4px; color:#e50914;'>{$otp}</p>
                <p>Mã có hiệu lực trong <strong>10 phút</strong>. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
            </div>
        ";
    }
} 