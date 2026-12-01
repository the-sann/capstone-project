import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import servicesTreatments from '@/routes/services-treatments';
import treatmentRoutes from '@/routes/treatments';
import { Treatment } from '@/types/app/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Clock, Plus, Search, Stethoscope } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Props {
    treatments: Treatment[];
}

type Sort = 'name' | 'price-asc' | 'price-desc' | 'duration';

const money = (v: number | string) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Number(v));

export default function Sevices({ treatments }: Props) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<string>('all');
    const [sort, setSort] = useState<Sort>('name');

    // Build tabs from the statuses that actually exist in the data
    const statuses = useMemo(
        () => Array.from(new Set(treatments.map((t) => String(t.status)))),
        [treatments],
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();

        return treatments
            .filter(
                (t) =>
                    (status === 'all' || String(t.status) === status) &&
                    (!q ||
                        t.name.toLowerCase().includes(q) ||
                        (t.description ?? '').toLowerCase().includes(q)),
            )
            .sort((a, b) => {
                switch (sort) {
                    case 'price-asc':
                        return Number(a.price) - Number(b.price);
                    case 'price-desc':
                        return Number(b.price) - Number(a.price);
                    case 'duration':
                        return Number(a.duration) - Number(b.duration);
                    default:
                        return a.name.localeCompare(b.name);
                }
            });
    }, [treatments, search, status, sort]);

    const countFor = (s: string) =>
        s === 'all'
            ? treatments.length
            : treatments.filter((t) => String(t.status) === s).length;

    return (
        <>
            <Head title="Treatment Services" />

            <div className="flex flex-col gap-5 p-4">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Treatment Services
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Services your clinic offers, with price and
                            duration.
                        </p>
                    </div>

                    {/* Change to your real create route */}
                    <Button asChild>
                        <Link href={treatmentRoutes.create()}>
                            <Plus className="mr-2 size-4" /> New service
                        </Link>
                    </Button>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                        {['all', ...statuses].map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setStatus(s)}
                                className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                                    status === s
                                        ? 'bg-background shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {s}
                                <span className="ml-1.5 text-xs text-muted-foreground">
                                    {countFor(s)}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative sm:w-72">
                            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search services..."
                                className="pl-8"
                            />
                        </div>

                        <Select
                            value={sort}
                            onValueChange={(v) => setSort(v as Sort)}
                        >
                            <SelectTrigger className="sm:w-44">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="name">Name (A-Z)</SelectItem>
                                <SelectItem value="price-asc">
                                    Price: low to high
                                </SelectItem>
                                <SelectItem value="price-desc">
                                    Price: high to low
                                </SelectItem>
                                <SelectItem value="duration">
                                    Shortest duration
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Grid */}
                {filtered.length === 0 ? (
                    <div className="rounded-xl border border-dashed py-16 text-center">
                        <Stethoscope className="mx-auto size-8 text-muted-foreground" />
                        <p className="mt-2 font-medium">No services found</p>
                        <p className="text-sm text-muted-foreground">
                            Try a different search or filter.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((t) => {
                            const available = String(t.status) === 'available';

                            return (
                                <Link
                                    key={t.id}
                                    href={treatmentRoutes.show(t.id).url}
                                    className="group flex flex-col rounded-xl border bg-card p-5 transition hover:border-primary/50 hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="rounded-lg bg-muted p-2.5">
                                            <Stethoscope className="size-5 text-muted-foreground" />
                                        </div>
                                        <Badge
                                            variant={
                                                available
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                            className="capitalize"
                                        >
                                            {t.status}
                                        </Badge>
                                    </div>

                                    <h2 className="mt-4 text-lg font-semibold">
                                        {t.name}
                                    </h2>
                                    <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
                                        {t.description || 'No description.'}
                                    </p>

                                    <div className="mt-5 flex items-end justify-between border-t pt-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Price
                                            </p>
                                            <p className="text-xl font-semibold">
                                                {money(t.price)}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                            <Clock className="size-4" />
                                            {t.duration} min
                                        </div>

                                        <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}

Sevices.layout = {
    breadcrumbs: [
        {
            title: 'Treatment',
            href: treatmentRoutes.index(),
        },
        {
            title: 'Treatment Services',
            href: servicesTreatments.index(),
        },
    ],
};
