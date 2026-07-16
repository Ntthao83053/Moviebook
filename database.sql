DROP DATABASE IF EXISTS moviebook_db;

CREATE DATABASE moviebook_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE moviebook_db;

-- ===========================================================
-- NGUOI DUNG (users) - giữ nguyên bảng users hiện có làm NguoiDung
-- ===========================================================

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin','user') DEFAULT 'user',
    avatar VARCHAR(255) DEFAULT 'default-avatar.png',
    status ENUM('active','blocked') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- ===========================================================
-- THE LOAI (genre) - danh mục thể loại dùng chung cho phim & sách
-- ===========================================================

CREATE TABLE the_loai (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ten VARCHAR(100) NOT NULL UNIQUE,
    mo_ta VARCHAR(255) DEFAULT NULL
);

-- ===========================================================
-- TAC PHAM (unified: phim hoặc sach)
-- ===========================================================

CREATE TABLE tac_pham (
    id INT AUTO_INCREMENT PRIMARY KEY,

    loai ENUM('phim','sach') NOT NULL,

    tieu_de VARCHAR(255) NOT NULL,

    nguoi_sang_tao VARCHAR(255) DEFAULT NULL,

    nam_phat_hanh YEAR DEFAULT NULL,

    quoc_gia VARCHAR(100) DEFAULT NULL,

    ngon_ngu VARCHAR(100) DEFAULT NULL,

    thoi_luong INT DEFAULT NULL,

    so_trang INT DEFAULT NULL,

    nha_xuat_ban VARCHAR(255) DEFAULT NULL,

    mo_ta TEXT,

    anh_bia VARCHAR(255) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);
-- ===========================================================
-- TAC PHAM <-> THE LOAI (n-n): 1 tác phẩm có thể thuộc nhiều thể loại
-- ===========================================================

CREATE TABLE tac_pham_the_loai (
    tac_pham_id INT NOT NULL,
    the_loai_id INT NOT NULL,

    PRIMARY KEY (tac_pham_id, the_loai_id),

    FOREIGN KEY (tac_pham_id) REFERENCES tac_pham(id) ON DELETE CASCADE,
    FOREIGN KEY (the_loai_id) REFERENCES the_loai(id) ON DELETE CASCADE
);

-- ===========================================================
-- DANH GIA (rating) - mỗi người dùng chỉ có 1 đánh giá / 1 tác phẩm
-- (UNIQUE constraint -> chống trùng lặp; ứng dụng dùng UPSERT để cho phép sửa điểm)
-- ===========================================================

CREATE TABLE danh_gia (
    id INT AUTO_INCREMENT PRIMARY KEY,

    nguoi_dung_id INT NOT NULL,
    tac_pham_id INT NOT NULL,

    diem TINYINT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT chk_diem CHECK (diem BETWEEN 1 AND 10),

    UNIQUE KEY uq_danhgia_user_tacpham (nguoi_dung_id, tac_pham_id),

    FOREIGN KEY (nguoi_dung_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tac_pham_id) REFERENCES tac_pham(id) ON DELETE CASCADE
);

-- ===========================================================
-- BINH LUAN (comment) - hỗ trợ phản hồi lồng nhau qua parent_id
-- ===========================================================

CREATE TABLE binh_luan (
    id INT AUTO_INCREMENT PRIMARY KEY,

    tac_pham_id INT NOT NULL,
    nguoi_dung_id INT NOT NULL,

    -- NULL = bình luận gốc; có giá trị = phản hồi cho bình luận cha
    parent_id INT DEFAULT NULL,

    noi_dung TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tac_pham_id) REFERENCES tac_pham(id) ON DELETE CASCADE,
    FOREIGN KEY (nguoi_dung_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES binh_luan(id) ON DELETE CASCADE
);

-- ===========================================================
-- FAVORITES - đã chuyển sang tham chiếu tac_pham_id thống nhất
-- ===========================================================

CREATE TABLE favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,
    tac_pham_id INT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_favorite_user_tacpham (user_id, tac_pham_id),

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tac_pham_id) REFERENCES tac_pham(id) ON DELETE CASCADE
);

-- ===========================================================
-- PASSWORD RESETS
-- ===========================================================

CREATE TABLE password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    email VARCHAR(255) NOT NULL,
    otp VARCHAR(6) NOT NULL,
    expires_at DATETIME NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ===========================================================
-- ACTIVITY LOGS
-- ===========================================================

CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT NULL,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ===========================================================
-- INDEX
-- ===========================================================

