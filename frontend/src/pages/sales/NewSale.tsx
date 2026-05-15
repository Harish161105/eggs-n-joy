import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Printer, FileText, Save, Warehouse, AlertTriangle, Loader2 } from "lucide-react";
import { useBuyers, useAddSale, useInventorySummary } from "@/services/hooks";
import { useNavigate } from "react-router-dom";

interface SaleItem {
  eggs_good: number;
  eggs_cracked: number;
  rate_good: number;
  rate_cracked: number;
}

export default function NewSale() {
  const navigate = useNavigate();
  const { data: buyers = [] } = useBuyers();
  const { data: inventory = [] } = useInventorySummary();
  const addSale = useAddSale();

  const [selectedBuyer, setSelectedBuyer] = useState("");
  const [saleDate, setSaleDate] = useState(new Date().toISOString().split("T")[0]);
  const [item, setItem] = useState<SaleItem>({ eggs_good: 0, eggs_cracked: 0, rate_good: 5.5, rate_cracked: 3.0 });
  const [notes, setNotes] = useState("");

  const buyer = buyers.find((b: any) => b.id.toString() === selectedBuyer);

  const totalGood = item.eggs_good * item.rate_good;
  const totalCracked = item.eggs_cracked * item.rate_cracked;
  const grandTotal = totalGood + totalCracked;
  const totalEggs = item.eggs_good + item.eggs_cracked;

  const totalGoodAvailable = inventory.reduce((s: number, i: any) => s + Number(i.good_eggs || 0), 0);
  const totalCrackedAvailable = inventory.reduce((s: number, i: any) => s + Number(i.cracked_eggs || 0), 0);
  const goodExceeds = item.eggs_good > totalGoodAvailable;
  const crackedExceeds = item.eggs_cracked > totalCrackedAvailable;

  const handleSave = async (status: "paid" | "pending") => {
    if (!totalEggs) return;
    try {
      await addSale.mutateAsync({
        buyer_id: selectedBuyer ? Number(selectedBuyer) : null,
        sale_date: saleDate,
        total_eggs: totalEggs,
        cracked_eggs: item.eggs_cracked,
        rate_per_egg: item.rate_good,
        total_amount: grandTotal,
        payment_status: status,
        notes: notes || null,
      });
      navigate("/sales/history");
    } catch { /* error toast in hook */ }
  };

  // Auto-fill buyer rate when buyer is selected
  const handleBuyerChange = (val: string) => {
    setSelectedBuyer(val);
    const b = buyers.find((b: any) => b.id.toString() === val);
    if (b?.rate_per_egg) setItem((prev) => ({ ...prev, rate_good: Number(b.rate_per_egg) }));
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Create New Sale"
        description="Generate invoice and record egg sale"
        actions={
          <Button variant="outline" className="gap-2" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Invoice
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-4">
        {/* Sale Form */}
        <div className="col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Sale Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Sale Date</Label>
                  <Input type="date" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Buyer</Label>
                  <Select value={selectedBuyer} onValueChange={handleBuyerChange}>
                    <SelectTrigger><SelectValue placeholder="Select buyer" /></SelectTrigger>
                    <SelectContent className="bg-popover">
                      {buyers.map((b: any) => (
                        <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {buyer && (
                <div className="p-3 bg-muted/50 rounded-md text-sm grid grid-cols-3 gap-4">
                  <div><span className="text-muted-foreground">Contact:</span> {buyer.contact}</div>
                  <div><span className="text-muted-foreground">Address:</span> {buyer.address}</div>
                  <div><span className="text-muted-foreground">Terms:</span> {buyer.payment_terms}</div>
                </div>
              )}

              {/* Available inventory summary */}
              <div className="p-3 bg-accent/50 rounded-md text-sm flex items-center gap-3">
                <Warehouse className="h-4 w-4 text-accent-foreground" />
                <div className="flex gap-6">
                  <div><span className="text-muted-foreground">Available Good:</span> <span className="font-semibold">{totalGoodAvailable.toLocaleString()}</span></div>
                  <div><span className="text-muted-foreground">Available Cracked:</span> <span className="font-semibold">{totalCrackedAvailable.toLocaleString()}</span></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Items</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-medium">Item</th>
                    <th className="text-right p-2 font-medium w-32">Quantity</th>
                    <th className="text-right p-2 font-medium w-32">Rate (₹)</th>
                    <th className="text-right p-2 font-medium w-32">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2">Good Eggs</td>
                    <td className="p-2">
                      <Input type="number" min="0" value={item.eggs_good || ""} onChange={(e) => setItem({ ...item, eggs_good: parseInt(e.target.value) || 0 })} className={`h-8 text-right ${goodExceeds ? "border-destructive" : ""}`} />
                      {goodExceeds && <div className="flex items-center gap-1 text-destructive text-xs mt-1"><AlertTriangle className="h-3 w-3" />Exceeds stock ({totalGoodAvailable})</div>}
                    </td>
                    <td className="p-2">
                      <Input type="number" min="0" step="0.1" value={item.rate_good || ""} onChange={(e) => setItem({ ...item, rate_good: parseFloat(e.target.value) || 0 })} className="h-8 text-right" />
                    </td>
                    <td className="p-2 text-right font-medium">₹{totalGood.toFixed(2)}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2">Cracked Eggs</td>
                    <td className="p-2">
                      <Input type="number" min="0" value={item.eggs_cracked || ""} onChange={(e) => setItem({ ...item, eggs_cracked: parseInt(e.target.value) || 0 })} className={`h-8 text-right ${crackedExceeds ? "border-destructive" : ""}`} />
                      {crackedExceeds && <div className="flex items-center gap-1 text-destructive text-xs mt-1"><AlertTriangle className="h-3 w-3" />Exceeds stock ({totalCrackedAvailable})</div>}
                    </td>
                    <td className="p-2">
                      <Input type="number" min="0" step="0.1" value={item.rate_cracked || ""} onChange={(e) => setItem({ ...item, rate_cracked: parseFloat(e.target.value) || 0 })} className="h-8 text-right" />
                    </td>
                    <td className="p-2 text-right font-medium">₹{totalCracked.toFixed(2)}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50 font-semibold">
                    <td className="p-2">Total</td>
                    <td className="p-2 text-right">{totalEggs}</td>
                    <td className="p-2"></td>
                    <td className="p-2 text-right text-lg">₹{grandTotal.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>

              <div className="mt-4">
                <Label>Notes</Label>
                <Textarea placeholder="Add any notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2" rows={2} />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => handleSave("paid")} className="gap-2" disabled={addSale.isPending || !totalEggs}>
              {addSale.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save as Paid
            </Button>
            <Button variant="secondary" onClick={() => handleSave("pending")} className="gap-2" disabled={addSale.isPending || !totalEggs}>
              <FileText className="h-4 w-4" />
              Save as Pending
            </Button>
          </div>
        </div>

        {/* Invoice Preview */}
        <Card>
          <CardHeader className="pb-3 print:hidden">
            <CardTitle className="text-base">Invoice Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md p-4 bg-white text-sm space-y-4">
              <div className="text-center border-b pb-3">
                <h3 className="font-bold text-lg">Eggs n Joy</h3>
                <p className="text-xs text-muted-foreground">Poultry Farm • Tax Invoice</p>
              </div>
              <div className="flex justify-between text-xs">
                <div>
                  <div className="font-medium">Date: {saleDate}</div>
                </div>
                {buyer && (
                  <div className="text-right">
                    <div className="font-medium">Bill To:</div>
                    <div>{buyer.name}</div>
                    <div className="text-muted-foreground">{buyer.contact}</div>
                  </div>
                )}
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-1">Item</th>
                    <th className="text-right py-1">Qty</th>
                    <th className="text-right py-1">Rate</th>
                    <th className="text-right py-1">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {item.eggs_good > 0 && (
                    <tr className="border-b">
                      <td className="py-1">Good Eggs</td>
                      <td className="text-right">{item.eggs_good}</td>
                      <td className="text-right">₹{item.rate_good}</td>
                      <td className="text-right">₹{totalGood.toFixed(2)}</td>
                    </tr>
                  )}
                  {item.eggs_cracked > 0 && (
                    <tr className="border-b">
                      <td className="py-1">Cracked Eggs</td>
                      <td className="text-right">{item.eggs_cracked}</td>
                      <td className="text-right">₹{item.rate_cracked}</td>
                      <td className="text-right">₹{totalCracked.toFixed(2)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="font-bold">
                    <td colSpan={3} className="py-2">Grand Total</td>
                    <td className="text-right py-2">₹{grandTotal.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
              {notes && <div className="text-xs border-t pt-2"><span className="text-muted-foreground">Notes:</span> {notes}</div>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}