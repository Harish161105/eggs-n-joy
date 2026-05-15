import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useReports, useExpenses, useSales } from "@/services/hooks";

// Get last 30 days range as default
const defaultEnd = new Date().toISOString().split("T")[0];
const defaultStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState({ start: defaultStart, end: defaultEnd });
  const [appliedRange, setAppliedRange] = useState({ start: defaultStart, end: defaultEnd });

  const { data: reports = [], isLoading: reportsLoading } = useReports(appliedRange.start, appliedRange.end);
  const { data: expenses = [] } = useExpenses({ start: appliedRange.start, end: appliedRange.end });
  const { data: sales = [] } = useSales(appliedRange.start, appliedRange.end);

  const applyRange = () => setAppliedRange({ ...dateRange });

  const setPreset = (days: number) => {
    const end = new Date().toISOString().split("T")[0];
    const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    setDateRange({ start, end });
    setAppliedRange({ start, end });
  };

  // Aggregate production report data by date
  const productionByDate = reports.reduce((acc: any[], row: any) => {
    const existing = acc.find((r) => r.date === row.date);
    if (existing) {
      existing.eggs += Number(row.total_eggs || 0);
      existing.feed += Number(row.total_feed || 0);
      existing.mortality += Number(row.total_mortality || 0);
    } else {
      acc.push({
        date: new Date(row.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        eggs: Number(row.total_eggs || 0),
        feed: Number(row.total_feed || 0),
        mortality: Number(row.total_mortality || 0),
      });
    }
    return acc;
  }, []);

  // Flock summary
  const flockSummary = reports.reduce((acc: any[], row: any) => {
    const existing = acc.find((r) => r.batch_number === row.batch_number);
    if (existing) {
      existing.total_eggs += Number(row.total_eggs || 0);
      existing.total_mortality += Number(row.total_mortality || 0);
      existing.total_feed += Number(row.total_feed || 0);
    } else {
      acc.push({
        batch_number: row.batch_number,
        shed_name: row.shed_name,
        total_eggs: Number(row.total_eggs || 0),
        total_mortality: Number(row.total_mortality || 0),
        total_feed: Number(row.total_feed || 0),
      });
    }
    return acc;
  }, []);

  const totalEggs = productionByDate.reduce((s: number, r: any) => s + r.eggs, 0);
  const totalFeed = productionByDate.reduce((s: number, r: any) => s + r.feed, 0);
  const totalMortality = productionByDate.reduce((s: number, r: any) => s + r.mortality, 0);
  const totalSalesAmount = sales.reduce((s: number, r: any) => s + Number(r.total_amount || 0), 0);
  const totalExpensesAmount = expenses.reduce((s: number, r: any) => s + Number(r.amount || 0), 0);

  return (
    <div className="space-y-4">
      <PageHeader title="Reports" description="View production, sales, and financial reports" />

      {/* Date Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <Label className="text-sm">From:</Label>
              <Input type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} className="w-40 h-8" />
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">To:</Label>
              <Input type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} className="w-40 h-8" />
            </div>
            <Button variant="secondary" size="sm" onClick={applyRange}>Apply</Button>
            <div className="ml-auto flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPreset(7)}>Last 7 Days</Button>
              <Button variant="outline" size="sm" onClick={() => setPreset(30)}>Last 30 Days</Button>
              <Button variant="outline" size="sm" onClick={() => setPreset(90)}>Last 90 Days</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="production" className="space-y-4">
        <TabsList>
          <TabsTrigger value="production">Production</TabsTrigger>
          <TabsTrigger value="sales">Sales & Revenue</TabsTrigger>
          <TabsTrigger value="flock">Flock Performance</TabsTrigger>
        </TabsList>

        {/* Production Tab */}
        <TabsContent value="production" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Eggs</p>
                <p className="text-2xl font-bold">{totalEggs.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Feed (kg)</p>
                <p className="text-2xl font-bold">{totalFeed.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Mortality</p>
                <p className="text-2xl font-bold">{totalMortality.toLocaleString()}</p>
              </CardContent>
            </Card>
          </div>

          {reportsLoading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Daily Egg Production</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={productionByDate}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="date" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px" }} />
                        <Line type="monotone" dataKey="eggs" stroke="hsl(var(--primary))" strokeWidth={2} name="Eggs" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Daily Details</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <table className="table-desktop">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th className="text-right">Eggs</th>
                        <th className="text-right">Feed (kg)</th>
                        <th className="text-right">Mortality</th>
                        <th className="text-right">FCR</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productionByDate.length === 0 ? (
                        <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">No data for selected range.</td></tr>
                      ) : (
                        productionByDate.map((row: any) => (
                          <tr key={row.date}>
                            <td>{row.date}</td>
                            <td className="text-right font-medium">{row.eggs.toLocaleString()}</td>
                            <td className="text-right">{row.feed.toFixed(1)}</td>
                            <td className="text-right">{row.mortality}</td>
                            <td className="text-right">{row.eggs > 0 ? (row.feed / row.eggs * 100).toFixed(2) : "-"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Sales Tab */}
        <TabsContent value="sales" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Sales</p>
                <p className="text-2xl font-bold">₹{totalSalesAmount.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold">₹{totalExpensesAmount.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Net Profit</p>
                <p className={`text-2xl font-bold ${totalSalesAmount - totalExpensesAmount >= 0 ? "text-success" : "text-destructive"}`}>
                  ₹{(totalSalesAmount - totalExpensesAmount).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Sales in Period</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="table-desktop">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Date</th>
                    <th>Buyer</th>
                    <th className="text-right">Eggs</th>
                    <th className="text-right">Amount (₹)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No sales in selected range.</td></tr>
                  ) : (
                    sales.map((s: any) => (
                      <tr key={s.id}>
                        <td className="font-medium">{s.invoice_number}</td>
                        <td>{new Date(s.sale_date).toLocaleDateString()}</td>
                        <td>{s.buyer_name || "-"}</td>
                        <td className="text-right">{Number(s.total_eggs).toLocaleString()}</td>
                        <td className="text-right font-medium">₹{Number(s.total_amount).toLocaleString()}</td>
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
        </TabsContent>

        {/* Flock Performance Tab */}
        <TabsContent value="flock" className="space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Flock Performance Summary</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="table-desktop">
                <thead>
                  <tr>
                    <th>Flock</th>
                    <th>Shed</th>
                    <th className="text-right">Total Eggs</th>
                    <th className="text-right">Total Feed (kg)</th>
                    <th className="text-right">Mortality</th>
                    <th className="text-right">FCR</th>
                  </tr>
                </thead>
                <tbody>
                  {flockSummary.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No data for selected range.</td></tr>
                  ) : (
                    flockSummary.map((flock: any) => {
                      const fcr = flock.total_eggs > 0 ? (flock.total_feed / flock.total_eggs * 100).toFixed(2) : "-";
                      return (
                        <tr key={flock.batch_number}>
                          <td className="font-medium">{flock.batch_number}</td>
                          <td>{flock.shed_name || "-"}</td>
                          <td className="text-right">{flock.total_eggs.toLocaleString()}</td>
                          <td className="text-right">{flock.total_feed.toFixed(1)}</td>
                          <td className="text-right">{flock.total_mortality}</td>
                          <td className="text-right">{fcr}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}