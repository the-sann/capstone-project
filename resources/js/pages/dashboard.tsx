import { dashboard } from '@/routes';
import RevenueChart from '@/components/app/chart';
import { Button } from '@/components/ui/button';
import { Head, Link, usePage } from '@inertiajs/react';
import type { PageProps } from '@inertiajs/core';
import {
    ArrowRight,
    Boxes,
    CalendarX,
    CircleCheck,
    ClipboardList,
    PackageMinus,
    Plus,
    ShoppingCart,
    TrendingDown,
    TrendingUp,
    TriangleAlert,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import materials from '@/routes/materials';
import purchases from '@/routes/purchases';
import stock from '@/routes/stock';

interface RevenueRange {
    labels: string[];
    values: number[];
}
interface Metric {
    value: number;
    change: number;
    trend: 'up' | 'down';
}

interface DashboardProps extends PageProps {
    translations: { welcome: string; dashboard: string };
    profit: { revenue: Metric; profit: Metric; expenses: Metric };
    revenueRanges: { '6m': RevenueRange; '12m': RevenueRange };
    stats: {
        low_stock: number;
        expiring: number;
        expired: number;
        draft_purchases: number;
        stock_value: number;
    };
}

const money = (n: number) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(n);

/* ---------- Finance card ---------- */
function MetricCard({
    label,
    metric,
    icon: Icon,
    invert = false,
    href,
}: {
    label: string;
    metric: Metric;
    icon: LucideIcon;
    invert?: boolean; // up is bad (expenses)
    href?: string;
}) {
    const isUp = metric.trend === 'up';
    const isGood = invert ? !isUp : isUp;
    const TrendIcon = isUp ? TrendingUp : TrendingDown;
    const negative = metric.value < 0;

    const body = (
        <div
            className={`rounded-xl border bg-card p-5 transition ${
                href ? 'hover:border-primary/50 hover:shadow-md' : ''
            }`}
        >
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                    {label}
                </p>
                <div className="rounded-lg bg-muted p-2">
                    <Icon className="size-4 text-muted-foreground" />
                </div>
            </div>

            <p
                className={`mt-3 text-3xl font-semibold tracking-tight ${
                    negative ? 'text-destructive' : ''
                }`}
            >
                {money(metric.value)}
            </p>

            <div className="mt-3 flex items-center gap-2 text-xs">
                <span
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium ${
                        isGood
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                            : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400'
                    }`}
                >
                    <TrendIcon className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">
                        {isUp ? 'Increase' : 'Decrease'}:{' '}
                    </span>
                    {metric.change.toFixed(1)}%
                </span>
                <span className="text-muted-foreground">vs last month</span>
            </div>
        </div>
    );

    return href ? <Link href={href}>{body}</Link> : body;
}

/* ---------- Attention row ---------- */
function AlertRow({
    label,
    count,
    icon: Icon,
    href,
}: {
    label: string;
    count: number;
    icon: LucideIcon;
    href: string;
}) {
    const active = count > 0;

    return (
        <Link
            href={href}
            className="group flex items-center gap-3 rounded-lg border p-3 transition hover:bg-muted/50"
        >
            <div
                className={`rounded-lg p-2 ${
                    active
                        ? 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
                        : 'bg-muted text-muted-foreground'
                }`}
            >
                <Icon className="size-4" />
            </div>
            <span className="flex-1 text-sm">{label}</span>
            <span
                className={`min-w-7 rounded-full px-2 py-0.5 text-center text-xs font-semibold ${
                    active
                        ? 'bg-red-600 text-white'
                        : 'bg-muted text-muted-foreground'
                }`}
            >
                {count}
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
    );
}

export default function Dashboard() {
    const { translations, revenueRanges, stats, profit } =
        usePage<DashboardProps>().props;

    const alertTotal = stats.low_stock + stats.expiring + stats.expired;

    const today = new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date());

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4">
                {/* Header */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {translations.welcome}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {translations.dashboard} · {today}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="outline">
                            <Link href={stock.out()}>
                                <PackageMinus className="mr-1.5 size-4" />
                                Stock out
                            </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                            <Link href={materials.create()}>
                                <Plus className="mr-1.5 size-4" />
                                Add material
                            </Link>
                        </Button>
                        <Button asChild size="sm">
                            <Link href={purchases.create()}>
                                <ShoppingCart className="mr-1.5 size-4" />
                                New purchase
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Finance */}
                <div className="grid gap-4 md:grid-cols-3">
                    <MetricCard
                        label="Revenue this month"
                        metric={profit.revenue}
                        icon={Wallet}
                    />
                    <MetricCard
                        label="Purchases this month"
                        metric={profit.expenses}
                        icon={ShoppingCart}
                        invert
                        href={purchases.index().url}
                    />
                    <MetricCard
                        label="Estimated profit"
                        metric={profit.profit}
                        icon={TrendingUp}
                    />
                </div>

                {/* Chart + attention */}
                <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
                    <div className="lg:col-span-2">
                        <RevenueChart revenueRanges={revenueRanges} />
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="rounded-xl border bg-card p-5">
                            <div className="flex items-center justify-between">
                                <h2 className="font-semibold">
                                    Needs attention
                                </h2>
                                {alertTotal === 0 && (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        <CircleCheck className="size-4" />
                                        All clear
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex flex-col gap-2">
                                <AlertRow
                                    label="Low stock"
                                    count={stats.low_stock}
                                    icon={TriangleAlert}
                                    href={stock.low().url}
                                />
                                <AlertRow
                                    label="Expiring in 30 days"
                                    count={stats.expiring}
                                    icon={CalendarX}
                                    href={stock.expiry().url}
                                />
                                <AlertRow
                                    label="Expired, still in stock"
                                    count={stats.expired}
                                    icon={CalendarX}
                                    href={stock.expiry().url}
                                />
                                <AlertRow
                                    label="Draft purchases"
                                    count={stats.draft_purchases}
                                    icon={ClipboardList}
                                    href={purchases.index().url}
                                />
                            </div>
                        </div>

                        <Link
                            href={stock.index()}
                            className="group rounded-xl border bg-card p-5 transition hover:border-primary/50 hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">
                                    Inventory value
                                </p>
                                <div className="rounded-lg bg-muted p-2">
                                    <Boxes className="size-4 text-muted-foreground" />
                                </div>
                            </div>
                            <p className="mt-3 text-2xl font-semibold tracking-tight">
                                {money(stats.stock_value)}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                Stock on hand at unit cost
                                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                            </p>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
