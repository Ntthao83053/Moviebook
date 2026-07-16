<?php

namespace App\Models;

use Core\Model;

class ActivityLog extends Model {
    protected $table = 'activity_logs';

    /**
     * Ghi log hoạt động
     */
    public function log($user_id, $action, $table_name = null, $record_id = null) {
        $sql = "INSERT INTO {$this->table} (user_id, action, table_name, record_id) 
                VALUES (?, ?, ?, ?)";
        
        $this->query($sql, [$user_id, $action, $table_name, $record_id]);
    }

    /**
     * Lấy danh sách log gần đây
     */
    public function getRecent($limit = 20) {
        $sql = "SELECT al.*, u.fullname as user_name 
                FROM {$this->table} al 
                LEFT JOIN users u ON al.user_id = u.id 
                ORDER BY al.created_at DESC 
                LIMIT ?";
        
        $stmt = $this->query($sql, [$limit]);
        return $stmt ? $stmt->fetchAll(\PDO::FETCH_ASSOC) : [];
    }

    /**
     * Lấy log theo user
     */
    public function getByUser($user_id, $limit = 10) {
        $sql = "SELECT * FROM {$this->table} 
                WHERE user_id = ? 
                ORDER BY created_at DESC LIMIT ?";
        
        $stmt = $this->query($sql, [$user_id, $limit]);
        return $stmt ? $stmt->fetchAll(\PDO::FETCH_ASSOC) : [];
    }
}