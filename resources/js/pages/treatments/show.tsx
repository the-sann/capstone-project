import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock, Pencil, Stethoscope, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import servicesTreatments from '@/routes/services-treatments';
import treatments from '@/routes/treatments';
import { Treatment } from '@/types/app/types';

interface Props {
    treatment: Treatment;
}

const money = (v: number | string) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Number(v));

function Stat({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: React.ReactNode;
    icon: typeof Clock;
}) {
    return (
        <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{label}</p>
                <div className="rounded-lg bg-muted p-2">
                    <Icon className="size-4 text-muted-foreground" />
                </div>
            </div>
            <div className="mt-3 text-2xl font-semibold tracking-tight">
                {value}
            </div>
        </div>
    );
}

export default function Show({ treatment }: Props) {
    const available = String(treatment.status) === 'available';

    return (
        <>
            <Head title={`Treatment - ${treatment.name}`} />

            <div className="flex flex-col gap-5 p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Stethoscope className="size-7" />
                        </div>
                        <div className="min-w-0">
                            <h1 className="truncate text-2xl font-semibold tracking-tight">
                                {treatment.name}
                            </h1>
                            <span
                                className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
                                    available
                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-300'
                                        : 'bg-muted text-muted-foreground ring-border'
                                }`}
                            >
                                {treatment.status}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link href={servicesTreatments.index()}>
                                <ArrowLeft className="mr-2 size-4" />
                                Back
                            </Link>
                        </Button>
                        {/* Uncomment if you have an edit route
                        <Button asChild>
                            <Link href={treatments.edit(treatment.id)}>
                                <Pencil className="mr-2 size-4" />
                                Edit
                            </Link>
                        </Button>
                        */}
                    </div>
                </div>

                {/* Key facts */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <Stat
                        label="Price"
                        value={money(treatment.price)}
                        icon={Tag}
                    />
                    <Stat
                        label="Duration"
                        value={`${treatment.duration} min`}
                        icon={Clock}
                    />
                    <Stat
                        label="Availability"
                        value={
                            <span className="capitalize">
                                {treatment.status}
                            </span>
                        }
                        icon={Stethoscope}
                    />
                </div>

                {/* Description */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b p-5">
                        <h2 className="font-semibold">Description</h2>
                    </div>
                    <div className="p-5">
                        {treatment.description ? (
                            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                {treatment.description}
                            </p>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No description added for this service.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        { title: 'Treatment', href: treatments.index() },
        { title: 'Treatment Services', href: servicesTreatments.index() },
        { title: 'Show', href: '#' },
    ],
};
