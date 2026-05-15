import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Factory, Loader2 } from "lucide-react";
import { useFeedProduction, useAddFeedProduction, useFeedFormulas } from "@/services/hooks";

const today = new Date().toISOString().split("T")[0];

const emptyForm = {
  date: today,
  formula_id: "",
  quantity_produced: "",
  notes: "",
};

export default function FeedProductionPage() {
  const { data: productions = [], isLoading } = useFeedProduction();
  const { data: formulas = [] } = useFeedFormulas();
  const addProduction = useAddFeedProduction();

  const [formData, setFormData] = useState(emptyForm);

  const handleAdd = async () => {
    if (!formData.quantity_produced) return;
    try {
      await addProduction.mutateAsync({
        date: formData.date,
        formula_id: formData.formula_id ? Number(formData.formula_id) : null,
        quantity_produced: Number(formData.quantity_produced),
        notes: formData.notes || null,
      });
      setFormData(emptyForm);
    } catch {
      // error toast handled inside hook
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Feed Production"
        description="Record feed manufacturing batches"
      />

      {/* Quick Entry */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Factory className="h-4 w-4" />
            New Production Entry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 items-end">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Formula</Label>
              <Select
                value={formData.formula_id}
                onValueChange={(v) => setFormData({ ...formData, formula_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select formula" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {formulas.map((f: any) => (
                    <SelectItem key={f.id} value={String(f.id)}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Quantity (kg)</Label>
              <Input
                type="number"
                placeholder="500"
                value={formData.quantity_produced}
                onChange={(e) => setFormData({ ...formData, quantity_produced: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Input
                placeholder="Optional"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <Button
              onClick={handleAdd}
              disabled={addProduction.isPending || !formData.quantity_produced}
            >
              {addProduction.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Add Production
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Production History */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Production History</CardTitle>
        </CardHeader>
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
                  <th>Formula</th>
                  <th className="text-right">Quantity (kg)</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {productions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-muted-foreground">
                      No production records yet.
                    </td>
                  </tr>
                ) : (
                  productions.map((prod: any) => (
                    <tr key={prod.id}>
                      <td>{new Date(prod.date).toLocaleDateString()}</td>
                      <td className="font-medium">{prod.formula_name || "-"}</td>
                      <td className="text-right">{Number(prod.quantity_produced).toLocaleString()}</td>
                      <td className="text-muted-foreground">{prod.notes || "-"}</td>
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