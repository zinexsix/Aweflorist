import { Link } from '@inertiajs/react';
import {
    Boxes,
    CalendarDays,
    Flower2,
    FolderTree,
    LayoutGrid,
    Package,
    ReceiptText,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as categoriesIndex } from '@/routes/admin/categories';
import { index as customRequestsIndex } from '@/routes/admin/custom-requests';
import { index as customersIndex } from '@/routes/admin/customers';
import { index as eventsIndex } from '@/routes/admin/events';
import { index as ordersIndex } from '@/routes/admin/orders';
import { index as productsIndex } from '@/routes/admin/products';
import { index as stockIndex } from '@/routes/admin/stock';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: adminDashboard(),
        icon: LayoutGrid,
    },
    // US-19 Latif: Produk
    {
        title: 'Produk',
        href: productsIndex(),
        icon: Package,
    },
    // US-20 Latif: Kategori, Acara
    {
        title: 'Kategori',
        href: categoriesIndex(),
        icon: FolderTree,
    },
    {
        title: 'Acara',
        href: eventsIndex(),
        icon: CalendarDays,
    },
    // US-21 Suci: Pesanan
    {
        title: 'Pesanan',
        href: ordersIndex(),
        icon: ReceiptText,
    },
    // US-22 Nabila: Status pesanan (bagian dari detail pesanan)
    // US-23 Suci: Dashboard (sudah tersedia)
    // US-24 Prety: Buket Custom
    {
        title: 'Buket Custom',
        href: customRequestsIndex(),
        icon: Flower2,
    },
    // US-25 Prety: Stok
    {
        title: 'Stok',
        href: stockIndex(),
        icon: Boxes,
    },
    // US-26 Nabila: Pembayaran (bagian dari detail pesanan)
    // US-27 Nabila: Pelanggan
    {
        title: 'Pelanggan',
        href: customersIndex(),
        icon: Users,
    },
];

export function AppSidebar() {
    return (
        <Sidebar
            collapsible="icon"
            className="border-line [&_[data-sidebar=group-label]]:font-bold [&_[data-sidebar=group-label]]:tracking-[0.08em] [&_[data-sidebar=group-label]]:text-ink-subtle [&_[data-sidebar=menu-button]]:rounded-xl [&_[data-sidebar=menu-button][data-active=true]]:font-semibold"
        >
            <SidebarHeader className="border-b border-line px-3 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="text-brand-700 hover:bg-brand-100 hover:text-brand-700 data-[state=open]:bg-brand-100 data-[state=open]:text-brand-700"
                        >
                            <Link href={adminDashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="py-4">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="border-t border-line p-3">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
