import { useLocation } from "react-router-dom";

const routeTitles: Record<string, string> = {
  "/": "Dashboard",
  "/farm-setup": "Farm Setup",
  "/farm-setup/sheds": "Sheds Management",
  "/farm-setup/flocks": "Flocks Management",
  "/daily-operations": "Daily Operations",
  "/feed": "Feed Management",
  "/feed/materials": "Raw Materials",
  "/feed/formulas": "Feed Formulas",
  "/feed/production": "Feed Production",
  "/sales": "Sales & Billing",
  "/sales/new": "New Sale",
  "/sales/history": "Sales History",
  "/sales/buyers": "Egg Buyers",
  "/inventory": "Egg Inventory",
  "/vendors": "Vendors",
  "/expenses": "Expenses",
  "/reports": "Reports",
};

export function AppHeader() {
  const location = useLocation();
  const title = routeTitles[location.pathname] || "Eggs n Joy";

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="h-12 bg-card border-b flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        <span className="text-sm text-muted-foreground">{currentDate}</span>
      </div>
    </header>
  );
}