import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Egg, TrendingUp, AlertTriangle, DollarSign, Users, Wheat, ArrowUpRight, ArrowDownRight, Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useDashboardStats, useEggTrend, useFeedByFlock, useRecentActivity } from "@/services/hooks";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: eggTrendData = [] } = useEggTrend(7);
  const { data: feedUsageData = [] } = useFeedByFlock();
  const { data: activity } = useRecentActivity();

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Farm Overview" description="Daily production summary and key metrics" />

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Eggs</p>
                <p className="text-2xl font-bold">{(stats?.totalEggsToday ?? 0).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">{(stats?.totalEggsWeek ?? 0).toLocaleString()} this week</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Egg className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Birds</p>
                <p className="text-2xl font-bold">{(stats?.totalBirds ?? 0).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">{stats?.activeFlocks ?? 0} active flocks</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <Users className="h-5 w-5 text-accent-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Mortality Today</p>
                <p className="text-2xl font-bold">{stats?.mortalityToday ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-1">{stats?.mortalityWeek ?? 0} this week</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Sales</p>
                <p className="text-2xl font-bold">₹{(stats?.todaysSales ?? 0).toLocaleString()}</p>
                <p className="text-xs text-warning mt-1">₹{(stats?.pendingPayments ?? 0).toLocaleString()} pending</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Weekly Egg Production
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={eggTrendData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="label" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px" }} />
                  <Line type="monotone" dataKey="eggs" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Wheat className="h-4 w-4" />
              Feed Usage (kg)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feedUsageData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="flock" type="category" className="text-xs" width={70} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px" }} />
                  <Bar dataKey="feed" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Recent Productions</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="table-desktop">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Flock</th>
                  <th className="text-right">Eggs</th>
                  <th className="text-right">Mortality</th>
                </tr>
              </thead>
              <tbody>
                {(activity?.productions ?? []).length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-6 text-muted-foreground">No recent data</td></tr>
                ) : (
                  activity?.productions.map((p: any, i: number) => (
                    <tr key={i}>
                      <td className="text-muted-foreground">{new Date(p.date).toLocaleDateString()}</td>
                      <td>{p.batch_number}</td>
                      <td className="text-right font-medium">{p.eggs}</td>
                      <td className="text-right text-destructive">{p.mortality}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Recent Sales</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="table-desktop">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Buyer</th>
                  <th className="text-right">Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(activity?.sales ?? []).length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-6 text-muted-foreground">No recent sales</td></tr>
                ) : (
                  activity?.sales.map((s: any, i: number) => (
                    <tr key={i}>
                      <td className="font-medium text-xs">{s.invoice_number}</td>
                      <td>{s.buyer_name || "-"}</td>
                      <td className="text-right">₹{Number(s.total_amount).toLocaleString()}</td>
                      <td>
                        <span className={`status-badge ${s.payment_status === "paid" ? "status-active" : "status-pending"}`}>
                          {s.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}