import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, Wallet, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useExpenses, useAddExpense, useUpdateExpense, useDeleteExpense } from "@/services/hooks";
import type { Expense, ExpenseCategory } from "@/types/database";

const expenseCategories: { value: ExpenseCategory; label: string }[] = [
  { value: "medicine", label: "Medicine" },
  { value: "vaccine", label: "Vaccine" },
  { value: "labor", label: "Labor" },
  { value: "electricity", label: "Electricity" },
  { value: "transport", label: "Transport" },
  { value: "feed", label: "Feed Purchase" },
  { value: "misc", label: "Miscellaneous" },
  { value: "other", label: "Other" },
];

const emptyForm = {
  date: new Date().toISOString().split("T")[0],
  category: "" as ExpenseCategory | "",
  amount: "",
  description: "",
  receipt_number: "",
};

export default function ExpensesPage() {
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const { data: expenses = [], isLoading } = useExpenses(
    filterCategory !== "all" ? { category: filterCategory } : undefined
  );
  const addExpense = useAddExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();

  const totalAmount = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const openNewDialog = () => {
    setEditExpense(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (expense: Expense) => {
    setEditExpense(expense);
    setFormData({
      date: expense.date,
      category: expense.category,
      amount: expense.amount.toString(),
      description: expense.description || "",
      receipt_number: expense.receipt_number || "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        date: formData.date,
        category: formData.category,
        amount: parseFloat(formData.amount),
        description: formData.description || null,
        receipt_number: formData.receipt_number || null,
      };
      if (editExpense) {
        await updateExpense.mutateAsync({ id: editExpense.id, data: payload });
      } else {
        await addExpense.mutateAsync(payload);
      }
      setIsDialogOpen(false);
    } catch { /* error toast in hook */ }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this expense?")) return;
    try { await deleteExpense.mutateAsync(id); } catch { /* error toast in hook */ }
  };

  const getCategoryLabel = (category: string) =>
    expenseCategories.find((c) => c.value === category)?.label || category;

  const isSaving = addExpense.isPending || updateExpense.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Expenses"
        description="Track farm expenses and costs"
        actions={
          <Button onClick={openNewDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Wallet className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total (Filtered)</p>
                <p className="text-xl font-bold">₹{totalAmount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent className="bg-popover">
            <SelectItem value="all">All Categories</SelectItem>
            {expenseCategories.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
            ))}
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
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Receipt #</th>
                  <th className="text-right">Amount (₹)</th>
                  <th className="w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No expenses found.</td></tr>
                ) : (
                  expenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>{new Date(expense.date).toLocaleDateString()}</td>
                      <td>
                        <span className="status-badge bg-muted text-muted-foreground">
                          {getCategoryLabel(expense.category)}
                        </span>
                      </td>
                      <td>{expense.description || "-"}</td>
                      <td className="text-muted-foreground">{expense.receipt_number || "-"}</td>
                      <td className="text-right font-medium">₹{Number(expense.amount).toLocaleString()}</td>
                      <td className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(expense)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(expense.id)} disabled={deleteExpense.isPending}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {expenses.length > 0 && (
                <tfoot>
                  <tr className="bg-muted/50 font-medium">
                    <td colSpan={4}>Total</td>
                    <td className="text-right">₹{totalAmount.toLocaleString()}</td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editExpense ? "Edit Expense" : "Add New Expense"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v as ExpenseCategory })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent className="bg-popover">
                    {expenseCategories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Amount (₹) *</Label>
                <Input type="number" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Receipt Number</Label>
                <Input value={formData.receipt_number} onChange={(e) => setFormData({ ...formData, receipt_number: e.target.value })} placeholder="Optional" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Add details..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving || !formData.category || !formData.amount}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editExpense ? "Save Changes" : "Save Expense"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}