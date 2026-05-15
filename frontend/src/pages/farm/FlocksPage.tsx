import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, MoreVertical, Loader2 } from "lucide-react";
import { useFlocks, useSheds, useAddFlock, useUpdateFlock } from "@/services/hooks";
import type { Flock } from "@/types/database";

const emptyForm = {
  shed_id: "",
  batch_number: "",
  bird_type: "Layer",
  breed: "",
  initial_count: "",
  arrival_date: "",
  expected_lay_start: "",
  status: "active" as Flock["status"],
  notes: "",
};

export default function FlocksPage() {
  const { data: flocks = [], isLoading } = useFlocks();
  const { data: sheds = [] } = useSheds();
  const addFlock = useAddFlock();
  const updateFlock = useUpdateFlock();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editFlock, setEditFlock] = useState<Flock | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [formData, setFormData] = useState(emptyForm);

  const filteredFlocks = flocks.filter(
    (f) => filterStatus === "all" || f.status === filterStatus
  );

  const openNewDialog = () => {
    setEditFlock(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (flock: Flock) => {
    setEditFlock(flock);
    setFormData({
      shed_id: flock.shed_id?.toString() || "",
      batch_number: flock.batch_number,
      bird_type: flock.bird_type || "Layer",
      breed: flock.breed || "",
      initial_count: flock.initial_count.toString(),
      arrival_date: flock.arrival_date || "",
      expected_lay_start: flock.expected_lay_start || "",
      status: flock.status,
      notes: flock.notes || "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editFlock) {
        await updateFlock.mutateAsync({
          id: editFlock.id,
          data: {
            shed_id: Number(formData.shed_id) || null,
            batch_number: formData.batch_number,
            bird_type: formData.bird_type,
            breed: formData.breed,
            initial_count: Number(formData.initial_count),
            arrival_date: formData.arrival_date || null,
            expected_lay_start: formData.expected_lay_start || null,
            status: formData.status,
            notes: formData.notes,
          },
        });
      } else {
        await addFlock.mutateAsync({
          shed_id: Number(formData.shed_id) || null,
          batch_number: formData.batch_number,
          bird_type: formData.bird_type,
          breed: formData.breed,
          initial_count: Number(formData.initial_count),
          arrival_date: formData.arrival_date || null,
          expected_lay_start: formData.expected_lay_start || null,
          notes: formData.notes,
        });
      }
      setIsDialogOpen(false);
    } catch {
      // error toast is handled inside the hook
    }
  };

  const isSaving = addFlock.isPending || updateFlock.isPending;

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: "status-badge status-active",
      sold: "status-badge bg-blue-100 text-blue-700",
      depleted: "status-badge bg-gray-100 text-gray-600",
    };
    return styles[status] || "";
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Flocks Management"
        description="Manage bird batches and flock information"
        actions={
          <Button className="gap-2" onClick={openNewDialog}>
            <Plus className="h-4 w-4" />
            Add Flock
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent className="bg-popover">
            <SelectItem value="all">All Flocks</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="depleted">Depleted</SelectItem>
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
                  <th>Batch Number</th>
                  <th>Shed</th>
                  <th>Breed</th>
                  <th className="text-right">Initial</th>
                  <th className="text-right">Current</th>
                  <th>Arrival</th>
                  <th className="text-right">Total Eggs</th>
                  <th>Status</th>
                  <th className="w-12"></th>
                </tr>
              </thead>
              <tbody>
                {filteredFlocks.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-muted-foreground">
                      No flocks found.
                    </td>
                  </tr>
                ) : (
                  filteredFlocks.map((flock) => {
                    const currentBirds = flock.initial_count - flock.total_mortality;
                    return (
                      <tr key={flock.id}>
                        <td className="font-medium">{flock.batch_number}</td>
                        <td>{flock.shed_name || "-"}</td>
                        <td>{flock.breed || "-"}</td>
                        <td className="text-right">{flock.initial_count.toLocaleString()}</td>
                        <td className="text-right font-medium">{currentBirds.toLocaleString()}</td>
                        <td>
                          {flock.arrival_date
                            ? new Date(flock.arrival_date).toLocaleDateString()
                            : "-"}
                        </td>
                        <td className="text-right">{flock.total_eggs.toLocaleString()}</td>
                        <td>
                          <span className={getStatusBadge(flock.status)}>{flock.status}</span>
                        </td>
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditDialog(flock)}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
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

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editFlock ? "Edit Flock" : "Add New Flock"}</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1">
              <Label>Batch Number *</Label>
              <Input
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                placeholder="FL-2024-001"
              />
            </div>

            <div className="space-y-1">
              <Label>Shed</Label>
              <Select
                value={formData.shed_id}
                onValueChange={(v) => setFormData({ ...formData, shed_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shed" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {sheds.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Bird Type</Label>
              <Input
                value={formData.bird_type}
                onChange={(e) => setFormData({ ...formData, bird_type: e.target.value })}
                placeholder="Layer"
              />
            </div>

            <div className="space-y-1">
              <Label>Breed</Label>
              <Input
                value={formData.breed}
                onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                placeholder="BV-380"
              />
            </div>

            <div className="space-y-1">
              <Label>Initial Count *</Label>
              <Input
                type="number"
                value={formData.initial_count}
                onChange={(e) => setFormData({ ...formData, initial_count: e.target.value })}
                placeholder="1500"
              />
            </div>

            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as Flock["status"] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="depleted">Depleted</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Arrival Date</Label>
              <Input
                type="date"
                value={formData.arrival_date}
                onChange={(e) => setFormData({ ...formData, arrival_date: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Expected Lay Start</Label>
              <Input
                type="date"
                value={formData.expected_lay_start}
                onChange={(e) => setFormData({ ...formData, expected_lay_start: e.target.value })}
              />
            </div>

            <div className="col-span-2 space-y-1">
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Optional notes..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving || !formData.batch_number || !formData.initial_count}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {editFlock ? "Save Changes" : "Add Flock"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}