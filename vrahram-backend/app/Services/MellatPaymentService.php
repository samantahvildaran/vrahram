<?php
namespace App\Services;
use Illuminate\Support\Facades\Http;
use RuntimeException;
class MellatPaymentService {
    public function testMode():bool{return (bool)SettingService::get('payment.mellat.test_mode',true);}
    public function gatewayUrl():string{return (string)SettingService::get('payment.mellat.gateway_url','https://bpm.shaparak.ir/pgwchannel/startpay.mellat');}
    public function pay(int $orderId,int $amount,string $callback,string $mobile):string{
        $result=$this->call('bpPayRequest',['terminalId'=>$this->terminal(),'userName'=>$this->username(),'userPassword'=>$this->password(),'orderId'=>$orderId,'amount'=>$amount,'localDate'=>now()->format('Ymd'),'localTime'=>now()->format('His'),'additionalData'=>'Vrahram order '.$orderId,'callBackUrl'=>$callback,'payerId'=>'0','mobileNo'=>preg_replace('/^0/','98',$mobile)]);
        [$code,$refId]=array_pad(explode(',',trim($result),2),2,null);if($code!=='0'||!$refId)throw new RuntimeException('درخواست پرداخت بانک ملت ناموفق بود. کد: '.$code);return $refId;
    }
    public function verify(int $orderId,string $saleReferenceId):bool{return in_array(trim($this->call('bpVerifyRequest',$this->transactionParams($orderId,$saleReferenceId))),['0','43'],true);}
    public function settle(int $orderId,string $saleReferenceId):bool{return in_array(trim($this->call('bpSettleRequest',$this->transactionParams($orderId,$saleReferenceId))),['0','45'],true);}
    private function transactionParams(int $orderId,string $saleReferenceId):array{return ['terminalId'=>$this->terminal(),'userName'=>$this->username(),'userPassword'=>$this->password(),'orderId'=>$orderId,'saleOrderId'=>$orderId,'saleReferenceId'=>$saleReferenceId];}
    private function terminal():int{$value=(int)SettingService::get('payment.mellat.terminal_id',0);if(!$value)throw new RuntimeException('شماره پایانه بانک ملت تنظیم نشده است.');return $value;}
    private function username():string{$value=(string)SettingService::get('payment.mellat.username','');if(!$value)throw new RuntimeException('نام کاربری بانک ملت تنظیم نشده است.');return $value;}
    private function password():string{$value=(string)SettingService::get('payment.mellat.password','');if(!$value)throw new RuntimeException('رمز بانک ملت تنظیم نشده است.');return $value;}
    private function call(string $method,array $params):string{
        $endpoint=preg_replace('/\?wsdl$/i','',(string)SettingService::get('payment.mellat.wsdl_url','https://bpm.shaparak.ir/pgwchannel/services/pgw?wsdl'));
        $fields='';foreach($params as $key=>$value)$fields.='<ns1:'.$key.'>'.htmlspecialchars((string)$value,ENT_XML1).'</ns1:'.$key.'>';
        $xml='<?xml version="1.0" encoding="utf-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns1="http://interfaces.core.sw.bps.com/"><soapenv:Body><ns1:'.$method.'>'.$fields.'</ns1:'.$method.'></soapenv:Body></soapenv:Envelope>';
        $response=Http::timeout(25)->withHeaders(['Content-Type'=>'text/xml; charset=utf-8','SOAPAction'=>''])->withBody($xml,'text/xml')->post($endpoint);$response->throw();
        $body=$response->body();if(!preg_match('/<(?:\w+:)?return[^>]*>(.*?)<\/(?:\w+:)?return>/s',$body,$match))throw new RuntimeException('پاسخ درگاه بانک ملت معتبر نیست.');return html_entity_decode(trim($match[1]),ENT_QUOTES|ENT_XML1);
    }
}
