<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VerificationLog extends Model
{
    public $timestamps=false;
    protected $fillable=['serial_id','token_hash','serial_number','result','ip_address','user_agent','request_fingerprint','verified_at'];
    protected function casts(): array { return ['verified_at'=>'datetime']; }
    public function serial(): BelongsTo { return $this->belongsTo(Serial::class); }
}
