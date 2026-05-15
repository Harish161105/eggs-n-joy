import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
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
import { Plus, Pencil, Trash2, Building2, Loader2 } from "lucide-react";
import { useSheds, useAddShed, useUpdateShed, useDeleteShed } from "@/services/hooks";
import type { Shed } from "@/types/database";

const emptyForm = { name: "", capacity: "", location: "" };

export default function ShedsPage() {
  const { data: sheds = [], isLoading } = useSheds();
  const addShed = useAddShed();
  const updateShed = useUpdateShed();
  const deleteShed = useDeleteShed();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editShed, setEditShed] = useState<Shed | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const openNewDialog = () => {
    setEditShed(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (shed: Shed) => {
    setEditShed(shed);
    setFormData({
      name: shed.name,
      capacity: shed.capacity?.toString() || "",
      location: shed.location || "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: formData.name,
        capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
        location: formData.location || undefined,
      };
      if (editShed) {
        await updateShed.mutateAsync({ id: editShed.id, data: payload });
      } else {
        await addShed.mutateAsync(payload);
      }
      setIsDialogOpen(false);
    } catch {
      // error toast handled inside hook
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this shed?")) return;
    try {
      await deleteShed.mutateAsync(id);
    } catch {
      // error toast handled inside hook
    }
  };

  const isSaving = addShed.isPending || updateShed.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Sheds Management"
        description="Manage your poultry sheds and housing"
        actions={
          <Button onClick={openNewDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Shed
          </Button>
        }
      />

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
                  <th className="w-12">#</th>
                  <th>Shed Name</th>
                  <th>Location</th>
                  <th className="text-right">Capacity</th>
                  <th className="text-right">Created</th>
                  <th className="w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sheds.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted-foreground">
                      No sheds found. Add your first shed to get started.
                    </td>
                  </tr>
                ) : (
                  sheds.map((shed, i) => (
                    <tr key={shed.id}>
                      <td className="text-muted-foreground">{i + 1}</td>
                      <td className="font-medium">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          {shed.name}
                        </div>
                      </td>
                      <td>{shed.location || "-"}</td>
                      <td className="text-right">{shed.capacity?.toLocaleString() || "-"}</td>
                      <td className="text-right text-muted-foreground">
                        {new Date(shed.created_date).toLocaleDateString()}
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditDialog(shed)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleDelete(shed.id)}
                            disabled={deleteShed.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editShed ? "Edit Shed" : "Add New Shed"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Shed Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Shed A"
              />
            </div>
            <div className="space-y-2">
              <Label>Capacity (birds)</Label>
              <Input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                placeholder="e.g., 2000"
              />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., North Wing"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving || !formData.name}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editShed ? "Save Changes" : "Add Shed"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}