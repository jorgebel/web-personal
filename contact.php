<?php
declare(strict_types=1);

/*
 * Traitement du formulaire de contact
 *  - GET  contact.php?action=token  -> renvoie un jeton CSRF (JSON)
 *  - POST contact.php               -> valide et envoie le message (JSON)
 */

// Ne jamais afficher les erreurs PHP aux visiteurs (elles sont journalisées)
ini_set('display_errors', '0');
ini_set('log_errors', '1');

require __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;
use Dotenv\Dotenv;

// ---------------------------------------------------------------------------
// En-têtes de sécurité de la réponse
// ---------------------------------------------------------------------------
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, max-age=0');
header_remove('X-Powered-By');

// ---------------------------------------------------------------------------
// Session sécurisée (pour le jeton CSRF)
// ---------------------------------------------------------------------------
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['SERVER_PORT'] ?? '') === '443');

ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
session_name('portfolio_sid');
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'secure'   => $isHttps,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

const MIN_SECONDES_AVANT_ENVOI = 3;  // un humain met plus de 3 s à remplir le formulaire
const LIMITE_ENVOIS            = 3;  // nombre maximum d'envois par IP...
const FENETRE_SECONDES         = 600; // ...sur 10 minutes

function nouveau_jeton(): string
{
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    $_SESSION['csrf_time']  = time();
    return $_SESSION['csrf_token'];
}

function jeton_actuel(): string
{
    return $_SESSION['csrf_token'] ?? nouveau_jeton();
}

// ---------------------------------------------------------------------------
// Traductions des réponses (FR par défaut). Le texte français sert de clé.
// La langue est envoyée par js/formulaire.js et vérifiée par liste blanche.
// ---------------------------------------------------------------------------
$langueDemandee = $_POST['lang'] ?? 'fr';
define('LANGUE', in_array($langueDemandee, ['fr', 'es', 'en'], true) ? $langueDemandee : 'fr');

const TRADUCTIONS = [
    'es' => [
        'Méthode non autorisée.' => 'Método no permitido.',
        'Requête non autorisée.' => 'Solicitud no autorizada.',
        'Session expirée. Veuillez réessayer.' => 'La sesión ha caducado. Inténtalo de nuevo.',
        'Message envoyé avec succès ✔' => 'Mensaje enviado correctamente ✔',
        'Tous les champs obligatoires doivent être remplis.' => 'Todos los campos obligatorios deben completarse.',
        'Prénom invalide.' => 'Nombre no válido.',
        'Nom invalide.' => 'Apellido no válido.',
        'Adresse email invalide.' => 'Dirección de email no válida.',
        'Téléphone invalide.' => 'Teléfono no válido.',
        'Le message doit contenir entre 10 et 2000 caractères.' => 'El mensaje debe tener entre 10 y 2000 caracteres.',
        'Erreur interne du serveur. Veuillez réessayer.' => 'Error interno del servidor. Inténtalo de nuevo.',
        'Trop de messages envoyés. Réessayez dans quelques minutes.' => 'Demasiados mensajes enviados. Inténtalo de nuevo en unos minutos.',
    ],
    'en' => [
        'Méthode non autorisée.' => 'Method not allowed.',
        'Requête non autorisée.' => 'Unauthorised request.',
        'Session expirée. Veuillez réessayer.' => 'Your session has expired. Please try again.',
        'Message envoyé avec succès ✔' => 'Message sent successfully ✔',
        'Tous les champs obligatoires doivent être remplis.' => 'All required fields must be filled in.',
        'Prénom invalide.' => 'Invalid first name.',
        'Nom invalide.' => 'Invalid last name.',
        'Adresse email invalide.' => 'Invalid email address.',
        'Téléphone invalide.' => 'Invalid phone number.',
        'Le message doit contenir entre 10 et 2000 caractères.' => 'The message must be between 10 and 2000 characters long.',
        'Erreur interne du serveur. Veuillez réessayer.' => 'Internal server error. Please try again.',
        'Trop de messages envoyés. Réessayez dans quelques minutes.' => 'Too many messages sent. Please try again in a few minutes.',
    ],
];

