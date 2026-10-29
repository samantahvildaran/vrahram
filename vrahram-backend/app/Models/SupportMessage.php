<?php
namespace App\Models;use Illuminate\Database\Eloquent\Model;
class SupportMessage extends Model{public $timestamps=false;protected $fillable=['support_request_id','user_id','customer_id','body','sent_at'];protected function casts():array{return['sent_at'=>'datetime'];}}
