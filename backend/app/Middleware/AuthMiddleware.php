<?php

namespace App\Middleware;

class AuthMiddleware {
    
    public static function check() {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode([
                'status' => 'error',
                'message' => 'Vui lòng đăng nhập để tiếp tục'
            ]);
            exit;
        }
    }

    public static function adminOnly() {
        self::check();
        
        if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode([
                'status' => 'error',
                'message' => 'Bạn không có quyền truy cập'
            ]);
            exit;
        }
    }
}