import { Head, Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { BreadcrumbItem } from '@/types';

type AdminPageProps = {
    title: string;
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
    actions?: ReactNode;
    children: ReactNode;
};

export default function AdminPage({
    title,
    description,
    breadcrumbs = [],
    actions,
    children,
}: AdminPageProps) {
    return (
        <>
            <Head title={title} />

            <div className="flex w-full min-w-0 flex-col gap-5 p-4 md:p-6">
                {breadcrumbs.length > 0 && (
                    <nav aria-label="Breadcrumb">
                        <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-subtle">
                            {breadcrumbs.map((breadcrumb, index) => {
                                const isLast = index === breadcrumbs.length - 1;

                                return (
                                    <li
                                        key={`${breadcrumb.title}-${index}`}
                                        className="flex items-center gap-1"
                                    >
                                        {index > 0 && (
                                            <ChevronRight
                                                className="size-3.5 text-brand-300"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {isLast ? (
                                            <span
                                                aria-current="page"
                                                className="font-semibold text-brand-900"
                                            >
                                                {breadcrumb.title}
                                            </span>
                                        ) : (
                                            <Link
                                                href={breadcrumb.href}
                                                className="rounded-sm text-brand-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-brand-700/40 focus-visible:outline-none"
                                            >
                                                {breadcrumb.title}
                                            </Link>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1">
                        <h1 className="font-display text-[1.75rem] leading-tight font-normal text-brand-900 md:text-3xl">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm leading-relaxed text-ink-muted">
                                {description}
                            </p>
                        )}
                    </div>
                    {actions && (
                        <div className="flex flex-wrap gap-2">{actions}</div>
                    )}
                </div>

                {children}
            </div>
        </>
    );
}
