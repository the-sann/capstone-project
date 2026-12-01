import { Head, Link } from '@inertiajs/react';
import {
    Banknote,
    CalendarDays,
    ClipboardList,
    Eye,
    MapPin,
    Pencil,
    Phone,
    Plus,
    Stethoscope,
    Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import invoices from '@/routes/invoices';
import patients from '@/routes/patients';
import treatmentsCase from '@/routes/treatments-case';
import { Patient } from '@/types/app/types';

interface PatientSummary {
    total_appointments: number;
    open_appointments: number;
    closed_appointments: number;
    total_treatment_cases: number;
    ongoing_cases: number;
    completed_cases: number;
    cancelled_cases: number;
    total_cost: number;
    outstanding_balance: number;
}

type TreatmentItem = {
    id: number;
    tooth_number: string | null;
    status: string;
    treatment_service?: { name: string } | null;
};

type PatientTreatmentCase = {
    id: number;
    case_id: string;
    created_at: string;
    diagnosis: string | null;
    total_amount: number;
    balance_amount: number;
    status: string;
    dentist?: { name: string } | null;
    invoice?: { id: number } | null;
    items: TreatmentItem[];
};

interface Props {
    patient: Patient & {
        appointments: {
            id: number;
            appointment_date: string;
            status: string;
            dentist?: { name: string } | null;
        }[];
        treatment_cases: PatientTreatmentCase[];
    };
    summary: PatientSummary;
}

const money = (v: number | string) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Number(v));

const fmtDate = (d: string) =>
    new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(d));

const label = (s: string) =>
    s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const initials = (name: string) =>
    name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

const statusStyle = (s: string) =>
    ({
        completed:
            'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-300',
        closed: 'bg-muted text-muted-foreground ring-border',
        open: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950 dark:text-blue-300',
        ongoing:
            'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950 dark:text-blue-300',
        in_progress:
            'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950 dark:text-amber-300',
        pending: 'bg-muted text-muted-foreground ring-border',
        cancelled:
            'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950 dark:text-red-300',
    })[s] ?? 'bg-muted text-muted-foreground ring-border';

