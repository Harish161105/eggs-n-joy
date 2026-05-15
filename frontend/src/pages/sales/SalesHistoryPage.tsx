import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, CheckCircle, Loader2 } from "lucide-react";
import { useSales, useUpdatePaymentStatus } from "@/services/hooks";

export default function SalesHistoryPage() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: sales = [], isLoading } = useSales();
  const updatePayment = useUpdatePaymentStatus();

  const filteredSales = sales.filter((sale: any) => {
    const matchesStatus = filterStatus === "all" || sale.payment_status === filterStatus;
    const matchesSearch =
      searchTerm === "" ||
      sale.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.buyer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalAmount = filteredSales.reduce((sum: number, s: any) => sum + Number(s.total_amount), 0);
  const pendingAmount = filteredSales
    .filter((s: any) => s.payment_status === "pending")
    .reduce((sum: number, s: any) => sum + Number(s.total_amount), 0);

  const markAsPaid = async (id: number) => {
    try { await updatePayment.mutateAsync({ id, status: "paid" }); } catch { /* toast in hook */ }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Sales History" description="View all egg sales and invoices" />

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Sales</p>
            <p className="text-2xl font-bold">₹{totalAmount.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending Payments</p>
            <p className="text-2xl font-bold text-warning">₹{pendingAmount.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Invoices</p>
            <p className="text-2xl font-bold">{filteredSales.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by invoice or buyer..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Payment Status" />
          </SelectTrigger>
          <SelectContent className="bg-popover">
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <table className="table-desktop">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Date</th>
                  <th>Buyer</th>
                  <th className="text-right">Eggs</th>
                  <th className="text-right">Rate (₹)</th>
                  <th className="text-right">Amount (₹)</th>
                  <th>Status</th>
                  <th className="w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8 text-muted-foreground">No sales found.</td></tr>
                ) : (
                  filteredSales.map((sale: any) => (
                    <tr key={sale.id}>
                      <td className="font-medium">{sale.invoice_number}</td>
                      <td>{new Date(sale.sale_date).toLocaleDateString()}</td>
                      <td>{sale.buyer_name || "-"}</td>
                      <td className="text-right">{Number(sale.total_eggs).toLocaleString()}</td>
                      <td className="text-right">₹{sale.rate_per_egg}</td>
                      <td className="text-right font-medium">₹{Number(sale.total_amount).toLocaleString()}</td>
                      <td>
                        <span className={`status-badge ${sale.payment_status === "paid" ? "status-active" : "status-pending"}`}>
                          {sale.payment_status}
                        </span>
                      </td>
                      <td className="text-right">
                        {sale.payment_status === "pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs gap-1"
                            onClick={() => markAsPaid(sale.id)}
                            disabled={updatePayment.isPending}
                          >
                            <CheckCircle className="h-3 w-3" />
                            Mark Paid
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}