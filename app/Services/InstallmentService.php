<?php

namespace App\Services;

use App\Models\Invoice;
use Carbon\CarbonInterface;
use DomainException;
use Illuminate\Support\Facades\DB;

class InstallmentService
{
    public function createPlan(Invoice $invoice, float $monthly, CarbonInterface $firstDue): void
    {
        $remaining = (int) round((float) $invoice->balance_amount * 100);
        $step = (int) round($monthly * 100);

        if ($remaining <= 0) {
            throw new DomainException('This invoice has no balance to schedule.');
        }
        if ($step <= 0 || (int) ceil($remaining / $step) > 240) {
            throw new DomainException('Monthly amount is too small (maximum 240 months).');
        }

        DB::transaction(function () use ($invoice, $monthly, $firstDue, $remaining, $step) {
            // The balance is already net of past payments, so rebuilding is safe
            $invoice->installments()->delete();

            $n = 0;
            while ($remaining > 0) {
                $amount = min($step, $remaining);
                $invoice->installments()->create([
                    'number' => ++$n,
                    'due_date' => $firstDue->copy()->addMonthsNoOverflow($n - 1),
                    'amount' => $amount / 100,
                ]);
                $remaining -= $amount;
            }

            $invoice->update(['monthly_amount' => $monthly]);
            $this->syncDueDate($invoice);
        });
    }

    /** Apply a payment to the oldest unpaid installments first. */
    public function allocate(Invoice $invoice, float $amount): void
    {
        $left = (int) round($amount * 100);

        foreach ($invoice->installments()->get() as $i) {
            if ($left <= 0) {
                break;
            }
            $paid = (int) round((float) $i->paid_amount * 100);
            $owed = (int) round((float) $i->amount * 100) - $paid;
            if ($owed <= 0) {
                continue;
            }
            $take = min($owed, $left);
            $i->update(['paid_amount' => ($paid + $take) / 100]);
            $left -= $take;
        }

        $this->syncDueDate($invoice);
    }

    /** invoices.due_date = next unpaid installment, so the loan list stays correct. */
    private function syncDueDate(Invoice $invoice): void
    {
        $next = $invoice->installments()->whereColumn('paid_amount', '<', 'amount')->first();
        $invoice->update(['due_date' => $next?->due_date]);
    }
}
