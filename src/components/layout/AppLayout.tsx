import { useState, type ReactNode } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LuActivity, LuBell, LuBoxes, LuBuilding2, LuChartColumn, LuChevronDown, LuClock, LuLayoutDashboard, LuLogOut,
  LuMenu, LuMonitorSmartphone, LuPackage, LuPanelLeftClose, LuPanelLeftOpen, LuReceipt, LuSearch, LuSettings, LuShieldCheck, LuShoppingCart, LuTruck,
  LuUser, LuUsers, LuWallet, LuX, LuClipboardList, LuServer,
} from "react-icons/lu";
import { useSession } from "@/app/session";
import { useBranches, useNotifications } from "@/services/api";
import { Avatar, Badge, Menu } from "@/components/ui";
import { cn } from "@/lib/format";

interface NavItem { to: string; label: string; icon: ReactNode; perm?: string | string[] }
const groups: { title?: string; items: NavItem[] }[] = [
  { items: [{ to: "/dashboard", label: "Dashboard", icon: <LuLayoutDashboard /> }] },
  {
    title: "Sell",
    items: [
      { to: "/sales", label: "Sales", icon: <LuReceipt />, perm: ["sales.view_all", "sales.view_own"] },
      { to: "/customers", label: "Customers", icon: <LuUsers />, perm: "customers.manage" },
    ],
  },
  {
    title: "Stock",
    items: [
      { to: "/products", label: "Products", icon: <LuPackage />, perm: "products.view" },
      { to: "/inventory", label: "Inventory", icon: <LuBoxes />, perm: ["inventory.adjust", "inventory.transfer"] },
      { to: "/suppliers", label: "Suppliers", icon: <LuTruck />, perm: "purchases.manage" },
      { to: "/purchases", label: "Purchase orders", icon: <LuClipboardList />, perm: "purchases.manage" },
    ],
  },
  {
    title: "Team",
    items: [
      { to: "/employees", label: "Employees", icon: <LuUsers />, perm: "employees.view" },
      { to: "/roles", label: "Roles & permissions", icon: <LuShieldCheck />, perm: "roles.manage" },
      { to: "/shifts", label: "Shifts & cash", icon: <LuClock />, perm: "shift.view_all" },
      { to: "/activity", label: "Activity log", icon: <LuActivity />, perm: "activity.view" },
    ],
  },
  {
    title: "Money",
    items: [
      { to: "/expenses", label: "Expenses", icon: <LuWallet />, perm: "expenses.manage" },
      { to: "/reports", label: "Reports", icon: <LuChartColumn />, perm: "reports.view" },
    ],
  },
  {
    title: "Business",
    items: [
      { to: "/branches", label: "Branches", icon: <LuBuilding2 />, perm: "branches.manage" },
      { to: "/settings", label: "Settings", icon: <LuSettings />, perm: "settings.manage" },
    ],
  },
];

