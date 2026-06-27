import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { formatRupiah } from "@/lib/utils";
import { IconSettings } from "@tabler/icons-react";
import { PillarManagerDialog } from "./pillar-manager-dialog";

type BudgetIncomeCardProps = {
  pillars: any[];
  expectedIncome: number;
  targets: Record<string, number>;
  localExpectedIncome: string;
  isSavingPlan: boolean;
  onLocalExpectedIncomeChange: (val: string) => void;
  onSaveExpectedIncome: () => void;
};

export function BudgetIncomeCard({
  pillars,
  expectedIncome,
  targets,
  localExpectedIncome,
  isSavingPlan,
  onLocalExpectedIncomeChange,
  onSaveExpectedIncome,
}: BudgetIncomeCardProps) {
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-primary">
            Rencana Pemasukan & Target
          </h3>
          <PillarManagerDialog
            pillars={pillars}
            trigger={
              <Button variant="outline" size="sm" className="h-8">
                <IconSettings className="mr-2 size-4" />
                <span className="hidden sm:inline">Atur Pilar</span>
              </Button>
            }
          />
        </div>
        <div className="flex items-end justify-end gap-2">
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm" htmlFor="expected-income">
              Estimasi Pemasukan Bulan Ini
            </Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">Rp</InputGroupAddon>
              <InputGroupInput
                id="expected-income"
                placeholder="10.000.000"
                value={
                  localExpectedIncome
                    ? new Intl.NumberFormat("id-ID").format(
                        Number(localExpectedIncome)
                      )
                    : ""
                }
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  onLocalExpectedIncomeChange(raw);
                }}
              />
            </InputGroup>
          </div>

          <Button
            onClick={onSaveExpectedIncome}
            disabled={isSavingPlan || !localExpectedIncome}
          >
            {isSavingPlan ? <Spinner className="mr-2" /> : null}
            <span className="text-sm md:text-base">Simpan</span>
          </Button>
        </div>

        {expectedIncome > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-2 text-center md:grid-cols-3">
            {pillars.map((p) => (
              <div key={p.id} className="rounded-md border bg-background p-2">
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  {p.name} ({p.percentage}%)
                </p>
                <p className="text-sm font-semibold text-primary">
                  {formatRupiah(targets[p.id] || 0)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
