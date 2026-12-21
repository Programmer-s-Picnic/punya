<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('Vary: Origin');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = ['https://punyayatra.in', 'https://www.punyayatra.in', 'https://programmer-s-picnic.github.io'];
function respond(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
if (!in_array($origin, $allowed, true)) respond(403, ['error'=>'Origin not allowed']);
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'POST') respond(405,['error'=>'Use POST']);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) respond(415,['error'=>'JSON required']);
$raw = file_get_contents('php://input', false, null, 0, 8193);
if ($raw === false || strlen($raw) > 8192) respond(413,['error'=>'Request too large']);
try {
    $input = json_decode($raw,true,32,JSON_THROW_ON_ERROR);
    if (!is_array($input)) respond(422,['error'=>'Invalid data']);
    function field(array $input,string $key,int $max,bool $required=true): string {
        $v=$input[$key]??'';
        if(!is_string($v))respond(422,['error'=>"Invalid $key"]);
        $v=trim($v);
        if(($required&&$v==='')||mb_strlen($v)>$max||preg_match('/[\x00-\x1F\x7F]/u',$v))respond(422,['error'=>"Invalid $key"]);
        return $v;
    }
    $id=field($input,'request_id',36);
    if(!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i',$id))respond(422,['error'=>'Invalid request ID']);
    $tour=field($input,'tour',200);$hotel=field($input,'hotel',80);
    $catalog=json_decode(file_get_contents(__DIR__.'/../master/booking-options.json'),true,32,JSON_THROW_ON_ERROR);
    $options=[];foreach($catalog['groups'] as $group)$options=array_merge($options,$group['options']);
    if(!in_array($tour,$options,true)||!in_array($hotel,$catalog['hotels'],true))respond(422,['error'=>'Unknown booking option']);
    $name=field($input,'name',120);$phone=field($input,'phone',25);
    if(!preg_match('/^\+?[0-9 ()-]{7,25}$/',$phone)||strlen(preg_replace('/\D/','',$phone))<7)respond(422,['error'=>'Invalid phone']);
    $date=field($input,'date',10,false);$pickup=field($input,'pickup',200,false);
    if($date!==''&&(!preg_match('/^\d{4}-\d{2}-\d{2}$/',$date)||!checkdate((int)substr($date,5,2),(int)substr($date,8,2),(int)substr($date,0,4))))respond(422,['error'=>'Invalid travel date']);
    $count=$input['travellers']??0;if(!is_int($count)||$count<1||$count>1000)respond(422,['error'=>'Invalid traveller count']);
    $hash=hash('sha256',json_encode([$tour,$name,$phone,$date,$count,$hotel,$pickup],JSON_UNESCAPED_UNICODE));
    // Reuse the server's existing Punya PDO helper when available.
    $helper=__DIR__.'/../database/connection.php';
    if(is_file($helper)){
        require_once $helper;
        $db=punya_database_connection();
        if(!$db instanceof PDO) throw new RuntimeException('Invalid database connection');
        $db->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);
        $db->setAttribute(PDO::ATTR_EMULATE_PREPARES,false);
        $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE,PDO::FETCH_ASSOC);
    }else{
        $path=getenv('PUNYA_DB_CONFIG') ?: dirname(rtrim($_SERVER['DOCUMENT_ROOT'],'/')).'/private/punya-db.php';
        if(!is_file($path)) throw new RuntimeException('Database configuration unavailable');
        $config=require $path;
        $db=new PDO($config['dsn'],$config['username'],$config['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
    }
    $db->beginTransaction();
    $ref='PY-'.strtoupper(bin2hex(random_bytes(8)));
    $stmt=$db->prepare("INSERT INTO punya_enquiries (request_id,reference,service_key,customer_name,customer_phone,travel_date,travellers,hotel_preference,pickup_location,payload_hash) VALUES (?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE request_id=request_id");
    $stmt->execute([$id,$ref,$tour,$name,$phone,$date?:null,$count,$hotel,$pickup,$hash]);
    $q=$db->prepare('SELECT id,reference,payload_hash FROM punya_enquiries WHERE request_id=? FOR UPDATE');$q->execute([$id]);$existing=$q->fetch();
    if(!$existing||!hash_equals($existing['payload_hash'],$hash)){$db->rollBack();respond(409,['error'=>'Request conflict']);}
    if($existing['reference']===$ref){$h=$db->prepare("INSERT INTO punya_status_history(enquiry_id,status) VALUES(?,'new')");$h->execute([$existing['id']]);}
    $db->commit();respond(201,['reference'=>$existing['reference'],'status'=>'received']);
} catch (JsonException $e) {respond(422,['error'=>'Invalid JSON']);}
catch (Throwable $e) {
    if(isset($db)&&$db->inTransaction())$db->rollBack();
    error_log('Punya enquiry failure: '.get_class($e));
    respond(503,['error'=>'Service temporarily unavailable']);
}
