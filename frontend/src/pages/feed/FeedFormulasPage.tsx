import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Pencil, FlaskConical, CheckCircle, Loader2, Trash2 } from "lucide-react";
import { useFeedFormulas, useAddFeedFormula, useRawMaterials } from "@/services/hooks";

const emptyForm = {
  name: "",
  protein_percentage: "",
  energy_kcal: "",
  is_active: true,
  ingredients: [] as { material_id: string; percentage: string }[],
};

export default function FeedFormulasPage() {
  const { data: formulas = [], isLoading } = useFeedFormulas();
  const { data: materials = [] } = useRawMaterials();
  const addFormula = useAddFeedFormula();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const openNewDialog = () => {
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const addIngredientRow = () => {
    setFormData({
      ...formData,
      ingredients: [...formData.ingredients, { material_id: "", percentage: "" }],
    });
  };

  const removeIngredientRow = (index: number) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    });
  };

  const updateIngredient = (index: number, field: "material_id" | "percentage", value: string) => {
    const updated = formData.ingredients.map((ing, i) =>
      i === index ? { ...ing, [field]: value } : ing
    );
    setFormData({ ...formData, ingredients: updated });
  };

  const handleSave = async () => {
    try {
      await addFormula.mutateAsync({
        name: formData.name,
        protein_percentage: formData.protein_percentage ? Number(formData.protein_percentage) : null,
        energy_kcal: formData.energy_kcal ? Number(formData.energy_kcal) : null,
        is_active: formData.is_active,
        ingredients: formData.ingredients
          .filter((i) => i.material_id && i.percentage)
          .map((i) => ({ material_id: Number(i.material_id), percentage: Number(i.percentage) })),
      });
      setIsDialogOpen(false);
    } catch {
      // error toast handled inside hook
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Feed Formulas"
        description="Manage feed composition and recipes"
        actions={
          <Button className="gap-2" onClick={openNewDialog}>
            <Plus className="h-4 w-4" />
            New Formula
          </Button>
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : formulas.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No formulas yet. Create your first feed formula.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {formulas.map((formula) => (
            <Card key={formula.id} className={!formula.is_active ? "opacity-60" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">{formula.name}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    {formula.is_active && (
                      <span className="status-badge status-active flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Active
                      </span>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-6 mb-4">
                  {formula.protein_percentage != null && (
                    <div>
                      <p className="text-sm text-muted-foreground">Protein</p>
                      <p className="font-semibold">{formula.protein_percentage}%</p>
                    </div>
                  )}
                  {formula.energy_kcal != null && (
                    <div>
                      <p className="text-sm text-muted-foreground">Energy</p>
                      <p className="font-semibold">{formula.energy_kcal} kcal</p>
                    </div>
                  )}
                </div>
                {formula.ingredients && formula.ingredients.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Ingredients:</p>
                    <div className="flex flex-wrap gap-1">
                      {formula.ingredients.map((ing: any, i: number) => (
                        <span key={i} className="text-xs bg-muted px-2 py-1 rounded">
                          {ing.material_name} {ing.percentage}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* New Formula Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Feed Formula</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Formula Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Layer Mash"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Protein %</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.protein_percentage}
                  onChange={(e) => setFormData({ ...formData, protein_percentage: e.target.value })}
                  placeholder="16.0"
                />
              </div>
              <div className="space-y-2">
                <Label>Energy (kcal)</Label>
                <Input
                  type="number"
                  value={formData.energy_kcal}
                  onChange={(e) => setFormData({ ...formData, energy_kcal: e.target.value })}
                  placeholder="2700"
                />
              </div>
            </div>

            {/* Ingredients */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Ingredients</Label>
                <Button type="button" variant="outline" size="sm" onClick={addIngredientRow}>
                  <Plus className="h-3 w-3 mr-1" /> Add
                </Button>
              </div>

              {formData.ingredients.length === 0 && (
                <p className="text-sm text-muted-foreground">No ingredients added yet.</p>
              )}

              {formData.ingredients.map((ing, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <select
                    className="flex-1 border rounded-md px-3 py-2 text-sm bg-background"
                    value={ing.material_id}
                    onChange={(e) => updateIngredient(i, "material_id", e.target.value)}
                  >
                    <option value="">Select material</option>
                    {materials.map((m: any) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="number"
                    className="w-24"
                    placeholder="%"
                    value={ing.percentage}
                    onChange={(e) => updateIngredient(i, "percentage", e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive shrink-0"
                    onClick={() => removeIngredientRow(i)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={addFormula.isPending || !formData.name}>
              {addFormula.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Save Formula
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}