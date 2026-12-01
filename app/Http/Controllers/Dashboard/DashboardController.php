<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\PurchaseStatus;
use App\Http\Controllers\Controller;
use App\Models\Material;
use App\Models\MaterialBatch;
use App\Models\Payment;
use App\Models\Purchase;
use Carbon\Carbon;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\CarbonInterface;


class DashboardController extends Controller
{


    public function index()
    {
        $revenueRanges = [
            '6m' => $this->getMonthlyRevenue(6),
            '12m' => $this->getMonthlyRevenue(12),
        ];

        return Inertia::render('dashboard', [
            'revenueRanges' => $revenueRanges,
            'stats' => [
                'low_stock' => Material::active()->lowStock()->count(),
                'expiring' => MaterialBatch::expiringWithin(30)->count(),
                'expired' => MaterialBatch::expired()->count(),
                'draft_purchases' => Purchase::where('status', PurchaseStatus::Draft)->count(),
                'stock_value' => (float) Material::active()->sum(DB::raw('current_stock * unit_cost')),

            ],
            'profit' => $this->profitComparison(),
        ]);
    }
    private function profitComparison(): array
    {
        $thisMonth = $this->periodTotals(now()->startOfMonth(), now()->endOfMonth());
        $lastMonth = $this->periodTotals(
            now()->subMonthNoOverflow()->startOfMonth(),
            now()->subMonthNoOverflow()->endOfMonth(),
        );

        return [
            'revenue' => $this->compare($thisMonth['revenue'], $lastMonth['revenue']),
            'profit' => $this->compare($thisMonth['profit'], $lastMonth['profit']),
            'expenses' => $this->compare($thisMonth['expenses'], $lastMonth['expenses']),
        ];
    }

    private function periodTotals(CarbonInterface $start, CarbonInterface $end): array
    {
        $revenue = (float) Payment::whereBetween('paid_at', [$start, $end])->sum('amount');

        $expenses = (float) Purchase::where('status', PurchaseStatus::Received)
            ->whereBetween('purchase_date', [$start->toDateString(), $end->toDateString()])
            ->sum('total_amount');

        return [
            'revenue' => $revenue,
            'expenses' => $expenses,
            'profit' => $revenue - $expenses,
        ];
    }

    private function compare(float $current, float $previous): array
    {
        $change = $previous == 0.0
            ? ($current == 0.0 ? 0.0 : 100.0)
            : (($current - $previous) / abs($previous)) * 100;

        return [
            'value' => round($current, 2),
            'change' => round(abs($change), 2),
            'trend' => $current >= $previous ? 'up' : 'down',
        ];
    }
    private function getMonthlyRevenue(int $months): array
    {
        $now = now();

        $startDate = $now->copy()
            ->startOfMonth()
            ->subMonths($months - 1);

        $endDate = $now->copy()->endOfMonth();

        // Get actual payments received during this period.
        $payments = Payment::query()
            ->whereBetween('paid_at', [
                $startDate,
                $endDate,
            ])
            ->get(['amount', 'paid_at']);

        // Group payments by year and month.
        $monthlyTotals = $payments
            ->groupBy(function ($payment) {
                return Carbon::parse($payment->paid_at)
                    ->format('Y-m');
            })
            ->map(function ($monthPayments) {
                return (float) $monthPayments->sum('amount');
            });

        // Generate all months, including zero-revenue months.
        $labels = [];
        $values = [];

        for ($i = 0; $i < $months; $i++) {
            $month = $startDate->copy()->addMonths($i);

            $monthKey = $month->format('Y-m');

            $labels[] = $month->format('M');

            $values[] = round(
                (float) $monthlyTotals->get($monthKey, 0),
                2
            );
        }

        return [
            'labels' => $labels,
            'values' => $values,
        ];
    }
}
