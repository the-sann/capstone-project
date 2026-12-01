import { Package, Plus, Trash2, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import Combobox from '@/components/app/combobox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import purchases from '@/routes/purchases';
import suppliersRoute from '@/routes/suppliers';

import { Head, Link, router, useForm } from '@inertiajs/react';

import ConfirmDialog from '@/components/app/confirm-dialog';

interface MaterialOption {
    id: number;
    sku: string;
    name: string;
    unit: string;
    unit_cost: number;
    track_expiry: boolean;
    image_path?: string | null;
}
interface Line {
    material_id: number;
    sku: string;
    name: string;
    unit: string;
    track_expiry: boolean;
    image_path?: string | null;
    quantity: string;
    unit_cost: string;
    batch_no: string;
    expiry_date: string;
}
interface Props {
    suppliers: { id: number; name: string }[];
    materials: MaterialOption[];
    purchase?: {
        id: number;
        reference_no: string;
        supplier_id: string;
        purchase_date: string;
        note: string;
        items: Line[];
    };
}

const money = (n: number) => `$${n.toFixed(2)}`;

export default function PurchaseCreate({
    suppliers,
    materials,
    purchase,
}: Props) {
    const isEdit = !!purchase;

    const form = useForm<{
        supplier_id: string;
        purchase_date: string;
        note: string;
        items: Line[];
    }>({
        supplier_id: purchase?.supplier_id ?? '',
        purchase_date:
            purchase?.purchase_date ?? new Date().toISOString().slice(0, 10),
        note: purchase?.note ?? '',
        items: purchase?.items ?? [],
    });

    const [supplierOpen, setSupplierOpen] = useState(false);
    const supplierForm = useForm({ name: '', phone: '', email: '' });
    const errors = form.errors as Record<string, string>;

    const addedIds = useMemo(
        () => new Set(form.data.items.map((l) => l.material_id)),
        [form.data.items],
    );

    const [leaveOpen, setLeaveOpen] = useState(false);

    const leaveUrl = isEdit
        ? purchases.show(purchase!.id).url
        : purchases.index().url;

    const isDirty = isEdit
        ? JSON.stringify(form.data) !==
          JSON.stringify({
              supplier_id: purchase!.supplier_id,
              purchase_date: purchase!.purchase_date,
              note: purchase!.note,
              items: purchase!.items,
          })
        : form.data.items.length > 0 ||
          form.data.supplier_id !== '' ||
          form.data.note !== '';

    const cancel = () => {
        if (isDirty) setLeaveOpen(true);
        else router.visit(leaveUrl);
    };

    const addMaterial = (id: string) => {
        const m = materials.find((x) => String(x.id) === id);
        if (!m || addedIds.has(m.id)) return;

        form.setData('items', [
            ...form.data.items,
            {
                material_id: m.id,
                sku: m.sku,
                name: m.name,
                unit: m.unit,
                track_expiry: m.track_expiry,
                image_path: m.image_path ?? null,
                quantity: '1',
                unit_cost: String(m.unit_cost),
                batch_no: '',
                expiry_date: '',
            },
        ]);
    };

    const updateLine = (i: number, patch: Partial<Line>) =>
        form.setData(
            'items',
            form.data.items.map((l, idx) =>
                idx === i ? { ...l, ...patch } : l,
            ),
        );

    const removeLine = (i: number) =>
        form.setData(
            'items',
            form.data.items.filter((_, idx) => idx !== i),
        );

    const lineTotal = (l: Line) =>
        (parseFloat(l.quantity) || 0) * (parseFloat(l.unit_cost) || 0);
    const total = form.data.items.reduce((sum, l) => sum + lineTotal(l), 0);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (purchase) form.put(purchases.update(purchase.id).url);
        else form.post(purchases.store().url);
    };

    const saveSupplier = (e: React.FormEvent) => {
        e.preventDefault();
        supplierForm.post(suppliersRoute.store().url, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                supplierForm.reset();
                setSupplierOpen(false);
            },
        });
    };

    return (
        <>
            <Head title={isEdit ? 'Edit Purchase' : 'New Purchase'} />
            <form onSubmit={submit} className="flex flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {isEdit
                            ? `Edit ${purchase!.reference_no}`
                            : 'New Purchase'}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Pick materials from your list. New materials must be
                        added first.
                    </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
                    {/* LEFT: items */}
                    <div className="flex flex-col gap-4">
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">
                                    Add material
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-2">
                                <Combobox
                                    withImage
                                    value=""
                                    onSelect={addMaterial}
                                    placeholder="Search by name or SKU..."
                                    searchPlaceholder="Type a name or SKU"
                                    emptyText="No material found. Add it in Materials first."
                                    options={materials.map((m) => ({
                                        value: String(m.id),
                                        label: m.name,
                                        description: `${m.sku} · ${m.unit}${addedIds.has(m.id) ? ' · already added' : ''}`,
                                        image: m.image_path,
                                        disabled: addedIds.has(m.id),
                                    }))}
                                />
                                {errors.items && (
                                    <p className="text-sm text-destructive">
                                        {errors.items}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="flex max-h-[calc(100vh-14rem)] flex-col">
                            <CardHeader className="shrink-0 pb-3">
                                <CardTitle className="text-base">
                                    Items ({form.data.items.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid flex-1 gap-3 overflow-y-auto">
                                {form.data.items.length === 0 && (
                                    <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
                                        No items yet. Search a material above to
                                        add it.
                                    </div>
                                )}

                                {form.data.items.map((l, i) => (
                                    <div
                                        key={l.material_id}
                                        className="rounded-lg border p-3"
                                    >
                                        <div className="flex items-start gap-3">
                                            {l.image_path ? (
                                                <img
                                                    src={`/storage/${l.image_path}`}
                                                    alt={l.name}
                                                    className="size-12 rounded-md border object-cover"
                                                />
                                            ) : (
                                                <div className="flex size-12 items-center justify-center rounded-md border bg-muted">
                                                    <Package className="size-5 text-muted-foreground" />
                                                </div>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium">
                                                    {l.name}
                                                </p>
                                                <p className="font-mono text-xs text-muted-foreground">
                                                    {l.sku}
                                                </p>
                                                {errors[
                                                    `items.${i}.material_id`
                                                ] && (
                                                    <p className="text-xs text-destructive">
                                                        {
                                                            errors[
                                                                `items.${i}.material_id`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-muted-foreground">
                                                    Subtotal
                                                </p>
                                                <p className="font-semibold">
                                                    {money(lineTotal(l))}
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeLine(i)}
                                                title="Remove"
                                            >
                                                <Trash2 className="size-4 text-destructive" />
                                            </Button>
                                        </div>

                                        <div className="mt-3 grid gap-3 sm:grid-cols-4">
                                            <div className="grid gap-1">
                                                <Label className="text-xs">
                                                    Quantity ({l.unit})
                                                </Label>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    value={l.quantity}
                                                    onChange={(e) =>
                                                        updateLine(i, {
                                                            quantity:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                                {errors[
                                                    `items.${i}.quantity`
                                                ] && (
                                                    <p className="text-xs text-destructive">
                                                        {
                                                            errors[
                                                                `items.${i}.quantity`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-1">
                                                <Label className="text-xs">
                                                    Unit cost
                                                </Label>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    value={l.unit_cost}
                                                    onChange={(e) =>
                                                        updateLine(i, {
                                                            unit_cost:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                                {errors[
                                                    `items.${i}.unit_cost`
                                                ] && (
                                                    <p className="text-xs text-destructive">
                                                        {
                                                            errors[
                                                                `items.${i}.unit_cost`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-1">
                                                <Label className="text-xs">
                                                    Batch no.
                                                </Label>
                                                <Input
                                                    value={l.batch_no}
                                                    onChange={(e) =>
                                                        updateLine(i, {
                                                            batch_no:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label className="text-xs">
                                                    Expiry
                                                </Label>
                                                {l.track_expiry ? (
                                                    <Input
                                                        type="date"
                                                        value={l.expiry_date}
                                                        onChange={(e) =>
                                                            updateLine(i, {
                                                                expiry_date:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                ) : (
                                                    <div className="flex h-9 items-center text-xs text-muted-foreground">
                                                        Not tracked
                                                    </div>
                                                )}
                                                {errors[
                                                    `items.${i}.expiry_date`
                                                ] && (
                                                    <p className="text-xs text-destructive">
                                                        {
                                                            errors[
                                                                `items.${i}.expiry_date`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* RIGHT: summary */}
                    <Card className="lg:sticky lg:top-4">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                                Order details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="grid gap-1.5">
                                <Label>Supplier</Label>
                                <div className="flex gap-2">
                                    <div className="min-w-0 flex-1">
                                        <Combobox
                                            value={form.data.supplier_id}
                                            onSelect={(v) =>
                                                form.setData('supplier_id', v)
                                            }
                                            placeholder="Select supplier"
                                            searchPlaceholder="Search supplier..."
                                            emptyText="No supplier found."
                                            options={suppliers.map((s) => ({
                                                value: String(s.id),
                                                label: s.name,
                                            }))}
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setSupplierOpen(true)}
                                        title="Add supplier"
                                    >
                                        <UserPlus className="size-4" />
                                    </Button>
                                </div>
                                {errors.supplier_id && (
                                    <p className="text-sm text-destructive">
                                        {errors.supplier_id}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="purchase_date">
                                    Purchase date
                                </Label>
                                <Input
                                    id="purchase_date"
                                    type="date"
                                    value={form.data.purchase_date}
                                    onChange={(e) =>
                                        form.setData(
                                            'purchase_date',
                                            e.target.value,
                                        )
                                    }
                                />
                                {errors.purchase_date && (
                                    <p className="text-sm text-destructive">
                                        {errors.purchase_date}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="note">Note</Label>
                                <Textarea
                                    id="note"
                                    rows={3}
                                    value={form.data.note}
                                    onChange={(e) =>
                                        form.setData('note', e.target.value)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between border-t pt-4">
                                <span className="text-sm text-muted-foreground">
                                    {form.data.items.length} item
                                    {form.data.items.length === 1 ? '' : 's'}
                                </span>
                                <span className="text-xl font-semibold">
                                    {money(total)}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1"
                                    onClick={cancel}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="flex-1"
                                    disabled={
                                        form.processing ||
                                        form.data.items.length === 0
                                    }
                                >
                                    {isEdit ? 'Save changes' : 'Save purchase'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
            <ConfirmDialog
                open={leaveOpen}
                onOpenChange={setLeaveOpen}
                title="Discard this purchase?"
                description={
                    isEdit
                        ? 'Your changes will be lost and the purchase will stay as it was.'
                        : 'The items and details you entered will be lost.'
                }
                confirmText="Discard"
                destructive
                onConfirm={() => router.visit(leaveUrl)}
            />
            <Dialog open={supplierOpen} onOpenChange={setSupplierOpen}>
                <DialogContent>
                    <form onSubmit={saveSupplier} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle>Add supplier</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-1.5">
                            <Label htmlFor="s-name">Name</Label>
                            <Input
                                id="s-name"
                                value={supplierForm.data.name}
                                onChange={(e) =>
                                    supplierForm.setData('name', e.target.value)
                                }
                            />
                            {supplierForm.errors.name && (
                                <p className="text-sm text-destructive">
                                    {supplierForm.errors.name}
                                </p>
                            )}
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="s-phone">Phone</Label>
                            <Input
                                id="s-phone"
                                value={supplierForm.data.phone}
                                onChange={(e) =>
                                    supplierForm.setData(
                                        'phone',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="s-email">Email</Label>
                            <Input
                                id="s-email"
                                type="email"
                                value={supplierForm.data.email}
                                onChange={(e) =>
                                    supplierForm.setData(
                                        'email',
                                        e.target.value,
                                    )
                                }
                            />
                            {supplierForm.errors.email && (
                                <p className="text-sm text-destructive">
                                    {supplierForm.errors.email}
                                </p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSupplierOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={supplierForm.processing}
                            >
                                Save supplier
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
