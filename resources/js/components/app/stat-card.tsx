import { Link } from '@inertiajs/react';
import { Printer, TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';

interface StatCardProps {
    label: string;
    value: string;
    change?: number;
    trend?: 'up' | 'down';
    icon?: ReactNode;
    href?: string;
    danger?: boolean;
    invert?: boolean;
}

export default function StatCard({
    label,
    value,
    change,
    trend,
    icon = <Printer className="size-6" aria-hidden="true" />,
    href,
    danger = false,
    invert = false,
}: StatCardProps) {
    const isUp = trend === 'up';
    const isGood = invert ? !isUp : isUp;
    const TrendIcon = isUp ? TrendingUp : TrendingDown;

    const card = (
        <article
            className={`flex items-end justify-between rounded-lg border bg-white p-6 transition-colors dark:bg-neutral-900 ${
                danger
                    ? 'border-red-200 dark:border-red-900'
                    : 'border-gray-100 dark:border-neutral-800'
            } ${href ? 'hover:border-primary/50 hover:shadow-md' : ''}`}
        >
            <div className="flex items-center gap-4">
                <span
                    className={`hidden rounded-full p-2 sm:block ${
                        danger
                            ? 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400'
                            : 'bg-gray-100 text-gray-600 dark:bg-neutral-800 dark:text-neutral-300'
                    }`}
                >
                    {icon}
                </span>

                <div>
                    <p className="text-sm text-gray-500 dark:text-neutral-400">
                        {label}
                    </p>
                    <p className="text-2xl font-medium text-gray-900 dark:text-neutral-100">
                        {value}
                    </p>
                </div>
            </div>
            {change !== undefined && trend && (
                <div
                    className={`inline-flex gap-2 rounded-sm p-1 ${
                        isGood
                            ? 'bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400'
                            : 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400'
                    }`}
                >
                    <TrendIcon className="size-4" aria-hidden="true" />
                    <span className="sr-only">
                        {isUp ? 'Increase' : 'Decrease'}:{' '}
                    </span>
                    <span className="text-xs font-medium">
                        {change.toFixed(2)}%
                    </span>
                </div>
            )}
        </article>
    );

    return href ? <Link href={href}>{card}</Link> : card;
}
