import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Phone, MapPin, Loader2 } from "lucide-react";
import { useVendors, useAddVendor, useUpdateVendor, useDeleteVendor } from "@/services/hooks";
import type { Vendor } from "@/types/database";

const emptyForm = { name: "", contact: "", address: "", notes: "" };

export default function VendorsPage() {
  const { data: vendors = [], isLoading } = useVendors();
  const addVendor = useAddVendor();
  const updateVendor = useUpdateVendor();
  const deleteVendor = useDeleteVendor();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editVendor, setEditVendor] = useState<Vendor | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const openNewDialog = () => {
    setEditVendor(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (vendor: Vendor) => {
    setEditVendor(vendor);
    setFormData({ name: vendor.name, contact: vendor.contact || "", address: vendor.address || "", notes: vendor.notes || "" });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = { name: formData.name, contact: formData.contact || null, address: formData.address || null, notes: formData.notes || null };
      if (editVendor) {
        await updateVendor.mutateAsync({ id: editVendor.id, data: payload });
      } else {
        await addVendor.mutateAsync(payload);
      }
      setIsDialogOpen(false);
    } catch { /* error toast in hook */ }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this vendor?")) return;
    try { await deleteVendor.mutateAsync(id); } catch { /* error toast in hook */ }
  };

  const isSaving = addVendor.isPending || updateVendor.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Vendors"
        description="Manage suppliers and vendor contacts"
        actions={
          <Button onClick={openNewDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Vendor
          </Button>
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : vendors.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No vendors yet. Add your first vendor.</div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {vendors.map((vendor) => (
            <Card key={vendor.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">{vendor.name}</h3>
                    {vendor.contact && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />{vendor.contact}
                      </div>
                    )}
                    {vendor.address && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />{vendor.address}
                      </div>
                    )}
                    {vendor.notes && <p className="text-sm text-muted-foreground mt-2">{vendor.notes}</p>}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(vendor)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(vendor.id)} disabled={deleteVendor.isPending}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editVendor ? "Edit Vendor" : "Add New Vendor"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Vendor Name *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., Agro Supplies Ltd" />
            </div>
            <div className="space-y-2">
              <Label>Contact Number</Label>
              <Input value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} placeholder="e.g., 9876543210" />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="e.g., Industrial Area, Phase 2" />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Add any notes..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving || !formData.name}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editVendor ? "Save Changes" : "Add Vendor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}