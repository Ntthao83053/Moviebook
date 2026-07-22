<?php

// ====================== AUTH ======================
$router->post('/login', function() {
    require_once __DIR__ . '/../app/Controllers/AuthController.php';
    $controller = new App\Controllers\AuthController();
    $controller->login();
});

$router->post('/register', function() {
    require_once __DIR__ . '/../app/Controllers/AuthController.php';
    $controller = new App\Controllers\AuthController();
    $controller->register();
});

$router->post('/logout', function() {
    require_once __DIR__ . '/../app/Controllers/AuthController.php';
    (new App\Controllers\AuthController())->logout();
});

$router->post('/forgot-password', function() {
    require_once __DIR__ . '/../app/Controllers/AuthController.php';
    (new App\Controllers\AuthController())->forgotPassword();
});

$router->post('/reset-password', function() {
    require_once __DIR__ . '/../app/Controllers/AuthController.php';
    (new App\Controllers\AuthController())->resetPassword();
});

// ====================== TAI KHOAN (self-service) ======================
$router->get('/profile', function() {
    require_once __DIR__ . '/../app/Controllers/UserController.php';
    (new App\Controllers\UserController())->profile();
});

$router->put('/profile', function() {
    require_once __DIR__ . '/../app/Controllers/UserController.php';
    (new App\Controllers\UserController())->update();
});

$router->post('/profile/avatar', function() {
    require_once __DIR__ . '/../app/Controllers/UserController.php';
    (new App\Controllers\UserController())->uploadAvatar();
});

$router->put('/profile/password', function() {
    require_once __DIR__ . '/../app/Controllers/UserController.php';
    (new App\Controllers\UserController())->changePassword();
});

$router->delete('/profile', function() {
    require_once __DIR__ . '/../app/Controllers/UserController.php';
    (new App\Controllers\UserController())->deleteSelf();
});

// ====================== TAC PHAM ======================
$router->get('/tacpham', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->index();
});

$router->get('/tacpham/{id}', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->show();
});

$router->post('/tacpham', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->store();
});

$router->put('/tacpham/{id}', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->update();
});

$router->delete('/tacpham/{id}', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->destroy();
});

$router->get('/tacpham/{id}/similar', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->similar();
});

$router->get('/tacpham/{id}/trend', function() {
    require_once __DIR__ . '/../app/Controllers/TacPhamController.php';
    (new App\Controllers\TacPhamController())->trend();
});


// ====================== DANH GIA ======================
$router->post('/danhgia', function() {
    require_once __DIR__ . '/../app/Controllers/DanhGiaController.php';
    (new App\Controllers\DanhGiaController())->store();
});

$router->get('/danhgia/{id}/me', function() {
    require_once __DIR__ . '/../app/Controllers/DanhGiaController.php';
    (new App\Controllers\DanhGiaController())->me();
});

// ====================== BINH LUAN ======================
$router->post('/binhluan', function() {
    require_once __DIR__ . '/../app/Controllers/BinhLuanController.php';
    (new App\Controllers\BinhLuanController())->store();
});

$router->get('/binhluan/{id}', function() {
    require_once __DIR__ . '/../app/Controllers/BinhLuanController.php';
    (new App\Controllers\BinhLuanController())->index();
});

// sửa bình luận
$router->put('/binhluan/{id}', function () {
    require_once __DIR__ . '/../app/Controllers/BinhLuanController.php';
    (new App\Controllers\BinhLuanController())->update();
});

// xóa bình luận
$router->delete('/binhluan/{id}', function () {
    require_once __DIR__ . '/../app/Controllers/BinhLuanController.php';
    (new App\Controllers\BinhLuanController())->destroy();
});

// ====================== THE LOAI & DASHBOARD ======================
$router->get('/theloai', function() {
    require_once __DIR__ . '/../app/Controllers/TheLoaiController.php';
    (new App\Controllers\TheLoaiController())->index();
});

$router->get('/theloai/thongke', function () {
    require_once __DIR__ . '/../app/Controllers/TheLoaiController.php';
    (new App\Controllers\TheLoaiController())->thongKe();
});

$router->get('/dashboard/stats', function() {
    require_once __DIR__ . '/../app/Controllers/DashboardController.php';
    (new App\Controllers\DashboardController())->stats();
});
// ====================== FAVORITES ======================

$router->get('/favorites', function () {
    require_once __DIR__ . '/../app/Controllers/FavoriteController.php';
    (new App\Controllers\FavoriteController())->index();
});

$router->post('/favorites', function () {
    require_once __DIR__ . '/../app/Controllers/FavoriteController.php';
    (new App\Controllers\FavoriteController())->store();
});

$router->delete('/favorites/{id}', function () {
    require_once __DIR__ . '/../app/Controllers/FavoriteController.php';
    (new App\Controllers\FavoriteController())->destroy();
});

$router->get('/favorites/check/{id}', function () {
    require_once __DIR__ . '/../app/Controllers/FavoriteController.php';
    (new App\Controllers\FavoriteController())->check();
});
