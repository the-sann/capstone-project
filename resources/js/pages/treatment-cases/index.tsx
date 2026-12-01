import { Head, Link, router } from '@inertiajs/react';
import {
    CircleCheck,
    ClipboardList,
    Eye,
    Plus,
    Search,
    Stethoscope,
    Wallet,
    Activity,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import treatmentCaseRoutes from '@/routes/treatments-case';

type Status = 'ongoing' | 'completed' | 'cancelled';

type TreatmentCase = {
    id: number;
    case_id: string;
    patient: { id: number; name: string; patient_id?: string };
    dentist: { id: number; name: string };
    diagnosis: string | null;
    status: Status;
    total_amount: number | string;
    paid_amount: number | string;
    balance_amount: number | string;
    created_at: string;
};

type PaginationLink = { url: string | null; label: string; active: boolean };

type Props = {
    cases: {
        data: TreatmentCase[];
        current_page: number;
        last_page: number;
        total: number;
        links: PaginationLink[];
    };
    filters: { status: string | null; search: string | null };
    summary: {
        all: number;
        ongoing: number;
        completed: number;
        cancelled: number;
        outstanding: number;
    };
};

const money = (v: number | string) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Number(v));

const date = (d: string) =>
    new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(d));

const statusStyle: Record<Status, string> = {
    ongoing:
        'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950 dark:text-blue-300',
    completed:
        'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-300',
    cancelled:
        'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950 dark:text-red-300',
};

const initials = (name: string) =>
    name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

export default function TreatmentCaseIndex({ cases, filters, summary }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const apply = (params: Record<string, string | undefined>) =>
        router.get(
            treatmentCaseRoutes.index().url,
            { ...filters, ...params },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    useEffect(() => {
        if (search === (filters.search ?? '')) return;
        const t = setTimeout(() => apply({ search: search || undefined }), 300);
        return () => clearTimeout(t);
    }, [search]);

    const tabs: { key: string | undefined; label: string; count: number }[] = [
        { key: undefined, label: 'All', count: summary.all },
        { key: 'ongoing', label: 'Ongoing', count: summary.ongoing },
        { key: 'completed', label: 'Completed', count: summary.completed },
        { key: 'cancelled', label: 'Cancelled', count: summary.cancelled },
    ];

    const cards = [
        {
            title: 'Total cases',
            value: String(summary.all),
            icon: ClipboardList,
        },
        { title: 'Ongoing', value: String(summary.ongoing), icon: Activity },
        {
            title: 'Completed',
            value: String(summary.completed),
            icon: CircleCheck,
        },
        {
            title: 'Outstanding balance',
            value: money(summary.outstanding),
            icon: Wallet,
        },
    ];

    return (
        <>
            <Head title="Treatment Cases" />

            <div className="flex flex-col gap-5 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Treatment Cases
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Track each patient's treatment plan, progress and
                            payments.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={treatmentCaseRoutes.create()}>
                            <Plus className="mr-2 size-4" /> New Treatment Case
                        </Link>
                    </Button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((c) => {
                        const Icon = c.icon;
                        return (
                            <div
                                key={c.title}
                                className="rounded-xl border bg-card p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-muted-foreground">
                                        {c.title}
                                    </p>
                                    <div className="rounded-lg bg-muted p-2">
                                        <Icon className="size-4 text-muted-foreground" />
                                    </div>
                                </div>
                                <p className="mt-3 text-2xl font-semibold tracking-tight">
                                    {c.value}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* List */}
                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                            {tabs.map((t) => {
                                const active =
                                    (filters.status ?? undefined) === t.key;
                                return (
                                    <button
                                        key={t.label}
                                        type="button"
                                        onClick={() => apply({ status: t.key })}
                                        className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-background shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {t.label}
                                        <span className="ml-1.5 text-xs text-muted-foreground">
                                            {t.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full lg:w-72">
                            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search patient, case or diagnosis"
                                className="pl-8"
                            />
                        </div>
                    </div>

                    {cases.data.length === 0 ? (
                        <div className="py-16 text-center">
                            <ClipboardList className="mx-auto size-8 text-muted-foreground" />
                            <p className="mt-2 font-medium">
                                No treatment cases found
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Try a different search or filter.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 text-left text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Patient
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Dentist
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Diagnosis
                                        </th>
                                        <th className="min-w-44 px-5 py-3 font-medium">
                                            Payment
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {cases.data.map((c) => {
                                        const total = Number(c.total_amount);
                                        const paid = Number(c.paid_amount);
                                        const pct =
                                            total > 0
                                                ? Math.min(
                                                      100,
                                                      (paid / total) * 100,
                                                  )
                                                : 0;

                                        return (
                                            <tr
                                                key={c.id}
                                                onClick={() =>
                                                    router.visit(
                                                        treatmentCaseRoutes.show(
                                                            c.id,
                                                        ).url,
                                                    )
                                                }
                                                className="cursor-pointer transition hover:bg-muted/40"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                                            {initials(
                                                                c.patient.name,
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">
                                                                {c.patient.name}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {c.case_id} ·{' '}
                                                                {date(
                                                                    c.created_at,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2 text-muted-foreground">
                                                        <Stethoscope className="size-4" />
                                                        Dr. {c.dentist.name}
                                                    </div>
                                                </td>

                                                <td className="max-w-56 px-5 py-4">
                                                    <span
                                                        className="block truncate"
                                                        title={
                                                            c.diagnosis ??
                                                            undefined
                                                        }
                                                    >
                                                        {c.diagnosis || '-'}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-baseline justify-between gap-2">
                                                        <span className="font-medium">
                                                            {money(total)}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {Number(
                                                                c.balance_amount,
                                                            ) > 0
                                                                ? `${money(c.balance_amount)} due`
                                                                : 'Paid'}
                                                        </span>
                                                    </div>
                                                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className={`h-full rounded-full ${
                                                                pct >= 100
                                                                    ? 'bg-emerald-500'
                                                                    : 'bg-primary'
                                                            }`}
                                                            style={{
                                                                width: `${pct}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${statusStyle[c.status]}`}
                                                    >
                                                        {c.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <Link
                                                            href={treatmentCaseRoutes.show(
                                                                c.id,
                                                            )}
                                                        >
                                                            <Eye className="mr-2 size-4" />{' '}
                                                            View
                                                        </Link>
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {cases.last_page > 1 && (
                        <div className="flex flex-col gap-2 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-muted-foreground">
                                Page {cases.current_page} of {cases.last_page} ·{' '}
                                {cases.total} cases
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {cases.links.map((l, i) => (
                                    <Button
                                        key={i}
                                        size="sm"
                                        variant={
                                            l.active ? 'default' : 'outline'
                                        }
                                        disabled={!l.url}
                                        onClick={() =>
                                            l.url &&
                                            router.get(
                                                l.url,
                                                {},
                                                {
                                                    preserveScroll: true,
                                                    preserveState: true,
                                                },
                                            )
                                        }
                                        dangerouslySetInnerHTML={{
                                            __html: l.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