function send_json(bool $success, string $message, int $status = 200): void
{
    $message = TRADUCTIONS[LANGUE][$message] ?? $message;

    http_response_code($status);
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'token'   => jeton_actuel(),
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// ---------------------------------------------------------------------------
// Routage
// ---------------------------------------------------------------------------
$method = $_SERVER['REQUEST_METHOD'] ?? '';

if ($method === 'GET' && ($_GET['action'] ?? '') === 'token') {
    echo json_encode(['token' => nouveau_jeton()]);
    exit();
}

if ($method !== 'POST') {
    header('Allow: POST');
    send_json(false, 'Méthode non autorisée.', 405);
}

// ---------------------------------------------------------------------------
// 1. Vérification de l'origine de la requête (anti-CSRF complémentaire)
// ---------------------------------------------------------------------------
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST);
    $originPort = parse_url($origin, PHP_URL_PORT);
    $hostAttendu = $_SERVER['HTTP_HOST'] ?? '';
    $originComplet = $originHost . ($originPort ? ':' . $originPort : '');
    if ($originComplet !== $hostAttendu) {
        send_json(false, 'Requête non autorisée.', 403);
    }
}

// ---------------------------------------------------------------------------
// 2. Jeton CSRF
// ---------------------------------------------------------------------------
$jetonRecu = (string) ($_POST['csrf_token'] ?? '');
if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $jetonRecu)) {
    send_json(false, 'Session expirée. Veuillez réessayer.', 403);
}

// ---------------------------------------------------------------------------
// 3. Anti-spam : champ piège + délai minimum
//    (on répond « succès » pour ne pas renseigner les robots)
// ---------------------------------------------------------------------------
if (!empty($_POST['website'])) {
    send_json(true, 'Message envoyé avec succès ✔');
}
if (time() - (int) ($_SESSION['csrf_time'] ?? 0) < MIN_SECONDES_AVANT_ENVOI) {
    send_json(true, 'Message envoyé avec succès ✔');
}

// ---------------------------------------------------------------------------
// 4. Récupération et validation des données
//    On valide les valeurs BRUTES ; l'e-mail est envoyé en texte brut,
//    donc aucun HTML ne peut y être interprété.
// ---------------------------------------------------------------------------
function champ(string $nom): string
{
    $valeur = $_POST[$nom] ?? '';
    if (!is_string($valeur)) {
        return '';
    }
    // Supprime les caractères de contrôle (sauf retours à la ligne pour le message)
    $valeur = preg_replace('/[^\P{C}\n\r\t]/u', '', $valeur) ?? '';
    return trim($valeur);
}

$prenom    = champ('prenom');
$nom       = champ('nom');
$telephone = champ('telephone');
$message   = champ('message');
$emailBrut = champ('email');

if ($prenom === '' || $nom === '' || $emailBrut === '' || $message === '') {
    send_json(false, 'Tous les champs obligatoires doivent être remplis.', 400);
}

$regexNom = "/^[\p{L}' -]{2,50}$/u";

if (!preg_match($regexNom, $prenom)) {
    send_json(false, 'Prénom invalide.', 400);
}
if (!preg_match($regexNom, $nom)) {
    send_json(false, 'Nom invalide.', 400);
}

$email = filter_var($emailBrut, FILTER_VALIDATE_EMAIL);
if ($email === false || mb_strlen($email) > 254) {
    send_json(false, 'Adresse email invalide.', 400);
}

if ($telephone !== '' && !preg_match('/^[0-9+\s().-]{6,20}$/', $telephone)) {
    send_json(false, 'Téléphone invalide.', 400);
}

$longueurMessage = mb_strlen($message);
if ($longueurMessage < 10 || $longueurMessage > 2000) {
    send_json(false, 'Le message doit contenir entre 10 et 2000 caractères.', 400);
}

