# MovieBook

## Hệ thống Đánh giá và Phân tích Dữ liệu Phim/Sách

## Giới thiệu

MovieBook là hệ thống hỗ trợ người dùng khám phá, đánh giá và chia sẻ cảm nhận về các tác phẩm phim và sách trên một nền tảng trực tuyến.

Website cung cấp các chức năng tìm kiếm, xem thông tin chi tiết, đánh giá bằng số sao, bình luận và trả lời bình luận, giúp người dùng dễ dàng trao đổi ý kiến về từng tác phẩm.

Ngoài ra, hệ thống còn có trang quản trị dành cho quản trị viên để quản lý phim, sách, thể loại và nội dung của hệ thống.

# Thông tin đồ án

* **Đề tài:** Hệ thống Đánh giá và Phân tích Dữ liệu Phim/Sách
* **Nhóm thực hiện:** Nhóm 10

# Công nghệ sử dụng

Dự án được xây dựng theo kiến trúc tách biệt giữa Frontend và Backend nhằm giúp việc phát triển, bảo trì và mở rộng hệ thống dễ dàng hơn.

## Frontend

* React 18
* Vite
* React Router DOM
* Axios
* Bootstrap 5
* React Bootstrap
* Font Awesome

## Backend

* PHP 8.x
* Mô hình MVC
* RESTful API
* PDO

## Database

* MySQL

## Môi trường phát triển

* Node.js (18 trở lên)
* npm
* XAMPP  (Apache + MySQL)
* Visual Studio Code
* Git

# Chức năng hệ thống

## Người dùng

* Đăng ký tài khoản
* Đăng nhập và đăng xuất
* Xem danh sách phim và sách
* Xem chi tiết tác phẩm
* Tìm kiếm tác phẩm theo tên
* Lọc theo thể loại
* Đánh giá tác phẩm bằng số sao
* Bình luận và trả lời bình luận
* Xem các tác phẩm tương tự

## Quản trị viên

* Thêm tác phẩm
* Cập nhật thông tin tác phẩm
* Xóa tác phẩm
* Quản lý thể loại

---

# Cấu trúc dự án

```text
MovieBook/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   ├── config/
│   ├── core/
│   ├── public/
│   ├── routes/
│   ├── .env
│   └── index.php
│
├── database_import.sql
└── README.md
```

---

# Yêu cầu hệ thống

Cài đặt các phần mềm sau trước khi chạy dự án:

* Node.js (>=18)
* npm
* PHP 8.x
* MySQL
* Apache (XAMPP)
* Git 
* Visual Studio Code 

---
# Các lệnh cài đặt và chạy dự án

## 1. Cài đặt thư viện Backend

Cài đặt PHPMailer:

```bash
composer require phpmailer/phpmailer
```

Cập nhật Composer Autoload:

```bash
composer dump-autoload
```

---

## 2. Khởi động Backend

Di chuyển vào thư mục backend:

```bash
cd backend
```

Chạy máy chủ PHP:

```bash
php -S localhost:8000
```

---

## 3. Cài đặt Frontend

Di chuyển vào thư mục frontend:

```bash
cd frontend
```

Cài đặt các thư viện của dự án:

```bash
npm install
```

Khởi động Frontend:

```bash
npm run dev
```

---

## 4. Build dự án (khi deploy)

```bash
npm run build
```

---

## 5. Cơ sở dữ liệu

* Khởi động Apache và MySQL bằng XAMPP hoặc Laragon.
* Tạo cơ sở dữ liệu MySQL.
* Import file:

```text
database_import.sql
```

* Cập nhật file `.env` theo thông tin kết nối MySQL trên máy.

# Hướng dẫn cài đặt

## 1. Clone dự án

```bash
git clone <Link GitHub>
```

Hoặc tải file ZIP từ GitHub và giải nén.

---

## 2. Cài đặt Backend

### Bước 1

Copy thư mục **backend** vào:

```text
xampp/htdocs/
```

hoặc thư mục web của Laragon.

### Bước 2

Khởi động:

* Apache
* MySQL

### Bước 3

Tạo cơ sở dữ liệu trên phpMyAdmin.

### Bước 4

Import file

```text
database_import.sql
```

### Bước 5

Cấu hình file `.env`

Ví dụ:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=moviebook
DB_USER=root
DB_PASS=
```

Nếu deploy lên hosting, thay bằng thông tin MySQL của hosting.

---

## 3. Cài đặt Frontend

Di chuyển tới thư mục frontend

```bash
cd frontend
```

Cài đặt toàn bộ thư viện

```bash
npm install
```

Hoặc cài đặt thủ công

```bash
npm install react
npm install react-dom
npm install react-router-dom
npm install axios
npm install bootstrap
npm install react-bootstrap
npm install @fortawesome/fontawesome-free
npm install vite --save-dev
```

---

# Chạy dự án

## Chạy Frontend

```bash
npm run dev
```

Frontend mặc định chạy tại

```text
http://localhost:5173
```

---

## Build Frontend

```bash
npm run build
```

Sau khi build, thư mục **dist/** sẽ được tạo để deploy lên hosting.

---

## Backend

Đảm bảo Apache và MySQL đang hoạt động.

Ví dụ:

```text
http://localhost/backend/public
```

hoặc

```text
http://localhost/api
```

tùy cấu hình của dự án.

---

# Triển khai Hosting

1. Upload mã nguồn Backend lên hosting.
2. Upload thư mục **dist/** của Frontend lên hosting.
3. Import file **database_import.sql**.
4. Cập nhật file `.env` với thông tin MySQL của hosting.
5. Kiểm tra lại đường dẫn API trong frontend (`api.js`) để trỏ đúng tới backend.

---

# Thông tin truy cập

## Website

**Link Website**

```
https://moviebook.gt.tc/
```

# Tài khoản quản trị

**Email**

```
admin@moviebook.com
```

**Mật khẩu**

```
password
```

---

