<?php
/**
 * Minimal contact form handler for shared PHP hosting.
 *
 * What it does: validates input, rejects bots (honeypot + simple per-IP rate limit),
 * strips header-injection characters, sends one plain-text email with PHP mail(),
 * and answers with JSON (fetch) or a redirect (form posted without JavaScript).
 *
 * What it does NOT do: SMTP authentication, attachments, CAPTCHA, storing messages.
 * Delivery through mail() depends on your host. If messages land in spam or never
 * arrive, use SMTP (for example PHPMailer) and set SPF/DKIM for FROM_EMAIL's domain.
 *
 * Setup: change the three constants below, upload next to your form, set the
 * form's action="send.php". Requires PHP 8.0+.
 */

declare(strict_types=1);

const TO_EMAIL     = 'you@example.com';         // where messages go
const FROM_EMAIL   = 'no-reply@example.com';    // an address on YOUR domain (needed for SPF)
const SUCCESS_URL  = 'thank-you.html';          // redirect target for non-JavaScript submits

const MAX_PER_HOUR = 5; // per IP address; set 0 to disable

// ------------------------------------------------------------------------------

function wants_json(): bool
{
    return str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
}

function respond(int $status, bool $ok, string $message, array $fields = []): never
{
    http_response_code($status);
    if (wants_json()) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message, 'error' => $ok ? null : $message, 'fields' => $fields]);
        exit;
    }
    if ($ok) {
        header('Location: ' . SUCCESS_URL, true, 303);
        exit;
    }
    header('Content-Type: text/plain; charset=utf-8');
    echo $message . "\n\nPlease go back and try again.";
    exit;
}

/** Remove characters that could inject extra mail headers. */
function one_line(string $value): string
{
    return trim(str_replace(["\r", "\n", "%0a", "%0d"], ' ', $value));
}

function field(string $name, int $max): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value)) {
        return '';
    }
    $value = trim($value);
    return mb_substr($value, 0, $max);
}

function rate_limited(string $ip): bool
{
    if (MAX_PER_HOUR <= 0) {
        return false;
    }
    $file = sys_get_temp_dir() . '/lz-contact-' . hash('sha256', $ip);
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $hits = array_filter(
            array_map('intval', explode(',', (string) file_get_contents($file))),
            fn (int $t) => $t > $now - 3600
        );
    }
    if (count($hits) >= MAX_PER_HOUR) {
        return true;
    }
    $hits[] = $now;
    file_put_contents($file, implode(',', $hits), LOCK_EX);
    return false;
}

// ------------------------------------------------------------------------------

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Method not allowed.');
}

// Honeypot: real visitors never see this field.
if (field('website', 200) !== '') {
    // Pretend success so bots do not learn anything.
    respond(200, true, 'Thank you. Your message has been sent.');
}

$name    = one_line(field('name', 100));
$email   = one_line(field('email', 200));
$phone   = one_line(field('phone', 30));
$message = field('message', 5000);

$errors = [];
if ($name === '') {
    $errors['name'] = 'Please enter your name.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}
if ($phone !== '' && !preg_match('/^[0-9 +()\-]{6,30}$/', $phone)) {
    $errors['phone'] = 'Please enter a valid phone number.';
}
if (mb_strlen($message) < 10) {
    $errors['message'] = 'Please write at least 10 characters.';
}
// If you add the optional consent checkbox from the README, also require it here:
// if (field('consent', 10) !== 'yes') { $errors['consent'] = 'Please accept to continue.'; }
if ($errors) {
    respond(422, false, 'Please correct the highlighted fields.', $errors);
}

if (rate_limited($_SERVER['REMOTE_ADDR'] ?? 'unknown')) {
    respond(429, false, 'Too many messages from your connection. Please try again later.');
}

$subject = 'Website enquiry from ' . $name;
$body = "Name: {$name}\nEmail: {$email}\nPhone: " . ($phone !== '' ? $phone : '-') . "\n\n{$message}\n\n"
    . "-- \nSent from the contact form on " . one_line($_SERVER['HTTP_HOST'] ?? 'your website') . ' at ' . date('c') . "\n";

$headers = [
    'From' => FROM_EMAIL,
    'Reply-To' => $email,
    'Content-Type' => 'text/plain; charset=UTF-8',
    'X-Mailer' => 'lz-contact-form',
];

$sent = mail(TO_EMAIL, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);

if (!$sent) {
    error_log('lz-contact-form: mail() returned false');
    respond(500, false, 'The server could not send the message.');
}

respond(200, true, 'Thank you. Your message has been sent.');