// ---------------------------------------------------------------------------
// 5. Limitation du nombre d'envois par IP (verrou de fichier, IP hachée)
// ---------------------------------------------------------------------------
$dossierStockage = __DIR__ . '/storage';
if (!is_dir($dossierStockage)) {
    mkdir($dossierStockage, 0750, true);
}
$fichierLimites = $dossierStockage . '/rate_limit.json';
$cleIp = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'inconnue'); // pas d'IP en clair (RGPD)
$maintenant = time();

$fp = fopen($fichierLimites, 'c+');
if ($fp === false) {
    error_log('contact.php : impossible d\'ouvrir ' . $fichierLimites);
    send_json(false, 'Erreur interne du serveur. Veuillez réessayer.', 500);
}

flock($fp, LOCK_EX);
$contenu = stream_get_contents($fp);
$journal = json_decode($contenu ?: '[]', true);
if (!is_array($journal)) {
    $journal = [];
}

// Nettoyage des entrées expirées (toutes IP confondues)
foreach ($journal as $cle => $horodatages) {
    $journal[$cle] = array_values(array_filter(
        (array) $horodatages,
        static fn($t) => is_int($t) && $t > $maintenant - FENETRE_SECONDES
    ));
    if ($journal[$cle] === []) {
        unset($journal[$cle]);
    }
}

$depasse = count($journal[$cleIp] ?? []) >= LIMITE_ENVOIS;
if (!$depasse) {
    $journal[$cleIp][] = $maintenant;
}

ftruncate($fp, 0);
rewind($fp);
fwrite($fp, json_encode($journal));
fflush($fp);
flock($fp, LOCK_UN);
fclose($fp);

if ($depasse) {
    send_json(false, 'Trop de messages envoyés. Réessayez dans quelques minutes.', 429);
}

// ---------------------------------------------------------------------------
// 6. Configuration (.env) et envoi de l'e-mail
// ---------------------------------------------------------------------------
try {
    $dotenv = Dotenv::createImmutable(__DIR__);
    $dotenv->load();
    $dotenv->required(['MAIL_HOST', 'MAIL_PORT', 'MAIL_USERNAME', 'MAIL_PASSWORD', 'MAIL_FROM', 'MAIL_TO'])->notEmpty();
    $dotenv->required('MAIL_PORT')->isInteger();
} catch (Throwable $e) {
    error_log('contact.php : configuration .env invalide - ' . $e->getMessage());
    send_json(false, 'Erreur interne du serveur. Veuillez réessayer.', 500);
}

$mail = new PHPMailer(true);

try {
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->isSMTP();
    $mail->Host       = $_ENV['MAIL_HOST'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $_ENV['MAIL_USERNAME'];
    $mail->Password   = $_ENV['MAIL_PASSWORD'];
    $mail->Port       = (int) $_ENV['MAIL_PORT'];
    $mail->SMTPSecure = strtolower($_ENV['MAIL_ENCRYPTION'] ?? '') === 'ssl'
        ? PHPMailer::ENCRYPTION_SMTPS
        : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Timeout    = 15;

    $mail->setFrom($_ENV['MAIL_FROM'], 'Portfolio - Contact');
    $mail->addAddress($_ENV['MAIL_TO']);

    // Supprime tout retour à la ligne (protection contre l'injection d'en-têtes)
    $nomComplet = str_replace(["\r", "\n"], '', $prenom . ' ' . $nom);
    $mail->addReplyTo($email, $nomComplet);

    $mail->isHTML(false);
    $mail->Subject = 'Nouveau message portfolio - ' . $nomComplet;
    $mail->Body =
        "Nom : {$nomComplet}\n" .
        "Téléphone : " . ($telephone !== '' ? $telephone : '-') . "\n" .
        "Email : {$email}\n\n" .
        "Message :\n{$message}\n";

    $mail->send();

    // Nouveau jeton après un envoi réussi
    nouveau_jeton();
    send_json(true, 'Message envoyé avec succès ✔');

} catch (MailException $e) {
    error_log('contact.php : échec de l\'envoi - ' . $mail->ErrorInfo);
    send_json(false, 'Erreur interne du serveur. Veuillez réessayer.', 500);
}
