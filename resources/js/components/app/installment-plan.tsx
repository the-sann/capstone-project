import { useForm } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Installment {
    id: number;
    number: number;
    due_date: string;
    amount: number;
    paid_amount: number;
    status: 'paid' | 'overdue' | 'pending';
}
interface Props {
    invoiceId: number;
    balance: number;
    installments: Installment[];
}

const money = (n: number) => `$${n.toFixed(2)}`;
const variant = {
    paid: 'default',
    overdue: 'destructive',
    pending: 'secondary',
} as const;

export default function InstallmentPlan({
    invoiceId,
    balance,
    installments,
}: Props) {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const form = useForm({
        monthly_amount: '',
        first_due_date: nextMonth.toISOString().slice(0, 10),
    });

    const monthly = parseFloat(form.data.monthly_amount) || 0;
    const count = monthly > 0 ? Math.ceil(balance / monthly - 1e-9) : 0;
    const last = count > 0 ? balance - monthly * (count - 1) : 0;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/invoices/${invoiceId}/plan`, { preserveScroll: true });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Installment plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {balance > 0 && (
                    <form
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-3 sm:items-end"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="monthly_amount">
                                Pay per month ($)
                            </Label>
                            <Input
                                id="monthly_amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="e.g. 50"
                                value={form.data.monthly_amount}
                                onChange={(e) =>
                                    form.setData(
                                        'monthly_amount',
                                        e.target.value,
                                    )
                                }
                            />
                            {form.errors.monthly_amount && (
                                <p className="text-sm text-destructive">
                                    {form.errors.monthly_amount}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="first_due_date">
                                First due date
                            </Label>
                            <Input
                                id="first_due_date"
                                type="date"
                                value={form.data.first_due_date}
                                onChange={(e) =>
                                    form.setData(
                                        'first_due_date',
                                        e.target.value,
                                    )
                                }
                            />
                            {form.errors.first_due_date && (
                                <p className="text-sm text-destructive">
                                    {form.errors.first_due_date}
                                </p>
                            )}
                        </div>
                        <Button
                            type="submit"
                            disabled={form.processing || count === 0}
                        >
                            {installments.length
                                ? 'Replace plan'
                                : 'Create plan'}
                        </Button>

                        {count > 0 && (
                            <p className="text-sm text-muted-foreground sm:col-span-3">
                                {money(balance)} at {money(monthly)}/month ={' '}
                                <b>
                                    {count} payment{count > 1 ? 's' : ''}
                                </b>
                                {count > 1 &&
                                    Math.abs(last - monthly) > 0.005 && (
                                        <>, last one {money(last)}</>
                                    )}
                            </p>
                        )}
                    </form>
                )}

                {installments.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-2">#</th>
                                    <th className="px-4 py-2">Due date</th>
                                    <th className="px-4 py-2 text-right">
                                        Amount
                                    </th>
                                    <th className="px-4 py-2 text-right">
                                        Paid
                                    </th>
                                    <th className="px-4 py-2">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {installments.map((i) => (
                                    <tr key={i.id}>
                                        <td className="px-4 py-2">
                                            {i.number}
                                        </td>
                                        <td className="px-4 py-2">
                                            {i.due_date}
                                        </td>
                                        <td className="px-4 py-2 text-right">
                                            {money(i.amount)}
                                        </td>
                                        <td className="px-4 py-2 text-right">
                                            {money(i.paid_amount)}
                                        </td>
                                        <td className="px-4 py-2">
                                            <Badge
                                                variant={variant[i.status]}
                                                className="capitalize"
                                            >
                                                {i.status}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
