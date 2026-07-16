<?php

namespace Core;

class Router
{
    private array $routes = [];

    public function get($uri, $callback)
    {
        $this->routes['GET'][$uri] = $callback;
    }

    public function post($uri, $callback)
    {
        $this->routes['POST'][$uri] = $callback;
    }

    public function put($uri, $callback)
    {
        $this->routes['PUT'][$uri] = $callback;
    }

    public function delete($uri, $callback)
    {
        $this->routes['DELETE'][$uri] = $callback;
    }

    public function run()
    {
        $method = $_SERVER['REQUEST_METHOD'];

        if ($method === 'POST' && isset($_POST['_method'])) {
            $method = strtoupper($_POST['_method']);
        }

        $url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $url = '/' . trim($url, '/');

        foreach ($this->routes[$method] ?? [] as $route => $callback) {

            $params = [];

            if ($this->matchRoute($route, $url, $params)) {

                $_GET = array_merge($_GET, $params);

                call_user_func($callback);
                return;
            }
        }

        http_response_code(404);

        echo json_encode([
            'status' => 'error',
            'message' => 'Route not found'
        ]);
    }

    private function matchRoute($route, $url, &$params = [])
    {
        preg_match_all('/\{(\w+)\}/', $route, $keys);

        $pattern = preg_replace('/\{(\w+)\}/', '([^/]+)', $route);
        $pattern = '#^' . $pattern . '$#';

        if (!preg_match($pattern, $url, $matches)) {
            return false;
        }

        array_shift($matches);

        foreach ($keys[1] as $index => $key) {
            $params[$key] = $matches[$index];
        }

        return true;
    }
}