function Sidebar({ onNavigate, collapsed = false, onToggleCollapse }: { onNavigate?: () => void; collapsed?: boolean; onToggleCollapse?: () => void }) {
  const { can, user, role } = useSession();
  return (
    <nav className="flex h-full flex-col border-r border-ink-200 bg-white text-ink-700" aria-label="Main">
      <div className={cn("flex h-16 shrink-0 items-center border-b border-ink-100", collapsed ? "justify-center px-2" : "justify-between px-4")}>
        <div className="flex items-center gap-2.5 overflow-hidden">
          <Logo />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold tracking-tight text-ink-900">Famous TechX</p>
              <p className="truncate text-[11px] font-medium text-ink-500">Point of Sale</p>
            </div>
          )}
        </div>
        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700 lg:inline-flex"
          >
            <LuPanelLeftClose className="size-4" />
          </button>
        )}
      </div>

      <div className={cn("pt-3.5 pb-2", collapsed ? "px-2" : "px-3")}>
        <NavLink
          to="/pos"
          onClick={onNavigate}
          title={collapsed ? "Open POS" : undefined}
          className={cn(
            "flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-600 text-[13px] font-medium text-white transition-colors hover:bg-brand-700 active:scale-[.99]",
            collapsed ? "px-0" : "px-3",
          )}
        >
          <LuShoppingCart className="size-4 shrink-0" />
          {!collapsed && <span>Open POS</span>}
        </NavLink>
      </div>

      {onToggleCollapse && collapsed && (
        <div className="hidden justify-center pb-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
          >
            <LuPanelLeftOpen className="size-4" />
          </button>
        </div>
      )}

      <div className="flex-1 space-y-4 overflow-y-auto px-2.5 py-2 scrollbar-thin">
        {groups.map((g, gi) => {
          const items = g.items.filter((i) => !i.perm || (Array.isArray(i.perm) ? i.perm.some(can) : can(i.perm)));
          if (!items.length) return null;
          return (
            <div key={gi}>
              {g.title && !collapsed && (
                <p className="mb-1 px-2.5 text-xs font-medium text-ink-400">{g.title}</p>
              )}
              {g.title && collapsed && gi > 0 && <div className="mx-2 my-2 h-px bg-ink-100" />}
              <ul className="space-y-0.5">
                {items.map((i) => (
                  <li key={i.to}>
                    <NavLink
                      to={i.to}
                      onClick={onNavigate}
                      title={collapsed ? i.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          "relative flex items-center rounded-lg py-2 text-[13px] font-medium transition-colors [&>svg]:size-[17px] [&>svg]:shrink-0",
                          collapsed ? "justify-center px-2" : "gap-3 px-2.5",
                          isActive
                            ? "bg-purple-50 font-semibold text-purple-600 [&>svg]:text-purple-600"
                            : "text-ink-600 hover:bg-ink-50 hover:text-ink-900 [&>svg]:text-ink-400",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && !collapsed && (
                            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-purple-600" aria-hidden />
                          )}
                          {i.icon}
                          {!collapsed && <span className="truncate">{i.label}</span>}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="border-t border-ink-200/80 p-2.5">
        <NavLink
          to="/profile"
          onClick={onNavigate}
          title={collapsed ? `${user.fullName} (${role.name})` : undefined}
          className={cn("flex items-center rounded-lg p-1.5 transition-colors hover:bg-ink-50", collapsed ? "justify-center" : "gap-2.5")}
        >
          <Avatar name={user.fullName} color={user.avatarColor} size="sm" />
          {!collapsed && (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px] font-medium text-ink-900">{user.fullName}</p>
              <p className="truncate text-[11px] text-ink-500">{role.name}</p>
            </div>
          )}
        </NavLink>
      </div>
    </nav>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white", className)} aria-hidden>
      FX
    </span>
  );
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const { user, role, branch, setBranchId, signOut, demo, can } = useSession();
  const branches = useBranches().data.filter((b) => b.status === "active" && (user.isOwner || user.branchIds.includes(b.id)));
  const unread = useNotifications().data.filter((n) => !n.read).length;
  const navigate = useNavigate();

  return (
    <div className="flex h-full bg-ink-50">
      <aside className={cn("hidden shrink-0 transition-[width] duration-200 lg:block", collapsed ? "w-[72px]" : "w-64")}>
        <div className={cn("fixed inset-y-0 transition-[width] duration-200", collapsed ? "w-[72px]" : "w-64")}>
          <Sidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-72">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
            <button className="absolute right-3 top-4 rounded-lg p-1.5 text-ink-500 hover:bg-ink-100" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
              <LuX className="size-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-ink-50">
        <header className="sticky top-0 z-30 flex h-15 items-center gap-3 border-b border-ink-200 bg-white px-4 sm:px-6">
          <button className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <LuMenu className="size-5" />
          </button>

          <Menu
            align="left"
            trigger={(p) => (
              <button {...p} className="flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-[13px] transition-colors hover:bg-ink-50">
                <LuBuilding2 className="size-4 text-ink-400" />
                <span className="max-w-40 truncate font-medium text-ink-900 sm:max-w-none">{branch.name}</span>
                <LuChevronDown className="size-4 text-ink-400" />
              </button>
            )}
            items={[
              ...branches.map((b) => ({ label: b.name, onClick: () => setBranchId(b.id), icon: b.id === branch.id ? <span className="block size-2 rounded-full bg-brand-600" /> : undefined })),
            ]}
          />

          <form
            className="hidden max-w-xs flex-1 md:block"
            onSubmit={(e) => {
              e.preventDefault();
              if (!quickSearch.trim()) return;
              navigate(`/sales?q=${encodeURIComponent(quickSearch.trim())}`);
              setQuickSearch("");
            }}
          >
            <div className="relative">
              <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search sales or receipts..."
                aria-label="Search sales or receipts"
                className="h-9 w-full rounded-lg border border-ink-200 bg-ink-50/70 pl-8 pr-3 text-[13px] text-ink-900 placeholder:text-ink-400 transition-colors focus:border-brand-600 focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1.5">
            {can("settings.manage") && (
              <NavLink to="/settings" className="hidden rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 sm:inline-flex" aria-label="Settings">
                <LuSettings className="size-[18px]" />
              </NavLink>
            )}
            <NavLink to="/notifications" className="relative rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900" aria-label={`Notifications, ${unread} unread`}>
              <LuBell className="size-[18px]" />
              {unread > 0 && <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{unread}</span>}
            </NavLink>
            <div className="mx-1 hidden h-5 w-px bg-ink-200 sm:block" aria-hidden />
            <Menu
              trigger={(p) => (
                <button {...p} className="flex items-center gap-2.5 rounded-lg border border-transparent py-1 pl-1.5 pr-2 transition-colors hover:border-ink-200 hover:bg-ink-50">
                  <Avatar name={user.fullName} color={user.avatarColor} size="sm" />
                  <span className="hidden text-left leading-tight sm:block">
                    <span className="block text-[13px] font-medium text-ink-900">{user.fullName}</span>
                    <span className="block text-[11px] text-ink-500">{role.name}</span>
                  </span>
                  <LuChevronDown className="hidden size-4 text-ink-400 sm:block" />
                </button>
              )}
              items={[
                { label: "My profile", icon: <LuUser />, onClick: () => navigate("/profile") },
                { label: "POS terminals", icon: <LuMonitorSmartphone />, onClick: () => navigate("/settings?tab=terminals") },
                ...(demo ? [{ label: "Platform admin", icon: <LuServer />, onClick: () => navigate("/platform") }] : []),
                "divider",
                { label: "Sign out", icon: <LuLogOut />, danger: true, onClick: async () => { await signOut(); navigate("/login"); } },
              ]}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <Outlet />
        </main>
        {demo && (
          <footer className="px-6 pb-5 text-center text-xs text-ink-500">
            <Badge tone="warning">Demo mode · sample data - set VITE_API_URL in .env to go live</Badge>
          </footer>
        )}
      </div>
    </div>
  );
}
