import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  Wheat,
  Receipt,
  Users,
  Wallet,
  FileBarChart,
  Egg,
  Warehouse,
  ChevronDown,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem {
  title: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: { title: string; path: string }[];
}

const navItems: NavItem[] = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  {
    title: "Farm Setup",
    path: "/farm-setup",
    icon: Building2,
    children: [
      { title: "Sheds", path: "/farm-setup/sheds" },
      { title: "Flocks", path: "/farm-setup/flocks" },
    ],
  },
  { title: "Daily Operations", path: "/daily-operations", icon: CalendarDays },
  {
    title: "Feed Management",
    path: "/feed",
    icon: Wheat,
    children: [
      { title: "Raw Materials", path: "/feed/materials" },
      { title: "Formulas", path: "/feed/formulas" },
      { title: "Production", path: "/feed/production" },
    ],
  },
  {
    title: "Sales & Billing",
    path: "/sales",
    icon: Receipt,
    children: [
      { title: "New Sale", path: "/sales/new" },
      { title: "Sales History", path: "/sales/history" },
      { title: "Buyers", path: "/sales/buyers" },
    ],
  },
  { title: "Inventory", path: "/inventory", icon: Warehouse },
  { title: "Vendors", path: "/vendors", icon: Users },
  { title: "Expenses", path: "/expenses", icon: Wallet },
  { title: "Reports", path: "/reports", icon: FileBarChart },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    "/farm-setup": true,
    "/feed": true,
    "/sales": true,
  });

  const toggleExpand = (path: string) => {
    setExpanded((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="w-56 bg-sidebar text-sidebar-foreground flex flex-col h-screen border-r border-sidebar-border">
      {/* App Header */}
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
        <Egg className="h-6 w-6 text-sidebar-primary mr-2" />
        <span className="font-bold text-lg tracking-tight">Eggs n Joy</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3">
        <ul className="space-y-0.5 px-2">
          {navItems.map((item) => (
            <li key={item.path}>
              {item.children ? (
                <>
                  <button
                    onClick={() => toggleExpand(item.path)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 rounded text-sm transition-colors",
                      isActive(item.path)
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "hover:bg-sidebar-accent/50 text-sidebar-muted"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      {item.title}
                    </span>
                    {expanded[item.path] ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                  {expanded[item.path] && (
                    <ul className="mt-1 ml-4 space-y-0.5 border-l border-sidebar-border pl-3">
                      {item.children.map((child) => (
                        <li key={child.path}>
                          <NavLink
                            to={child.path}
                            className={({ isActive }) =>
                              cn(
                                "block px-3 py-1.5 rounded text-sm transition-colors",
                                isActive
                                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                                  : "hover:bg-sidebar-accent/50 text-sidebar-muted"
                              )
                            }
                          >
                            {child.title}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "hover:bg-sidebar-accent/50 text-sidebar-muted"
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.title}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer — user info + logout */}
      <div className="p-3 border-t border-sidebar-border space-y-2">
        {/* Logged in user */}
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="h-7 w-7 rounded-full bg-sidebar-primary/20 flex items-center justify-center text-xs font-bold text-sidebar-primary uppercase">
            {user?.username?.[0] ?? "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{user?.username ?? "Admin"}</p>
            <p className="text-xs text-sidebar-muted opacity-60">Administrator</p>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm text-sidebar-muted hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>

        <p className="text-xs text-sidebar-muted opacity-40 px-1">v1.0.0</p>
      </div>
    </aside>
  );
}