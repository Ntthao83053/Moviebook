<?php

// Không hiển thị lỗi PHP ra response (sẽ làm hỏng JSON) - chỉ ghi log ra file
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/storage/php-error.log');
error_reporting(E_ALL);

// Bắt mọi PHP Warning/Notice: ghi log thay vì in ra output (tránh phá vỡ JSON)
set_error_handler(function ($severity, $message, $file, $line) {
    error_log("[PHP $severity] $message in $file:$line");
    return true; // ngăn PHP tự in warning ra output
});

// Bắt mọi Exception chưa được catch: luôn trả về JSON lỗi hợp lệ thay vì trang trắng/HTML lỗi
set_exception_handler(function ($e) {
    error_log('[Uncaught Exception] ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=UTF-8');
    }
    echo json_encode([
        'status' => 'error',
        'message' => 'Lỗi máy chủ nội bộ'
    ]);
    exit;
});

use Core\Router;

// CORS - tự động cho phép MỌI port trên localhost/127.0.0.1 (chỉ dùng khi dev local)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

session_start();

require_once __DIR__ . '/vendor/autoload.php';

// Nạp biến môi trường từ file .env vào $_ENV
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

$router = new Router();
require_once __DIR__ . '/routes/api.php';

$router->run();