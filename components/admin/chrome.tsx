"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  CarIcon,
  ClipboardIcon,
  DashboardIcon,
  LogoutIcon,
  MailIcon,
  MegaphoneIcon,
  UsersIcon,
  WalletIcon,
  WrenchIcon,
} from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { canAccess, DEPARTMENT_LABELS } from "@/lib/constants";

interface NavItem {
  href: string;
  label: string;
  icon: typeof DashboardIcon;
  section: string;
}

interface NavGroup {
  title: string | null;
  items: NavItem[];
}

// Cartable (work-queue) navigation grouped by department. Each signed-in
// admin only sees the sections their department is allowed to open.
const GROUPS: NavGroup[] = [
  {
    title: null,
    items: [
      { href: "/admin", label: "Dashboard", icon: DashboardIcon, section: "dashboard" },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/models", label: "Models", icon: CarIcon, section: "catalog" },
    ],
  },
  {
    title: "Sales cartable",
    items: [
      {
        href: "/admin/test-drives",
        label: "Test drives",
        icon: CalendarIcon,
        section: "test-drives",
      },
      { href: "/admin/inquiries", label: "Inquiries", icon: MailIcon, section: "inquiries" },
    ],
  },
  {
    title: "Finance cartable",
    items: [
      { href: "/admin/deals", label: "Deals", icon: WalletIcon, section: "deals" },
    ],
  },
  {
    title: "Service cartable",
    items: [
      {
        href: "/admin/service",
        label: "Service tickets",
        icon: WrenchIcon,
        section: "service",
      },
    ],
  },
  {
    title: "Marketing cartable",
    items: [
      {
        href: "/admin/marketing",
        label: "Campaigns",
        icon: MegaphoneIcon,
        section: "marketing",
      },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/users", label: "Customers", icon: UsersIcon, section: "users" },
      {
        href: "/admin/reviews",
        label: "Review logs",
        icon: ClipboardIcon,
        section: "reviews",
      },
    ],
  },
];

function useIsActive(pathname: string) {
  return (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function navLinkClass(active: boolean) {
  return cn(
    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
    active ? "bg-fg/10 text-fg" : "text-fg/55 hover:bg-fg/5 hover:text-fg"
  );
}

export function AdminChrome({
  name,
  department,
}: {
  name: string;
  department: string;
}) {
  const pathname = usePathname();
  const isActive = useIsActive(pathname);
  const deptLabel =
    DEPARTMENT_LABELS[department as keyof typeof DEPARTMENT_LABELS] ?? department;
  const groups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccess(department, item.section)),
  })).filter((group) => group.items.length > 0);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/admin/login";
    }
  };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-panel p-6 lg:flex">
        <Link href="/admin" className="block">
          <p className="text-base font-semibold tracking-[0.42em] text-fg">TIGARD</p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.3em] text-accent">
            Admin Console
          </p>
        </Link>

        <div className="mt-6 rounded-md border border-line bg-fg/[0.04] px-3 py-2.5">
          <p className="truncate text-sm font-medium text-fg">{name}</p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            {deptLabel}
          </p>
        </div>

        <nav
          className="no-scrollbar mt-4 flex flex-col gap-1 overflow-y-auto"
          aria-label="Admin"
        >
          {groups.map((group) => (
            <div key={group.title ?? "root"}>
              {group.title && (
                <p className="mb-2 mt-5 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-fg/35">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={navLinkClass(isActive(item.href))}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-fg/35">
              Theme
            </span>
            <ThemeToggle className="h-8 w-8" />
          </div>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className={navLinkClass(false)}
          >
            <ArrowUpRightIcon className="h-4 w-4" />
            View site
          </a>
          <button type="button" onClick={handleLogout} className={navLinkClass(false)}>
            <LogoutIcon className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-40 border-b border-line bg-panel lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/admin">
            <p className="text-sm font-semibold tracking-[0.42em] text-fg">TIGARD</p>
            <p className="text-[8px] font-semibold uppercase tracking-[0.3em] text-accent">
              {deptLabel}
            </p>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle className="h-9 w-9" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-fg/60 transition-colors hover:bg-fg/5 hover:text-fg"
            >
              <LogoutIcon className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
        <nav
          className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-3"
          aria-label="Admin mobile"
        >
          {groups.flatMap((group) => group.items).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                isActive(item.href) ? "bg-fg/10 text-fg" : "text-fg/55 hover:text-fg"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
