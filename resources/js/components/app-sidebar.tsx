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
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BookMarked, BookOpen, LayoutGrid, Users, ClipboardList } from 'lucide-react';
import AppLogo from './app-logo';

type Role = 'admin' | 'user';
type RoleNavItem = NavItem & { roles: Role[] };

// Setiap menu menyebut role yang boleh melihatnya.
const allNavItems: RoleNavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
        roles: ['admin', 'user'],
    },
    { title: 'Pendaftaran', href: '/pendaftaran', icon: ClipboardList, roles: ['admin', 'user'] },
    { title: 'Buku', href: '/buku', icon: BookOpen, roles: ['admin', 'user'] },
    {
        title: 'Peminjaman',
        href: '/peminjaman',
        icon: BookMarked,
        roles: ['admin', 'user'],
    },
    {
        title: 'Kelola User',
        href: '/admin/users',
        icon: Users,
        roles: ['admin'],
    },
];

export function AppSidebar() {
    // "auth.role" dikirim dari HandleInertiaRequests::share()
    const { auth } = usePage<{ auth: { role: Role | null } }>().props;
    const role = auth.role;

    const mainNavItems: NavItem[] = allNavItems
        .filter((item) => role !== null && item.roles.includes(role))
        .map(({ roles: _roles, ...item }) => item);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
