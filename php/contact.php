<?php
// contact.php: دریافت فرم و ارسال ایمیل. آدرس گیرنده را عوض کنید
header('Content-Type: application/json; charset=utf-8');
$to = 'info@example.ir';                                   // ایمیل گیرنده
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !empty($_POST['website'])) { echo json_encode(['ok' => false]); exit; } // ضد اسپم
$clean = function ($k) { return trim(strip_tags($_POST[$k] ?? '')); };   // پاک‌سازی ورودی
$name = $clean('name'); $phone = $clean('phone'); $svc = $clean('service'); $msg = $clean('msg');
if ($name === '' || $phone === '') { echo json_encode(['ok' => false]); exit; }
$body = "نام: $name\nتلفن: $phone\nخدمت: $svc\nتوضیحات: $msg";
$ok = mail($to, '=?UTF-8?B?' . base64_encode('درخواست قیمت جدید') . '?=', $body, "Content-Type: text/plain; charset=UTF-8\r\nFrom: no-reply@example.ir");
echo json_encode(['ok' => (bool)$ok]);