function StatusPill({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyle(status)}`}
        >
            {label(status)}
        </span>
    );
}

function Stat({
    title,
    value,
    hint,
    icon: Icon,
    danger,
}: {
    title: string;
    value: string | number;
    hint: string;
    icon: typeof Banknote;
    danger?: boolean;
}) {
    return (
        <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{title}</p>
                <div className="rounded-lg bg-muted p-2">
                    <Icon className="size-4 text-muted-foreground" />
                </div>
            </div>
            <p
                className={`mt-3 text-2xl font-semibold tracking-tight ${
                    danger ? 'text-destructive' : ''
                }`}
            >
                {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
    );
}

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-xl border bg-card">
            <div className="border-b p-5">
                <h2 className="font-semibold">{title}</h2>
                {description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            <div className="p-5">{children}</div>
        </div>
    );
}

function Empty({ text }: { text: string }) {
    return (
        <p className="py-6 text-center text-sm text-muted-foreground">{text}</p>
    );
}

export default function Show({ patient, summary }: Props) {
    const cases = [...patient.treatment_cases].sort(
        (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

    const history = cases.flatMap((c) =>
        c.items.map((item) => ({
            ...item,
            caseId: c.case_id,
            caseRecordId: c.id,
            date: c.created_at,
        })),
    );

    const casesWithInvoice = cases.filter((c) => c.invoice);

    return (
        <>
            <Head title={`Patient - ${patient.name}`} />

            <div className="flex flex-col gap-6 p-4">
                {/* Profile header */}
                <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
                            {initials(patient.name)}
                        </div>
                        <div className="min-w-0">
                            <h1 className="truncate text-2xl font-semibold tracking-tight">
                                {patient.name}
                            </h1>
                            <p className="font-mono text-sm text-muted-foreground">
                                {patient.patient_id}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                {patient.phone && (
                                    <span className="flex items-center gap-1.5">
                                        <Phone className="size-3.5" />
                                        {patient.phone}
                                    </span>
                                )}
                                {patient.age != null && (
                                    <span>{patient.age} yrs</span>
                                )}
                                {patient.gender && (
                                    <span className="capitalize">
                                        {patient.gender}
                                    </span>
                                )}
                                {patient.address && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="size-3.5" />
                                        {patient.address}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link href={patients.edit(patient.id)}>
                                <Pencil className="mr-2 size-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={treatmentsCase.create()}>
                                <Plus className="mr-2 size-4" />
                                Treatment case
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Stat
                        title="Appointments"
                        value={summary.total_appointments}
                        hint={`${summary.open_appointments} open · ${summary.closed_appointments} closed`}
                        icon={CalendarDays}
                    />
                    <Stat
                        title="Treatment cases"
                        value={summary.total_treatment_cases}
                        hint={`${summary.ongoing_cases} ongoing · ${summary.completed_cases} completed · ${summary.cancelled_cases} cancelled`}
                        icon={ClipboardList}
                    />
                    <Stat
                        title="Total cost"
                        value={money(summary.total_cost)}
                        hint="All treatment cost"
                        icon={Banknote}
                    />
                    <Stat
                        title="Outstanding balance"
                        value={money(summary.outstanding_balance)}
                        hint={
                            summary.outstanding_balance > 0
                                ? 'Remaining amount to pay'
                                : 'Nothing owed'
                        }
                        icon={Wallet}
                        danger={summary.outstanding_balance > 0}
                    />
                </div>

                <Tabs defaultValue="overview">
                    <TabsList variant="line">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="cases">
                            Cases ({cases.length})
                        </TabsTrigger>
                        <TabsTrigger value="appointments">
                            Appointments ({patient.appointments.length})
                        </TabsTrigger>
                        <TabsTrigger value="invoices">
                            Invoices ({casesWithInvoice.length})
                        </TabsTrigger>
                    </TabsList>

                    {/* Overview: treatment timeline */}
                    <TabsContent value="overview" className="mt-4">
                        <Section
                            title="Treatment history"
                            description="Every treatment recorded for this patient, newest first."
                        >
                            {history.length === 0 ? (
                                <Empty text="No treatment history found." />
                            ) : (
                                <ol className="relative ml-3 border-l">
                                    {history.map((item) => (
                                        <li
                                            key={item.id}
                                            className="mb-6 ml-6 last:mb-0"
                                        >
                                            <span className="absolute -left-3.5 flex size-7 items-center justify-center rounded-full border bg-background">
                                                <Stethoscope className="size-3.5 text-muted-foreground" />
                                            </span>
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <p className="font-medium">
                                                        {item.treatment_service
                                                            ?.name ??
                                                            'Treatment item'}
                                                    </p>
                                                    <p className="mt-0.5 text-sm text-muted-foreground">
                                                        {item.caseId}
                                                        {item.tooth_number &&
                                                            ` · Tooth ${item.tooth_number}`}
                                                        {` · ${fmtDate(item.date)}`}
                                                    </p>
                                                    <div className="mt-2">
                                                        <StatusPill
                                                            status={item.status}
                                                        />
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={treatmentsCase.show(
                                                            item.caseRecordId,
                                                        )}
                                                    >
                                                        <Eye className="mr-2 size-4" />
                                                        View case
                                                    </Link>
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </Section>
                    </TabsContent>

                    {/* Cases */}
                    <TabsContent value="cases" className="mt-4">
                        <Section title="Treatment cases">
                            {cases.length === 0 ? (
                                <Empty text="No treatment cases found." />
                            ) : (
                                <div className="grid gap-3 md:grid-cols-2">
                                    {cases.map((c) => {
                                        const paid =
                                            Number(c.total_amount) -
                                            Number(c.balance_amount);
                                        const pct =
                                            Number(c.total_amount) > 0
                                                ? Math.min(
                                                      100,
                                                      (paid /
                                                          Number(
                                                              c.total_amount,
                                                          )) *
                                                          100,
                                                  )
                                                : 0;
                                        return (
                                            <Link
                                                key={c.id}
                                                href={treatmentsCase.show(c.id)}
                                                className="rounded-lg border p-4 transition hover:border-primary/50 hover:shadow-sm"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="font-medium">
                                                            {c.case_id}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {fmtDate(
                                                                c.created_at,
                                                            )}
                                                            {c.dentist &&
                                                                ` · Dr. ${c.dentist.name}`}
                                                        </p>
                                                    </div>
                                                    <StatusPill
                                                        status={c.status}
                                                    />
                                                </div>
                                                <p className="mt-2 line-clamp-1 text-sm text-muted-foreground">
                                                    {c.diagnosis || 'No diagnosis'}
                                                </p>
                                                <div className="mt-3 flex items-baseline justify-between text-sm">
                                                    <span className="font-medium">
                                                        {money(c.total_amount)}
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
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </Section>
                    </TabsContent>

                    {/* Appointments */}
                    <TabsContent value="appointments" className="mt-4">
                        <Section title="Appointment history">
                            {patient.appointments.length === 0 ? (
                                <Empty text="No appointments found." />
                            ) : (
                                <div className="divide-y">
                                    {patient.appointments.map((a) => (
                                        <div
                                            key={a.id}
                                            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-lg bg-muted p-2">
                                                    <CalendarDays className="size-4 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">
                                                        {fmtDate(
                                                            a.appointment_date,
                                                        )}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Dr.{' '}
                                                        {a.dentist?.name ??
                                                            'Not assigned'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <StatusPill status={a.status} />
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/appointments/${a.id}`}
                                                    >
                                                        <Eye className="mr-2 size-4" />
                                                        View
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Section>
                    </TabsContent>

                    {/* Invoices */}
                    <TabsContent value="invoices" className="mt-4">
                        <Section title="Invoices">
                            {casesWithInvoice.length === 0 ? (
                                <Empty text="No invoices found." />
                            ) : (
                                <div className="divide-y">
                                    {casesWithInvoice.map((c) => {
                                        const owed =
                                            Number(c.balance_amount) > 0;
                                        return (
                                            <div
                                                key={c.invoice!.id}
                                                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                            >
                                                <div>
                                                    <p className="font-medium">
                                                        Invoice for {c.case_id}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {c.diagnosis ||
                                                            'Treatment case'}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="font-medium">
                                                            {money(
                                                                c.total_amount,
                                                            )}
                                                        </p>
                                                        <Badge
                                                            variant={
                                                                owed
                                                                    ? 'destructive'
                                                                    : 'secondary'
                                                            }
                                                        >
                                                            {owed
                                                                ? `${money(c.balance_amount)} due`
                                                                : 'Paid'}
                                                        </Badge>
                                                    </div>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={invoices.show(
                                                                c.invoice!.id,
                                                            )}
                                                        >
                                                            <Eye className="mr-2 size-4" />
                                                            View
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </Section>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        { title: 'Patients', href: patients.index() },
        { title: 'Patient Details', href: '#' },
    ],
};