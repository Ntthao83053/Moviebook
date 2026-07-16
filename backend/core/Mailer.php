<?php

namespace Core;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

/**
 * Lớp helper gửi email bằng PHPMailer + SMTP.
 *
 * Cấu hình được đọc từ .env, cần khai báo:
 *   MAIL_HOST=smtp.gmail.com
 *   MAIL_PORT=587
 *   MAIL_USERNAME=your_email@gmail.com
 *   MAIL_PASSWORD=your_gmail_app_password   (App Password 16 ký tự, KHÔNG dùng mật khẩu Gmail thường)
 *   MAIL_FROM_ADDRESS=your_email@gmail.com
 *   MAIL_FROM_NAME=MovieBook
 *
 * Yêu cầu cài thư viện (chạy trong thư mục backend):
 *   composer require phpmailer/phpmailer
 */
class Mailer
{

    /**
     * Gửi email dạng HTML đơn giản.
     * Trả về true nếu gửi thành công, false nếu lỗi (lỗi chi tiết được ghi vào error_log).
     */
    public static function send($toEmail, $toName, $subject, $htmlBody)
    {
        $mail = new PHPMailer(true);
        try {
            $mail->isSMTP();

            $mail->Host = $_ENV['MAIL_HOST'];
            $mail->SMTPAuth = true;
            $mail->Username = $_ENV['MAIL_USERNAME'];
            $mail->Password = $_ENV['MAIL_PASSWORD'];
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = (int) $_ENV['MAIL_PORT'];

            $mail->SMTPDebug = 2;
            $mail->Debugoutput = 'html';

            $mail->setFrom($_ENV['MAIL_FROM_ADDRESS'], $_ENV['MAIL_FROM_NAME']);
            $mail->addAddress($toEmail, $toName);

            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body = $htmlBody;

            $mail->send();

            die("GUI THANH CONG");
        } catch (\Throwable $e) {
            die($e->getMessage());
        }

        // try {
        //     // var_dump($_ENV);
        //     // exit;
        //     echo "<pre>";
        //     print_r($_ENV);
        //     exit;
        //     $mail->isSMTP();
        //     $mail->Host = $_ENV['MAIL_HOST'] ?? 'smtp.gmail.com';
        //     $mail->SMTPAuth = true;
        //     $mail->Username = $_ENV['MAIL_USERNAME'] ?? '';
        //     $mail->Password = $_ENV['MAIL_PASSWORD'] ?? '';
        //     $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        //     $mail->Port = (int) ($_ENV['MAIL_PORT'] ?? 587);
        //     $mail->CharSet = 'UTF-8';

        //     $mail->setFrom(
        //         $_ENV['MAIL_FROM_ADDRESS'] ?? $mail->Username,
        //         $_ENV['MAIL_FROM_NAME'] ?? 'MovieBook'
        //     );
        //     $mail->addAddress($toEmail, $toName);

        //     $mail->isHTML(true);
        //     $mail->Subject = $subject;
        //     $mail->Body = $htmlBody;

        //     $mail->SMTPDebug = 2;
        //     $mail->Debugoutput = 'html';

        //     $mail->send();
        //     return true;
        // } catch (PHPMailerException $e) {
        //     error_log('[Mailer] Gửi email thất bại: ' . $mail->ErrorInfo);
        //     return false;
        // }
    }
}
