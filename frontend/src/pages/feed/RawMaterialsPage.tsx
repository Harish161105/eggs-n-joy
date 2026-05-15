import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, AlertTriangle, Package, Loader2 } from "lucide-react";
import { useRawMaterials, useAddRawMaterial, useUpdateRawMaterial, useDeleteRawMaterial, useVendors } from "@/services/hooks";
import type { RawMaterial } from "@/types/database";

const emptyForm = { name: "", unit: "kg", current_stock: "", min_stock_level: "", vendor_id: "" };

export default function RawMaterialsPage() {
  const { data: materials = [], isLoading } = useRawMaterials();
  const { data: vendors = [] } = useVendors();
  const addMaterial = useAddRawMaterial();
  const updateMaterial = useUpdateRawMaterial();
  const deleteMaterial = useDeleteRawMaterial();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editMaterial, setEditMaterial] = useState<RawMaterial | null>(null);
  const [showLowStock, setShowLowStock] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const lowStockItems = materials.filter(
    (m: any) => m.min_stock_level && Number(m.current_stock) < Number(m.min_stock_level)
  );
  const filteredMaterials = showLowStock ? lowStockItems : materials;

  const openNewDialog = () => {
    setEditMaterial(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (material: RawMaterial) => {
    setEditMaterial(material);
    setFormData({
      name: material.name,
      unit: material.unit || "kg",
      current_stock: material.current_stock?.toString() || "",
      min_stock_level: material.min_stock_level?.toString() || "",
      vendor_id: material.vendor_id?.toString() || "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: formData.name,
        unit: formData.unit,
        current_stock: formData.current_stock ? Number(formData.current_stock) : 0,
        min_stock_level: formData.min_stock_level ? Number(formData.min_stock_level) : null,
        vendor_id: formData.vendor_id ? Number(formData.vendor_id) : null,
      };
      if (editMaterial) {
        await updateMaterial.mutateAsync({ id: editMaterial.id, data: payload });
      } else {
        await addMaterial.mutateAsync(payload);
      }
      setIsDialogOpen(false);
    } catch { /* error toast in hook */ }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this material?")) return;
    try { await deleteMaterial.mutateAsync(id); } catch { /* error toast in hook */ }
  };

  const isSaving = addMaterial.isPending || updateMaterial.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Raw Materials"
        description="Manage feed ingredients and stock levels"
        actions={
          <Button className="gap-2" onClick={openNewDialog}>
            <Plus className="h-4 w-4" />
            Add Material
          </Button>
        }
      />

      {lowStockItems.length > 0 && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <div className="flex-1">
                <p className="font-medium text-warning">{lowStockItems.length} item(s) below minimum stock level</p>
                <p className="text-sm text-muted-foreground">{lowStockItems.map((m: any) => m.name).join(", ")}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowLowStock(!showLowStock)}>
                {showLowStock ? "Show All" : "Show Low Stock"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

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
                  <th>Material</th>
                  <th>Unit</th>
                  <th className="text-right">Current Stock</th>
                  <th className="text-right">Min Level</th>
                  <th>Vendor</th>
                  <th>Status</th>
                  <th className="w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaterials.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No materials found.</td></tr>
                ) : (
                  filteredMaterials.map((material: any) => {
                    const isLow = material.min_stock_level && Number(material.current_stock) < Number(material.min_stock_level);
                    return (
                      <tr key={material.id}>
                        <td className="font-medium">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            {material.name}
                          </div>
                        </td>
                        <td>{material.unit}</td>
                        <td className={`text-right font-medium ${isLow ? "text-destructive" : ""}`}>
                          {Number(material.current_stock).toLocaleString()}
                        </td>
                        <td className="text-right text-muted-foreground">
                          {material.min_stock_level ? Number(material.min_stock_level).toLocaleString() : "-"}
                        </td>
                        <td>{material.vendor_name || "-"}</td>
                        <td>
                          {isLow ? (
                            <span className="status-badge status-pending">Low Stock</span>
                          ) : (
                            <span className="status-badge status-active">OK</span>
                          )}
                        </td>
                        <td className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(material)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(material.id)} disabled={deleteMaterial.isPending}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editMaterial ? "Edit Material" : "Add Raw Material"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Material Name *</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., Maize" />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select value={formData.unit} onValueChange={(v) => setFormData({ ...formData, unit: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="bags">bags</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Current Stock</Label>
                <Input type="number" value={formData.current_stock} onChange={(e) => setFormData({ ...formData, current_stock: e.target.value })} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Min Stock Level</Label>
                <Input type="number" value={formData.min_stock_level} onChange={(e) => setFormData({ ...formData, min_stock_level: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Vendor</Label>
              <Select value={formData.vendor_id} onValueChange={(v) => setFormData({ ...formData, vendor_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select vendor (optional)" /></SelectTrigger>
                <SelectContent className="bg-popover">
                  {vendors.map((v: any) => (
                    <SelectItem key={v.id} value={v.id.toString()}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving || !formData.name}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editMaterial ? "Save Changes" : "Add Material"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}