CREATE INDEX idx_user_email ON users(email);

CREATE INDEX idx_tacpham_tieude ON tac_pham(tieu_de);
CREATE INDEX idx_tacpham_nguoisangtao ON tac_pham(nguoi_sang_tao);
CREATE INDEX idx_tacpham_loai ON tac_pham(loai);

CREATE INDEX idx_tptl_theloai ON tac_pham_the_loai(the_loai_id);

CREATE INDEX idx_danhgia_tacpham ON danh_gia(tac_pham_id);
CREATE INDEX idx_danhgia_nguoidung ON danh_gia(nguoi_dung_id);

CREATE INDEX idx_binhluan_tacpham ON binh_luan(tac_pham_id);
CREATE INDEX idx_binhluan_parent ON binh_luan(parent_id);

CREATE INDEX idx_favorite_user ON favorites(user_id);

-- ===========================================================
-- SAMPLE USERS (Password: password)
-- ===========================================================

INSERT INTO users (fullname, email, password, role) VALUES
('Administrator', 'admin@moviebook.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Nguyễn Văn A', 'user1@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('Trần Thị B', 'user2@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');


INSERT INTO users (fullname, email, password, role)
VALUES (
    'Nguyễn Thị Thảo',
    'thao83053@gmail.com',
    '$2y$10$yrMX8sVJqijf1uSz.d0INuCqmRxB1bzAPG8xUnVPquh...',
    'user'
);
DELETE FROM users
WHERE id = 4;
INSERT INTO users
(
    id,
    fullname,
    email,
    password,
    role,
    avatar,
    status,
    created_at,
    updated_at
)
VALUES
(
    4,
    'Lê Văn C',
    'user3@gmail.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'user',
    'default-avatar.png',
    'active',
    NOW(),
    NOW()
);

-- ===========================================================
-- SAMPLE THE LOAI
-- ===========================================================

INSERT INTO the_loai (ten, mo_ta) VALUES
('Sci-Fi', 'Khoa học viễn tưởng'),
('History', 'Lịch sử'),
('Adventure', 'Phiêu lưu'),
('Programming', 'Lập trình'),
('Self Help', 'Phát triển bản thân'),
('Fantasy', 'Giả tưởng');

-- ===========================================================
-- SAMPLE TAC PHAM (migrate từ movies/books cũ)
-- ===========================================================

INSERT INTO tac_pham (id, loai, tieu_de, nguoi_sang_tao, nam_phat_hanh, mo_ta, anh_bia, quoc_gia, ngon_ngu, thoi_luong, so_trang, nha_xuat_ban) VALUES
(1, 'phim', 'Interstellar', 'Christopher Nolan', 2014, 'Hành trình khám phá vũ trụ để cứu nhân loại.', 'https://picsum.photos/id/1018/300/400', 'Mỹ', 'Tiếng Anh', 169, NULL, NULL),
(2, 'phim', 'Inception', 'Christopher Nolan', 2010, 'Đột nhập vào giấc mơ để đánh cắp ý tưởng.', 'https://picsum.photos/id/1025/300/400', 'Mỹ', 'Tiếng Anh', 148, NULL, NULL),
(3, 'phim', 'The Dark Knight', 'Christopher Nolan', 2008, 'Batman đối đầu Joker.', 'https://picsum.photos/id/1035/300/400', 'Mỹ', 'Tiếng Anh', 152, NULL, NULL),
(4, 'phim', 'Avengers: Endgame', 'Anthony Russo', 2019, 'Trận chiến cuối cùng chống Thanos.', 'https://picsum.photos/id/1040/300/400', 'Mỹ', 'Tiếng Anh', 181, NULL, NULL),
(5, 'phim', 'Parasite', 'Bong Joon-ho', 2019, 'Bộ phim đoạt Oscar về khoảng cách giàu nghèo.', 'https://picsum.photos/id/1041/300/400', 'Hàn Quốc', 'Tiếng Hàn', 132, NULL, NULL),
(6, 'phim', 'The Shawshank Redemption', 'Frank Darabont', 1994, 'Hy vọng trong nhà tù Shawshank.', 'https://picsum.photos/id/1042/300/400', 'Mỹ', 'Tiếng Anh', 142, NULL, NULL),
(7, 'phim', 'Dune', 'Denis Villeneuve', 2021, 'Cuộc chiến trên hành tinh Arrakis.', 'https://picsum.photos/id/1043/300/400', 'Mỹ', 'Tiếng Anh', 155, NULL, NULL),
(8, 'phim', 'Oppenheimer', 'Christopher Nolan', 2023, 'Cuộc đời cha đẻ bom nguyên tử.', 'https://picsum.photos/id/1044/300/400', 'Mỹ', 'Tiếng Anh', 180, NULL, NULL),
(9, 'phim', 'Everything Everywhere All at Once', 'Daniel Kwan', 2022, 'Đa vũ trụ đầy hỗn loạn.', 'https://picsum.photos/id/1045/300/400', 'Mỹ', 'Tiếng Anh', 139, NULL, NULL),
(10, 'phim', 'Top Gun: Maverick', 'Joseph Kosinski', 2022, 'Phi công huyền thoại trở lại.', 'https://picsum.photos/id/1046/300/400', 'Anh', 'Tiếng Anh', 120, NULL, 'Canongate Books'),
(11, 'sach', 'The Midnight Library', 'Matt Haig', 2020, 'Một thư viện chứa những cuộc đời khác nhau.', 'https://picsum.photos/id/1050/300/400', 'Mỹ', 'Tiếng Anh', NULL, 331, 'Putnam'),
(12, 'sach', 'Project Hail Mary', 'Andy Weir', 2021, 'Sứ mệnh cứu Trái Đất ngoài không gian.', 'https://picsum.photos/id/1051/300/400', 'Mỹ', 'Tiếng Anh', NULL, 496, 'Ace Books'),
(13, 'sach', 'Atomic Habits', 'James Clear', 2018, 'Nghệ thuật xây dựng thói quen tốt.', 'https://picsum.photos/id/1052/300/400', 'Mỹ', 'Tiếng Anh', NULL, 336, 'Celadon Books'),
(14, 'sach', 'Educated', 'Tara Westover', 2018, 'Hồi ký về hành trình tự học.', 'https://picsum.photos/id/1053/300/400', 'Mỹ', 'Tiếng Anh', NULL, 352, 'Random House'),
(15, 'sach', 'The Silent Patient', 'Alex Michaelides', 2019, 'Tiểu thuyết trinh thám tâm lý.', 'https://picsum.photos/id/1054/300/400', 'Mỹ', 'Tiếng Anh', NULL, 320, 'Avery'),
(16, 'sach', 'Dune Messiah', 'Frank Herbert', 1969, 'Phần tiếp theo của Dune.', 'https://picsum.photos/id/1055/300/400', 'Mỹ', 'Tiếng Anh', NULL, 336, 'Bookouture'),
(17, 'sach', 'The Housemaid', 'Freida McFadden', 2022, 'Bí mật trong gia đình giàu có.', 'https://picsum.photos/id/1056/300/400', 'Mỹ', 'Tiếng Anh', NULL, 416, 'Knopf'),
(18, 'sach', 'Lessons in Chemistry', 'Bonnie Garmus', 2022, 'Nữ khoa học gia đấu tranh cho bình đẳng.', 'https://picsum.photos/id/1057/300/400', 'Mỹ', 'Tiếng Anh', NULL, 400, 'Doubleday'),
(19, 'sach', 'Tomorrow, and Tomorrow, and Tomorrow', 'Gabrielle Zevin', 2022, 'Tình bạn và thế giới game.', 'https://picsum.photos/id/1058/300/400', 'Ấn Độ', 'Tiếng Anh', NULL, 724, 'Grove Press'),
(20, 'sach', 'The Covenant of Water', 'Abraham Verghese', 2023, 'Sử thi gia đình nhiều thế hệ.', 'https://picsum.photos/id/1059/300/400', 'Mỹ', 'Tiếng Anh', NULL, 352, 'Random House');

-- Gán thể loại
INSERT INTO tac_pham_the_loai (tac_pham_id, the_loai_id) VALUES
(1,1),(1,4),(2,1),(2,3),(3,3),(4,3),(5,2),(6,2),(7,1),(8,2),
(9,1),(9,6),(10,3),(11,6),(12,1),(13,5),(14,5),(15,2),(16,1),(17,2),
(18,2),(19,6),(20,2);

-- Danh gia, Favorites, Activity Logs... (đã có trong file gốc)
INSERT INTO danh_gia (nguoi_dung_id, tac_pham_id, diem) VALUES
(2,1,10),(2,2,9),(2,3,10),(2,4,9),(2,5,8),(3,1,9),(3,2,10),(3,6,10),
(3,7,9),(3,8,9),(2,11,9),(2,12,10),(2,13,10),(3,14,8),(3,15,9),
(3,16,8),(2,17,9),(3,18,8),(2,19,10),(3,20,9),(4,1,8),(4,2,2);

INSERT INTO favorites (user_id, tac_pham_id) VALUES
(4,2),(4,12),(4,14),(4,7),(4,1);

INSERT INTO activity_logs (user_id, action, table_name, record_id) VALUES
(4, 'login', 'users', 4),(4, 'danh_gia', 'tac_pham', 1),(4, 'favorite', 'tac_pham', 2);

INSERT INTO binh_luan (id, tac_pham_id, nguoi_dung_id, parent_id, noi_dung) VALUES

-- =================== INTERSTELLAR ===================
(1,1,2,NULL,'Một trong những bộ phim khoa học viễn tưởng hay nhất mình từng xem.'),
(2,1,3,1,'Đồng ý. Đoạn cuối thật sự rất cảm xúc.'),
(3,1,4,2,'Mình xem tới lần thứ 3 vẫn nổi da gà.'),
(4,1,1,1,'Christopher Nolan luôn biết cách làm khán giả bất ngờ.'),

-- =================== INCEPTION ===================
(5,2,4,NULL,'Ý tưởng về giấc mơ trong phim quá sáng tạo.'),
(6,2,2,5,'Cái kết mở khiến mình suy nghĩ mãi.'),
(7,2,3,6,'Đến giờ vẫn còn tranh cãi con quay có dừng hay không.'),

-- =================== THE DARK KNIGHT ===================
(8,3,3,NULL,'Joker của Heath Ledger là huyền thoại.'),
(9,3,2,8,'Không ai có thể thay thế được vai diễn này.'),
(10,3,1,9,'Hoàn toàn đồng ý.'),

-- =================== DUNE ===================
(11,7,4,NULL,'Hình ảnh và âm thanh quá xuất sắc.'),
(12,7,2,11,'Rất mong phần tiếp theo.'),
(13,7,3,12,'Phần 2 còn hay hơn phần 1.'),

-- =================== OPPENHEIMER ===================
(14,8,2,NULL,'Bộ phim khiến mình phải tìm hiểu thêm về lịch sử.'),
(15,8,4,14,'Diễn xuất của Cillian Murphy quá đỉnh.'),
(16,8,1,15,'Xứng đáng Oscar.'),

-- =================== MIDNIGHT LIBRARY ===================
(17,11,2,NULL,'Cuốn sách rất chữa lành.'),
(18,11,3,17,'Đọc xong thay đổi góc nhìn về cuộc sống.'),
(19,11,4,18,'Mình đã giới thiệu cho rất nhiều bạn.'),

-- =================== PROJECT HAIL MARY ===================
(20,12,4,NULL,'Andy Weir chưa bao giờ làm mình thất vọng.'),
(21,12,2,20,'Rocky là nhân vật cực kỳ đáng yêu.'),
(22,12,3,21,'Hy vọng sẽ sớm có bản chuyển thể điện ảnh.'),

-- =================== ATOMIC HABITS ===================
(23,13,3,NULL,'Cuốn sách nên đọc ít nhất một lần.'),
(24,13,2,23,'Áp dụng quy tắc 1% mỗi ngày rất hiệu quả.'),
(25,13,4,24,'Mình cũng đang thực hành.'),

-- =================== EDUCATED ===================
(26,14,2,NULL,'Một cuốn hồi ký rất truyền cảm hứng.'),
(27,14,3,26,'Đọc xong càng trân trọng việc học hơn.'),

-- =================== THE SILENT PATIENT ===================
(28,15,4,NULL,'Plot twist cuối sách quá bất ngờ.'),
(29,15,2,28,'Mình hoàn toàn không đoán được.'),

-- =================== LESSONS IN CHEMISTRY ===================
(30,18,3,NULL,'Nhân vật nữ chính rất mạnh mẽ.'),
(31,18,4,30,'Một câu chuyện rất đáng đọc.'),

-- =================== TOMORROW, AND TOMORROW, AND TOMORROW ===================
(32,19,2,NULL,'Ai làm game chắc sẽ rất đồng cảm.'),
(33,19,4,32,'Tình bạn trong truyện rất đẹp.'),

-- =================== THE COVENANT OF WATER ===================
(34,20,3,NULL,'Đây là cuốn sách mình thích nhất năm nay.'),
(35,20,2,34,'Nội dung dài nhưng rất cuốn hút.'),
(36,20,4,35,'Đọc xong vẫn còn nhiều cảm xúc.');