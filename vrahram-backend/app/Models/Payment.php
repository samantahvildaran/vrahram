<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class Payment extends Model {
    protected $fillable=['order_id','provider','status','amount','bank_order_id','ref_id','sale_reference_id','res_code','card_holder_pan','raw_response','paid_at'];
    protected function casts():array{return ['raw_response'=>'array','paid_at'=>'datetime'];}
    public function order():BelongsTo{return $this->belongsTo(Order::class);}
}
