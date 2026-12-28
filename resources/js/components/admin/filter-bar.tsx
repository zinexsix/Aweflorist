import { BrandButton } from '@/components/florify/brand-button';
import { fieldClass } from '@/components/florify/form-field';
import { Label } from '@/components/ui/label';
import type { ReactNode } from 'react';

type FilterBarProps = {
    action?: string;
    q?: string | null;
    placeholder?: string;
    children?: ReactNode;
};

export default function FilterBar({
    action,
    q = '',
    placeholder = 'Cari...',
    children,
}: FilterBarProps) {
    return (
        <form
            method="get"
            action={action}
            className="grid gap-3 rounded-card border border-line bg-surface p-4 shadow-card sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end [&_[data-slot=select-trigger]]:min-h-12 [&_[data-slot=select-trigger]]:rounded-xl [&_[data-slot=select-trigger]]:border-brand-300 [&_[data-slot=select-trigger]]:bg-surface"
        >
            <div className="grid gap-2">
                <Label htmlFor="filter-q" className="sr-only">
                    Pencarian
                </Label>
                <input
                    id="filter-q"
                    type="search"
                    name="q"
                    defaultValue={q ?? ''}
                    placeholder={placeholder}
                    className={fieldClass}
                />
            </div>

            <div className="flex flex-wrap items-end gap-2">
                {children}
                <BrandButton type="submit">Terapkan</BrandButton>
            </div>
        </form>
    );
}
