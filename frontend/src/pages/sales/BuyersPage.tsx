import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Phone, MapPin, User } from "lucide-react";
import type { EggBuyer } from "@/types/database";

const mockBuyers: EggBuyer[] = [
  { id: 1, name: "Krishna Traders", contact: "9876543210", address: "Market Road, City Center", rate_per_egg: 5.5, payment_terms: "Cash on delivery" },
  { id: 2, name: "Fresh Mart", contact: "9876543211", address: "Main Street, Town Square", rate_per_egg: 5.0, payment_terms: "7 days credit" },
  { id: 3, name: "City Eggs", contact: "9876543212", address: "Industrial Area, Block B", rate_per_egg: 4.8, payment_terms: "15 days credit" },
  { id: 4, name: "Local Market Vendor", contact: "9876543213", address: "Weekly Market", rate_per_egg: 5.2, payment_terms: "Cash" },
];

export default function BuyersPage() {
  const [buyers, setBuyers] = useState(mockBuyers);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editBuyer, setEditBuyer] = useState<EggBuyer | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    address: "",
    rate_per_egg: "",
    payment_terms: "",
  });

  const openNewDialog = () => {
    setEditBuyer(null);
    setFormData({ name: "", contact: "", address: "", rate_per_egg: "", payment_terms: "" });
    setIsDialogOpen(true);
  };

  const openEditDialog = (buyer: EggBuyer) => {
    setEditBuyer(buyer);
    setFormData({
      name: buyer.name,
      contact: buyer.contact || "",
      address: buyer.address || "",
      rate_per_egg: buyer.rate_per_egg?.toString() || "",
      payment_terms: buyer.payment_terms || "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (editBuyer) {
      setBuyers(buyers.map((b) =>
        b.id === editBuyer.id
          ? {
              ...b,
              name: formData.name,
              contact: formData.contact || null,
              address: formData.address || null,
              rate_per_egg: parseFloat(formData.rate_per_egg) || null,
              payment_terms: formData.payment_terms || null,
            }
          : b
      ));
    } else {
      const newBuyer: EggBuyer = {
        id: Math.max(...buyers.map((b) => b.id)) + 1,
        name: formData.name,
        contact: formData.contact || null,
        address: formData.address || null,
        rate_per_egg: parseFloat(formData.rate_per_egg) || null,
        payment_terms: formData.payment_terms || null,
      };
      setBuyers([...buyers, newBuyer]);
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this buyer?")) {
      setBuyers(buyers.filter((b) => b.id !== id));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Egg Buyers"
        description="Manage buyer contacts and rates"
        actions={
          <Button onClick={openNewDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Buyer
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          <table className="table-desktop">
            <thead>
              <tr>
                <th>Buyer Name</th>
                <th>Contact</th>
                <th>Address</th>
                <th className="text-right">Rate/Egg (₹)</th>
                <th>Payment Terms</th>
                <th className="w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {buyers.map((buyer) => (
                <tr key={buyer.id}>
                  <td className="font-medium">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {buyer.name}
                    </div>
                  </td>
                  <td>
                    {buyer.contact && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {buyer.contact}
                      </div>
                    )}
                  </td>
                  <td className="text-muted-foreground">{buyer.address || "-"}</td>
                  <td className="text-right font-medium">
                    {buyer.rate_per_egg ? `₹${buyer.rate_per_egg}` : "-"}
                  </td>
                  <td>{buyer.payment_terms || "-"}</td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(buyer)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(buyer.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editBuyer ? "Edit Buyer" : "Add New Buyer"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Buyer Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Krishna Traders"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Contact Number</Label>
                <Input
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  placeholder="e.g., 9876543210"
                />
              </div>
              <div className="space-y-2">
                <Label>Rate per Egg (₹)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.rate_per_egg}
                  onChange={(e) => setFormData({ ...formData, rate_per_egg: e.target.value })}
                  placeholder="e.g., 5.50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g., Market Road, City"
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Terms</Label>
              <Input
                value={formData.payment_terms}
                onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                placeholder="e.g., Cash on delivery, 7 days credit"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!formData.name}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
