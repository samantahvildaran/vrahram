<?php
namespace App\Models;use Illuminate\Database\Eloquent\Model;use Illuminate\Database\Eloquent\SoftDeletes;
class SupportRequest extends Model{use SoftDeletes;protected $fillable=['customer_id','serial_id','assigned_to_user_id','subject','body','status','priority'];public function messages(){return $this->hasMany(SupportMessage::class);}public function customer(){return $this->belongsTo(VrahramCustomer::class,'customer_id');}}
