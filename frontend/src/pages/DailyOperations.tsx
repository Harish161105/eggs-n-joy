import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, ChevronLeft, ChevronRight, Calendar, Loader2 } from "lucide-react";
import { useActiveFlocks, useDailyProduction, useSaveDailyProduction } from "@/services/hooks";

interface DailyEntryData {
  flock_id: number;
  eggs_collected: string;
  cracked_eggs: string;
  mortality: string;
  birds_sold: string;
  feed_consumed: string;
  notes: string;
}

export default function DailyOperations() {
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split("T")[0]);
  const [entries, setEntries] = useState<Record<number, DailyEntryData>>({});

  const { data: flocks = [], isLoading: flocksLoading } = useActiveFlocks();
  const { data: existingEntries = [] } = useDailyProduction(currentDate);
  const saveProduction = useSaveDailyProduction();

  // Initialise empty entries when flocks load
  useEffect(() => {
    if (flocks.length === 0) return;
    setEntries(
      Object.fromEntries(
        flocks.map((f) => [
          f.id,
          { flock_id: f.id, eggs_collected: "", cracked_eggs: "", mortality: "", birds_sold: "", feed_consumed: "", notes: "" },
        ])
      )
    );
  }, [flocks]);

  // Fill in existing data when date changes
  useEffect(() => {
    if (existingEntries.length === 0) return;
    setEntries((prev) => {
      const updated = { ...prev };
      existingEntries.forEach((e: any) => {
        if (updated[e.flock_id]) {
          updated[e.flock_id] = {
            flock_id: e.flock_id,
            eggs_collected: e.eggs_collected?.toString() || "",
            cracked_eggs: e.cracked_eggs?.toString() || "",
            mortality: e.mortality?.toString() || "",
            birds_sold: e.birds_sold?.toString() || "",
            feed_consumed: e.feed_consumed?.toString() || "",
            notes: e.notes || "",
          };
        }
      });
      return updated;
    });
  }, [existingEntries]);

  const changeDate = (days: number) => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() + days);
    setCurrentDate(date.toISOString().split("T")[0]);
  };

  const updateEntry = (flockId: number, field: keyof DailyEntryData, value: string) => {
    setEntries((prev) => ({ ...prev, [flockId]: { ...prev[flockId], [field]: value } }));
  };

  const handleSave = async () => {
    const entriesArray = Object.values(entries).map((e) => ({
      flock_id: e.flock_id,
      eggs_collected: parseInt(e.eggs_collected) || 0,
      cracked_eggs: parseInt(e.cracked_eggs) || 0,
      mortality: parseInt(e.mortality) || 0,
      birds_sold: parseInt(e.birds_sold) || 0,
      feed_consumed: parseFloat(e.feed_consumed) || 0,
      notes: e.notes || null,
    }));
    await saveProduction.mutateAsync({ date: currentDate, entries: entriesArray });
  };

  const totals = flocks.reduce(
    (acc, flock) => {
      const entry = entries[flock.id];
      if (!entry) return acc;
      return {
        eggs: acc.eggs + (parseInt(entry.eggs_collected) || 0),
        cracked: acc.cracked + (parseInt(entry.cracked_eggs) || 0),
        mortality: acc.mortality + (parseInt(entry.mortality) || 0),
        sold: acc.sold + (parseInt(entry.birds_sold) || 0),
        feed: acc.feed + (parseFloat(entry.feed_consumed) || 0),
      };
    },
    { eggs: 0, cracked: 0, mortality: 0, sold: 0, feed: 0 }
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Daily Production Entry"
        description="Record daily egg collection, mortality, and feed consumption"
        actions={
          <Button onClick={handleSave} className="gap-2" disabled={saveProduction.isPending}>
            {saveProduction.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save All
          </Button>
        }
      />

      {/* Date Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => changeDate(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2 px-3 py-2 border rounded-md bg-background">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={currentDate}
                  onChange={(e) => setCurrentDate(e.target.value)}
                  className="border-0 p-0 h-auto w-auto text-sm font-medium focus-visible:ring-0"
                />
              </div>
              <Button variant="outline" size="icon" onClick={() => changeDate(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date().toISOString().split("T")[0])}>
              Today
            </Button>
            <div className="ml-auto flex gap-6 text-sm">
              <div><span className="text-muted-foreground">Total Eggs:</span> <span className="font-semibold">{totals.eggs}</span></div>
              <div><span className="text-muted-foreground">Feed:</span> <span className="font-semibold">{totals.feed} kg</span></div>
              <div><span className="text-muted-foreground">Mortality:</span> <span className="font-semibold text-destructive">{totals.mortality}</span></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entry Table */}
      <Card>
        <CardContent className="p-0">
          {flocksLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : flocks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No active flocks found. Add flocks in Farm Setup first.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium w-48">Flock / Shed</th>
                    <th className="text-left p-3 font-medium w-24">Birds</th>
                    <th className="text-left p-3 font-medium"><span className="text-primary">Eggs *</span></th>
                    <th className="text-left p-3 font-medium">Cracked</th>
                    <th className="text-left p-3 font-medium">Mortality</th>
                    <th className="text-left p-3 font-medium">Birds Sold</th>
                    <th className="text-left p-3 font-medium">Feed (kg)</th>
                    <th className="text-left p-3 font-medium w-48">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {flocks.map((flock) => {
                    const entry = entries[flock.id];
                    if (!entry) return null;
                    const currentBirds = flock.initial_count - (flock.total_mortality || 0);
                    return (
                      <tr key={flock.id} className="border-b hover:bg-muted/30">
                        <td className="p-3">
                          <div className="font-medium">{flock.batch_number}</div>
                          <div className="text-xs text-muted-foreground">{flock.shed_name} • {flock.breed}</div>
                        </td>
                        <td className="p-3 text-muted-foreground">{currentBirds.toLocaleString()}</td>
                        <td className="p-3">
                          <Input type="number" min="0" placeholder="0" value={entry.eggs_collected} onChange={(e) => updateEntry(flock.id, "eggs_collected", e.target.value)} className="h-8 w-24" />
                        </td>
                        <td className="p-3">
                          <Input type="number" min="0" placeholder="0" value={entry.cracked_eggs} onChange={(e) => updateEntry(flock.id, "cracked_eggs", e.target.value)} className="h-8 w-20" />
                        </td>
                        <td className="p-3">
                          <Input type="number" min="0" placeholder="0" value={entry.mortality} onChange={(e) => updateEntry(flock.id, "mortality", e.target.value)} className="h-8 w-20" />
                        </td>
                        <td className="p-3">
                          <Input type="number" min="0" placeholder="0" value={entry.birds_sold} onChange={(e) => updateEntry(flock.id, "birds_sold", e.target.value)} className="h-8 w-20" />
                        </td>
                        <td className="p-3">
                          <Input type="number" min="0" step="0.1" placeholder="0" value={entry.feed_consumed} onChange={(e) => updateEntry(flock.id, "feed_consumed", e.target.value)} className="h-8 w-24" />
                        </td>
                        <td className="p-3">
                          <Input type="text" placeholder="Add note..." value={entry.notes} onChange={(e) => updateEntry(flock.id, "notes", e.target.value)} className="h-8" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50 font-medium">
                    <td className="p-3">Totals</td>
                    <td className="p-3">{flocks.reduce((a, f) => a + (f.initial_count - (f.total_mortality || 0)), 0).toLocaleString()}</td>
                    <td className="p-3 text-primary">{totals.eggs}</td>
                    <td className="p-3">{totals.cracked}</td>
                    <td className="p-3 text-destructive">{totals.mortality}</td>
                    <td className="p-3">{totals.sold}</td>
                    <td className="p-3">{totals.feed}</td>
                    <td className="p-3"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground">
        <span className="font-medium">Tip:</span> Tab to move between fields • Data auto-loads for the selected date if already saved
      </div>
    </div>
  );
}