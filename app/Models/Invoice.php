<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    protected $fillable = [
        'invoice_id',
        'treatment_case_id',
        'subtotal',
        'discount',
        'total_amount',
        'paid_amount',
        'balance_amount',
        'status',
        'due_date',
        'monthly_amount',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'discount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'balance_amount' => 'decimal:2',
        'due_date' => 'date'
    ];
    public function installments(): HasMany
    {
        return $this->hasMany(InvoiceInstallment::class)->orderBy('number');
    }
    public function treatmentCase(): BelongsTo
    {
        return $this->belongsTo(TreatmentCase::class, 'treatment_case_id');
    }
    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }
    public function payments()
    {
        return $this->hasMany(Payment::class, 'invoice_id');
    }
}
