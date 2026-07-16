<?php

namespace App\Controllers;

use Core\Controller;
use App\Models\Favorite;
use App\Models\ActivityLog;

class FavoriteController extends Controller
{
    private $favoriteModel;
    private $activityLog;

    public function __construct()
    {
        $this->favoriteModel = new Favorite();
        $this->activityLog = new ActivityLog();
    }

    /**
     * GET /favorites
     * Danh sách yêu thích của người dùng hiện tại
     */
    public function index()
    {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->favoriteModel->getByUser($_SESSION['user_id']);

        $this->success('Danh sách yêu thích', $data);
    }

    /**
     * POST /favorites
     * Body:
     * {
     *    tac_pham_id
     * }
     */
    public function store()
    {
        \App\Middleware\AuthMiddleware::check();

        $data = $this->input();

        $tacPhamId = $data['tac_pham_id'] ?? null;

        if (!$tacPhamId) {
            $this->error('Thiếu tac_pham_id', 400);
            return;
        }

        $userId = $_SESSION['user_id'];

        if ($this->favoriteModel->exists($userId, $tacPhamId)) {
            $this->error('Tác phẩm đã nằm trong danh sách yêu thích', 400);
            return;
        }

        if ($this->favoriteModel->create($userId, $tacPhamId)) {

            $this->activityLog->log(
                $userId,
                'favorite',
                'tac_pham',
                $tacPhamId
            );

            $this->success('Đã thêm vào yêu thích');
        } else {

            $this->error('Không thể thêm yêu thích', 500);
        }
    }

    /**
     * DELETE /favorites/{id}
     */
    public function destroy()
    {
        \App\Middleware\AuthMiddleware::check();

        // $tacPhamId = (int)($_GET['id'] ?? 0);
        $tacPhamId = (int) ($_GET['id'] ?? 0);

        $userId = $_SESSION['user_id'];

        if (!$this->favoriteModel->exists($userId, $tacPhamId)) {

            $this->error('Tác phẩm chưa nằm trong yêu thích', 404);

            return;
        }

        if ($this->favoriteModel->remove($userId, $tacPhamId)) {

            $this->activityLog->log(
                $userId,
                'remove_favorite',
                'tac_pham',
                $tacPhamId
            );

            $this->success('Đã xóa khỏi yêu thích');

        } else {

            $this->error('Không thể xóa', 500);

        }
    }

    /**
     * GET /favorites/check/{id}
     */
    // public function check()
    // {
    //     \App\Middleware\AuthMiddleware::check();


    //     $tacPhamId = (int)($_GET['id'] ?? 0);

    //     $exists = $this->favoriteModel->exists(
    //         $_SESSION['user_id'],
    //         $tacPhamId
    //     );

    //     $this->success(
    //         'Kiểm tra yêu thích',
    //         [
    //             'favorite' => $exists ? true : false
    //         ]
    //     );
    // }
    public function check()
    {
        \App\Middleware\AuthMiddleware::check();

        $tacPhamId = (int) ($_GET['id'] ?? 0);

        $exists = $this->favoriteModel->exists(
            $_SESSION['user_id'],
            $tacPhamId
        );

        $this->success(
            "Kiểm tra yêu thích",
            [
                "favorite" => (bool) $exists
            ]
        );
    }

}