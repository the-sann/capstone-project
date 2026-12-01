import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    CreditCard,
    Eye,
    Filter,
    Search,
    Users,
    Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import invoices from '@/routes/invoices';

type LoanStatus = 'Active' | 'Overdue' | 'Paid';

interface Loan {
    pk: number;
    id: string;
    patient: string;
    patientId: string;
    invoice: string;
    dueDate: string;
    total: number;
    paid: number;
    balance: number;
    status: LoanStatus;
}

interface Props {
    loans: {
        data: Loan[];
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: { search?: string; status?: string };
    summary: {
        outstanding: number;
        repaid: number;
        active: number;
        overdue: number;
    };
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);

const statusStyles: Record<LoanStatus, string> = {
    Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Overdue: 'bg-red-50 text-red-700 ring-red-600/20',
    Paid: 'bg-gray-100 text-gray-600 ring-gray-500/20',
};

export default function Index({ loans, filters, summary }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const apply = (params: Record<string, string | undefined>) =>
        router.get(
            '/patient-loans',
            { ...filters, ...params },
            { preserveState: true, replace: true },
        );

    useEffect(() => {
        if (search === (filters.search ?? '')) return;
        const t = setTimeout(() => apply({ search: search || undefined }), 300);
        return () => clearTimeout(t);
    }, [search]);

    const summaryCards = [
        {
            title: 'Total Outstanding',
            value: formatCurrency(summary.outstanding),
            description: 'Remaining patient balances',
            icon: Wallet,
        },
        {
            title: 'Total Repaid',
            value: formatCurrency(summary.repaid),
            description: 'Paid on unsettled invoices',
            icon: CreditCard,
        },
        {
            title: 'Active Loans',
            value: String(summary.active),
            description: 'Currently unpaid',
            icon: Users,
        },
        {
            title: 'Overdue Loans',
            value: String(summary.overdue),
            description: 'Require follow-up',
            icon: AlertCircle,
        },
    ];

    return (
        <>
            <Head title="Patient Loans" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Patient Loans
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Unpaid invoice balances. Open an invoice to record a
                        payment.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {summaryCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.title}
                                className="rounded-xl border bg-card p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-muted-foreground">
                                        {card.title}
                                    </p>
                                    <div className="rounded-lg bg-muted p-2">
                                        <Icon className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                </div>
                                <p className="mt-3 text-2xl font-semibold tracking-tight">
                                    {card.value}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {card.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">Loan Records</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                View and track patient repayment records.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Search patient or invoice..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-10 w-full rounded-lg border bg-background pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-ring sm:w-64"
                                />
                            </div>

                            <div className="relative">
                                <Filter className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <select
                                    value={filters.status ?? 'All'}
                                    onChange={(e) =>
                                        apply({
                                            status:
                                                e.target.value === 'All'
                                                    ? undefined
                                                    : e.target.value,
                                        })
                                    }
                                    className="h-10 w-full appearance-none rounded-lg border bg-background pr-8 pl-9 text-sm outline-none focus:ring-2 focus:ring-ring sm:w-36"
                                >
                                    <option value="All">All Status</option>
                                    <option value="Active">Active</option>
                                    <option value="Overdue">Overdue</option>
                                    <option value="Paid">Paid</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3 font-medium">
                                        Loan / Patient
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Invoice
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Total
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Paid
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Balance
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Due Date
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
                                {loans.data.map((loan) => (
                                    <tr
                                        key={loan.pk}
                                        className="transition hover:bg-muted/30"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {loan.patient}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {loan.id} · {loan.patientId}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {loan.invoice}
                                        </td>
                                        <td className="px-5 py-4 font-medium">
                                            {formatCurrency(loan.total)}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatCurrency(loan.paid)}
                                        </td>
                                        <td className="px-5 py-4 font-semibold">
                                            {formatCurrency(loan.balance)}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {loan.dueDate}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[loan.status]}`}
                                            >
                                                {loan.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={invoices.show(
                                                        loan.pk,
                                                    )}
                                                    title={
                                                        loan.balance > 0
                                                            ? 'View / record payment'
                                                            : 'View'
                                                    }
                                                    className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {loans.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-5 py-12 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-2">
                                                <Search className="h-8 w-8 text-muted-foreground" />
                                                <p className="font-medium">
                                                    No loans found
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Try changing your search or
                                                    filter.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing {loans.data.length} of {loans.total} records
                        </p>
                        <div className="flex flex-wrap gap-1">
                            {loans.links.map((l, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    disabled={!l.url}
                                    onClick={() =>
                                        l.url &&
                                        router.get(
                                            l.url,
                                            {},
                                            { preserveState: true },
                                        )
                                    }
                                    className={`rounded-md border px-3 py-1.5 text-xs ${
                                        l.active
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-muted'
                                    } disabled:opacity-50`}
                                    dangerouslySetInnerHTML={{
                                        __html: l.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
