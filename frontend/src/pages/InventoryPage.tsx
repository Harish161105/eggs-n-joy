import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Warehouse, Egg, Loader2, ArrowDownToLine } from "lucide-react";
import { useInventorySummary } from "@/services/hooks";

export default function InventoryPage() {
  const { data: inventory = [], isLoading } = useInventorySummary();

  const totalGood = inventory.reduce((s: number, i: any) => s + Number(i.good_eggs || 0), 0);
  const totalCracked = inventory.reduce((s: number, i: any) => s + Number(i.cracked_eggs || 0), 0);
  const totalAll = inventory.reduce((s: number, i: any) => s + Number(i.total_eggs_produced || 0), 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Egg Inventory"
        description="Current egg stock from today's daily collection per shed"
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Warehouse className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Today's Production</p>
                <p className="text-2xl font-bold">{totalAll.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <Egg className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Commercial Eggs</p>
                <p className="text-2xl font-bold">{totalGood.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <Egg className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Cracked Eggs</p>
                <p className="text-2xl font-bold">{totalCracked.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Warehouse className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sheds Tracked</p>
                <p className="text-2xl font-bold">{inventory.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-Shed Table */}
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
                  <th>Shed</th>
                  <th className="text-right">Commercial Eggs</th>
                  <th className="text-right">Cracked Eggs</th>
                  <th className="text-right">Total Production</th>
                  <th>Last Updated</th>
                  <th className="text-right">Quality</th>
                </tr>
              </thead>
              <tbody>
                {inventory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted-foreground">
                      No inventory data yet. Enter daily production to see inventory.
                    </td>
                  </tr>
                ) : (
                  inventory.map((item: any) => {
                    const total = Number(item.total_eggs_produced || 0);
                    const good = Number(item.good_eggs || 0);
                    const cracked = Number(item.cracked_eggs || 0);
                    const pctGood = total > 0 ? (good / total) * 100 : 0;
                    return (
                      <tr key={item.shed_id}>
                        <td className="font-medium">{item.shed_name}</td>
                        <td className="text-right">{good.toLocaleString()}</td>
                        <td className="text-right text-destructive">{cracked.toLocaleString()}</td>
                        <td className="text-right font-semibold">{total.toLocaleString()}</td>
                        <td className="text-muted-foreground">
                          {item.last_updated ? new Date(item.last_updated).toLocaleDateString() : "-"}
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, pctGood)}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-12 text-right">{pctGood.toFixed(0)}% good</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {inventory.length > 0 && (
                <tfoot>
                  <tr className="bg-muted/50 font-medium">
                    <td>Total</td>
                    <td className="text-right">{totalGood.toLocaleString()}</td>
                    <td className="text-right text-destructive">{totalCracked.toLocaleString()}</td>
                    <td className="text-right font-bold">{totalAll.toLocaleString()}</td>
                    <td></td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        <ArrowDownToLine className="inline h-3 w-3 mr-1" />
        Inventory reflects eggs produced from yesterday and today's daily operations entries.
      </p>
    </div>
  );
}