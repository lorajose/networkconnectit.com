<?php
// NetworkConnectIT commercial project intake handler.
// Secrets must be configured outside Git in the server environment.

require_once __DIR__ . '/runtime-config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); header('Allow: POST'); exit('Method not allowed.'); }
if (!empty($_POST['nci_form_guard'] ?? '')) { http_response_code(204); exit; }
function clean_text(string $key): string { return htmlspecialchars(trim((string)($_POST[$key] ?? '')), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
$name=clean_text('name'); $emailRaw=trim((string)($_POST['email']??'')); $email=filter_var($emailRaw,FILTER_VALIDATE_EMAIL); $phone=clean_text('phone'); $subject=clean_text('subject'); $message=clean_text('message'); $companyName=clean_text('company_name'); $projectLocation=clean_text('project_location'); $projectType=clean_text('project_type'); $numberOfSites=clean_text('number_of_sites'); $estimatedTimeline=clean_text('estimated_timeline');
if(!$email||preg_match('/[\r\n]/',$emailRaw)||$name===''||$message===''){http_response_code(400);exit('Please provide a valid name, email address, and project message.');}
$recaptchaSecret=getenv('NCI_RECAPTCHA_SECRET')?:nci_private_config('NCI_RECAPTCHA_SECRET'); $recaptchaResponse=trim((string)($_POST['g-recaptcha-response']??''));
if($recaptchaSecret===''||$recaptchaResponse===''){http_response_code(503);exit('Form verification is not configured. Please contact NetworkConnectIT directly.');}
$verifyContext=stream_context_create(['http'=>['method'=>'POST','header'=>"Content-Type: application/x-www-form-urlencoded\r\n",'content'=>http_build_query(['secret'=>$recaptchaSecret,'response'=>$recaptchaResponse,'remoteip'=>$_SERVER['REMOTE_ADDR']??'']),'timeout'=>8]]); $verifyRaw=@file_get_contents('https://www.google.com/recaptcha/api/siteverify',false,$verifyContext); $verify=$verifyRaw?json_decode($verifyRaw,true):null; $expectedRecaptchaHosts=['networkconnectit.com','www.networkconnectit.com']; $verifiedHostname=is_array($verify)?strtolower(trim((string)($verify['hostname']??''))):'';
if(!is_array($verify)||empty($verify['success'])||$verifiedHostname===''||!in_array($verifiedHostname,$expectedRecaptchaHosts,true)){http_response_code(400);exit('Form verification failed. Please try again.');}
$to=getenv('NCI_CONTACT_TO')?:nci_private_config('NCI_CONTACT_TO','networkconnectit@gmail.com'); $subjectLine='NetworkConnectIT Project Inquiry: '.($subject!==''?$subject:'Commercial project');
$fields=['Company'=>$companyName,'Name'=>$name,'Email'=>htmlspecialchars($email,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8'),'Phone'=>$phone,'Project Location'=>$projectLocation,'Project Type'=>$projectType,'Number of Sites'=>$numberOfSites,'Estimated Timeline'=>$estimatedTimeline,'Message'=>nl2br($message)]; $bodyHtml='<h2>Commercial Project Inquiry</h2>'; foreach($fields as $label=>$value){if($value!=='')$bodyHtml.='<p><strong>'.htmlspecialchars($label,ENT_QUOTES,'UTF-8').':</strong> '.$value.'</p>';}
// cPanel publishes only public site assets. Composer lives in the sibling
// repository checkout in production, outside the document root.
$documentRoot = dirname(__DIR__);
$autoloadCandidates = [
    dirname($documentRoot) . '/repositories/networkconnectit.com/vendor/autoload.php',
    $documentRoot . '/vendor/autoload.php',
];
$autoload = '';
foreach ($autoloadCandidates as $candidate) {
    if (is_file($candidate) && is_readable($candidate)) {
        $autoload = $candidate;
        break;
    }
}

$smtpHost = getenv('NCI_SMTP_HOST') ?: nci_private_config('NCI_SMTP_HOST');
$smtpUser = getenv('NCI_SMTP_USER') ?: nci_private_config('NCI_SMTP_USER');
$smtpPassword = getenv('NCI_SMTP_PASSWORD') ?: nci_private_config('NCI_SMTP_PASSWORD');
$smtpPort = (int)(getenv('NCI_SMTP_PORT') ?: nci_private_config('NCI_SMTP_PORT', '465'));
$sent = false;
$result = 'smtp_not_configured';

if ($smtpHost !== '' && $smtpUser !== '' && $smtpPassword !== '' &&
    filter_var($smtpUser, FILTER_VALIDATE_EMAIL) && filter_var($to, FILTER_VALIDATE_EMAIL) &&
    in_array($smtpPort, [465, 587], true)) {
    $result = 'smtp_dependency_missing';
    if ($autoload !== '') {
        try {
            require_once $autoload;
            $mail = new PHPMailer\PHPMailer\PHPMailer(true);
            $mail->isSMTP();
            $mail->Host = $smtpHost;
            $mail->SMTPAuth = true;
            $mail->Username = $smtpUser;
            $mail->Password = $smtpPassword;
            $mail->SMTPSecure = $smtpPort === 465
                ? PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS
                : PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = $smtpPort;
            $mail->Timeout = 12;
            $mail->setFrom($smtpUser, 'NetworkConnectIT');
            $mail->addAddress($to);
            $mail->addReplyTo($email, html_entity_decode($name, ENT_QUOTES, 'UTF-8'));
            $mail->isHTML(true);
            $mail->Subject = html_entity_decode($subjectLine, ENT_QUOTES, 'UTF-8');
            $mail->Body = $bodyHtml;
            $mail->AltBody = trim(html_entity_decode(strip_tags(str_replace(['<br>', '<br/>', '<br />', '</p>'], "\n", $bodyHtml)), ENT_QUOTES, 'UTF-8'));
            $sent = $mail->send();
            $result = $sent ? 'smtp_accepted' : 'smtp_failed';
        } catch (Throwable $e) {
            $result = 'smtp_failed';
        }
    }
}

// A local mail() queue acceptance did not prove delivery and masked failures.
error_log('NetworkConnectIT project inquiry result=' . $result);
header('Location: ' . ($sent ? '/success.html' : '/failed.html'), true, 303);
exit;
