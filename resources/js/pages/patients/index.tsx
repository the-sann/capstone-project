import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    Copy,
    Ellipsis,
    Eye,
    Pencil,
    Phone,
    Plus,
    Search,
    Trash2,
    UserRound,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ConfirmDialog from '@/components/app/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { PaginationIconsOnly } from '@/components/ui/pagination';
import patientRoutes from '@/routes/patients';
import treatmentsCase from '@/routes/treatments-case';
import { Patient } from '@/types/app/types';

interface PaginatedPatients {
    data: Patient[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface Props {
    patients: PaginatedPatients;
    filters: { search?: string };
}

const initials = (name: string) =>
    name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

export default function Index({ patients, filters }: Props) {
    const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');
    const [toDelete, setToDelete] = useState<Patient | null>(null);
    const [deleting, setDeleting] = useState(false);

    const go = (searchValue?: string) =>
        router.get(
            patientRoutes.index().url,
            { search: searchValue || undefined, per_page: patients.per_page },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    // Live search (debounced), no need to press Enter
    useEffect(() => {
        if (search === (filters.search ?? '')) return;
        const t = setTimeout(() => go(search.trim()), 350);
        return () => clearTimeout(t);
    }, [search]);

    const copyPhone = async (phone: string) => {
        await navigator.clipboard.writeText(phone);
        setCopiedPhone(phone);
        setTimeout(() => setCopiedPhone(null), 1500);
    };

    const confirmDelete = () => {
        if (!toDelete) return;
        router.delete(`/patients/${toDelete.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setToDelete(null);
            },
        });
    };

    return (
        <>
            <Head title="Patients" />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto p-4">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Patients
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {patients.total} patient
                            {patients.total === 1 ? '' : 's'}
                            {filters.search
                                ? ` matching "${filters.search}"`
                                : ''}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link href={treatmentsCase.create()}>
                                <Plus className="mr-2 size-4" />
                                Treatment case
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/patients/create">
                                <Plus className="mr-2 size-4" />
                                New patient
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Search */}
                <div className="relative w-full max-w-md">
                    <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, ID or phone..."
                        className="pr-9 pl-8"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                go();
                            }}
                            className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
                            aria-label="Clear search"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>

                {/* Grid */}
                {patients.data.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center">
                        <UserRound className="size-8 text-muted-foreground" />
                        <p className="font-medium">No patients found</p>
                        <p className="text-sm text-muted-foreground">
                            Try a different search, or add a new patient.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {patients.data.map((patient) => (
                            <div
                                key={patient.id}
                                className="group relative flex flex-col rounded-xl border bg-card p-5 transition hover:border-primary/50 hover:shadow-md"
                            >
                                {/* Header */}
                                <div className="flex items-start gap-3">
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                        {initials(patient.name)}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/patients/${patient.id}`}
                                            className="block truncate font-semibold after:absolute after:inset-0 after:content-['']"
                                        >
                                            {patient.name}
                                        </Link>
                                        <p className="font-mono text-xs text-muted-foreground">
                                            {patient.patient_id}
                                        </p>
                                    </div>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="relative z-10 size-8 shrink-0"
                                            >
                                                <Ellipsis className="size-4" />
                                                <span className="sr-only">
                                                    Patient actions
                                                </span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-40"
                                        >
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={`/patients/${patient.id}`}
                                                >
                                                    <Eye className="mr-2 size-4" />
                                                    View
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={`/patients/${patient.id}/edit`}
                                                >
                                                    <Pencil className="mr-2 size-4" />
                                                    Edit
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    setToDelete(patient)
                                                }
                                                className="text-destructive focus:text-destructive"
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                {/* Chips */}
                                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                                    <span className="rounded-full bg-muted px-2.5 py-1">
                                        {patient.age} yrs
                                    </span>
                                    <span className="rounded-full bg-muted px-2.5 py-1 capitalize">
                                        {patient.gender}
                                    </span>
                                </div>

                                {/* Address */}
                                {patient.address && (
                                    <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                                        {patient.address}
                                    </p>
                                )}

                                {/* Phone */}
                                <div className="relative z-10 mt-auto flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 pt-2">
                                    <span className="flex items-center gap-2 text-sm font-medium">
                                        <Phone className="size-3.5 text-muted-foreground" />
                                        {patient.phone}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-7"
                                        onClick={() => copyPhone(patient.phone)}
                                        title="Copy phone"
                                    >
                                        {copiedPhone === patient.phone ? (
                                            <Check className="size-4 text-emerald-600" />
                                        ) : (
                                            <Copy className="size-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {patients.last_page > 1 && (
                    <div className="w-full min-w-0 overflow-x-auto">
                        <PaginationIconsOnly
                            currentPage={patients.current_page}
                            lastPage={patients.last_page}
                            route={patientRoutes.index().url}
                            perPage={patients.per_page}
                        />
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(o) => !o && !deleting && setToDelete(null)}
                title="Delete patient?"
                description={`${toDelete?.name ?? 'This patient'} will be removed. This cannot be undone.`}
                confirmText="Delete"
                destructive
                processing={deleting}
                onConfirm={confirmDelete}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Patients', href: patientRoutes.index() }],
};
