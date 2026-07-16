<?php

namespace Core;

class Controller {
    protected function json($data, $status = 200) {
        http_response_code($status);
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }

    protected function success($message, $data = []) {
        $this->json([
            'status' => 'success',
            'message' => $message,
            'data' => $data
        ]);
    }

    protected function error($message, $status = 400) {
        $this->json([
            'status' => 'error',
            'message' => $message
        ], $status);
    }

    protected function input($key = null) {
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        if ($key) {
            return $data[$key] ?? null;
        }
        return $data;
    }
}