"use client";

import React, { useState, useMemo } from "react";
import { format, addMonths, subMonths } from "date-fns";
import { IconPlus, IconCopy, IconSettings } from "@tabler/icons-react";
import {
  BudgetDialog,
  CategoryManagerDialog,
  CloneBudgetDialog,
  BudgetHeader,
  BudgetGroup,
  BudgetIncomeCard,
  BudgetSummaryCard,
} from "@/components/dashboard/features/budgeting";
import { deleteBudget, saveMonthlyPlan } from "@/app/actions/budget";
import { toastManager } from "@/components/ui/toast";
import {
  ActionButtons,
  ActionConfig,
} from "@/components/dashboard/shared/actions-button";
import { ConfirmDeleteDialog } from "../shared/confirm-delete-dialog";

type BudgetingViewProps = {
  categories: any[];
  transactions: any[];
  budgets: any[];
  monthlyPlans?: any[];
  pillars?: any[];
};

export default function BudgetingView({
  categories,
  transactions,
  budgets,
  monthlyPlans = [],
  pillars = [],
}: BudgetingViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [localExpectedIncome, setLocalExpectedIncome] = useState<string>("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [cloneOpen, setCloneOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any | null>(null);
  const [budgetToDelete, setBudgetToDelete] = useState<any | null>(null);
  const [isDeletingBudget, setIsDeletingBudget] = useState(false);

  const currentPeriod = format(currentDate, "yyyy-MM");
  const displayMonth = format(currentDate, "MMMM yyyy");

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const handleDeleteBudget = async () => {
    if (!budgetToDelete?.id) return;
    setIsDeletingBudget(true);

    const result = await deleteBudget(budgetToDelete.id);
    setIsDeletingBudget(false);

    if (result.error) {
      toastManager.add({
        title: "Error",
        description: result.error,
        type: "error",
      });
    } else {
      toastManager.add({
        title: "Sukses",
        description: "Budget berhasil dihapus!",
        type: "success",
      });
      setBudgetToDelete(null);
    }
  };

  // Current Period Data
  const currentBudgets = budgets.filter((b) => b.period === currentPeriod);
  const currentExpenses = transactions.filter((t) => {
    if (t.type !== "expense") return false;
    const tDate = new Date(t.date);
    return format(tDate, "yyyy-MM") === currentPeriod;
  });

  const currentPlan = monthlyPlans.find((p) => p.period === currentPeriod);
  const expectedIncome = currentPlan?.expected_income
    ? Number(currentPlan.expected_income)
    : 0;

  // Sync local input with server data when period changes
  React.useEffect(() => {
    if (currentPlan) {
      setLocalExpectedIncome(currentPlan.expected_income.toString());
    } else {
      setLocalExpectedIncome("");
    }
  }, [currentPeriod, currentPlan]);

  const handleSaveExpectedIncome = async () => {
    const val = Number(localExpectedIncome.replace(/\D/g, ""));
    setIsSavingPlan(true);
    const res = await saveMonthlyPlan({
      period: currentPeriod,
      expected_income: val,
    });
    setIsSavingPlan(false);
    if (res.error) {
      toastManager.add({
        type: "error",
        title: "Error",
        description: res.error,
      });
    } else {
      toastManager.add({
        type: "success",
        title: "Sukses",
        description: "Rencana pemasukan disimpan.",
      });
    }
  };

  // Targets
  const targets = useMemo(() => {
    const t: Record<string, number> = {};
    pillars.forEach((p) => {
      t[p.id] = expectedIncome * (Number(p.percentage) / 100);
    });
    return t;
  }, [pillars, expectedIncome]);

  // Calculate spent per category
  const spentByCategory = currentExpenses.reduce(
    (acc, t) => {
      if (t.category_id) {
        const category = categories.find((c) => c.id === t.category_id);
        const targetCategoryId = category?.parent_id
          ? category.parent_id
          : t.category_id;
        acc[targetCategoryId] = (acc[targetCategoryId] || 0) + Number(t.amount);
      }
      return acc;
    },
    {} as Record<string, number>
  );

  // Group Budgets
  const groupedBudgets = useMemo(() => {
    const groups: Record<string, any[]> = {
      uncategorized: [],
    };
    pillars.forEach((p) => {
      groups[p.id] = [];
    });

    currentBudgets.forEach((b) => {
      const cat = categories.find((c) => c.id === b.category_id);
      if (cat?.pillar_id && groups[cat.pillar_id]) {
        groups[cat.pillar_id].push(b);
      } else {
        groups.uncategorized.push(b);
      }
    });

    return groups;
  }, [currentBudgets, categories, pillars]);

  // Sum Allocated Budgets per Group
  const allocatedSums = useMemo(() => {
    const sums: Record<string, number> = { uncategorized: 0 };
    pillars.forEach((p) => {
      sums[p.id] = 0;
    });

    Object.keys(groupedBudgets).forEach((key) => {
      sums[key] = groupedBudgets[key].reduce(
        (sum, b) => sum + Number(b.amount),
        0
      );
    });
    return sums;
  }, [groupedBudgets, pillars]);

  const totalBudget = currentBudgets.reduce(
    (sum, b) => sum + Number(b.amount),
    0
  );
  const totalSpent = currentBudgets.reduce(
    (sum, b) => sum + (spentByCategory[b.category_id] || 0),
    0
  );
  const totalProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const actions: ActionConfig[] = [
    {
      label: "Atur Kategori",
      icon: <IconSettings className="mr-2 size-4" />,
      onClick: () => setCategoryOpen(true),
      variant: "secondary",
    },
    {
      label: "Salin Bulan Lalu",
      icon: <IconCopy className="mr-2 size-4" />,
      onClick: () => setCloneOpen(true),
      variant: "outline",
      className: "hidden sm:flex",
    },
    {
      label: "Tambah Budget",
      icon: <IconPlus className="mr-2 size-4" />,
      onClick: () => {
        setEditingBudget(null);
        setBudgetOpen(true);
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <BudgetHeader
        displayMonth={displayMonth}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <BudgetIncomeCard
          pillars={pillars}
          expectedIncome={expectedIncome}
          targets={targets}
          localExpectedIncome={localExpectedIncome}
          isSavingPlan={isSavingPlan}
          onLocalExpectedIncomeChange={setLocalExpectedIncome}
          onSaveExpectedIncome={handleSaveExpectedIncome}
        />

        <BudgetSummaryCard
          totalSpent={totalSpent}
          totalBudget={totalBudget}
          totalProgress={totalProgress}
        />
      </div>

      <div className="mt-4 flex justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-xl font-semibold">Daftar Budget</h2>
        <ActionButtons actions={actions} />
        <CategoryManagerDialog
          categories={categories}
          pillars={pillars}
          open={categoryOpen}
          onOpenChange={setCategoryOpen}
          showTrigger={false}
        />
        <CloneBudgetDialog
          budgets={budgets}
          categories={categories}
          currentPeriod={currentPeriod}
          open={cloneOpen}
          onOpenChange={setCloneOpen}
          showTrigger={false}
        />
        <BudgetDialog
          categories={categories}
          period={currentPeriod}
          budgetToEdit={editingBudget}
          open={budgetOpen}
          onOpenChange={(open) => {
            setBudgetOpen(open);
            if (!open) setTimeout(() => setEditingBudget(null), 200);
          }}
          showTrigger={false}
        />
      </div>

      <div className="flex flex-col gap-2">
        {pillars.map((p) => (
          <BudgetGroup
            key={p.id}
            title={`${p.name} (${p.percentage}%)`}
            groupKey={p.id}
            items={groupedBudgets[p.id] || []}
            allocated={allocatedSums[p.id] || 0}
            target={targets[p.id] || 0}
            expectedIncome={expectedIncome}
            spentByCategory={spentByCategory}
            categories={categories}
            onEditBudget={(budget) => {
              setEditingBudget(budget);
              setBudgetOpen(true);
            }}
            onDeleteBudget={setBudgetToDelete}
          />
        ))}
        <BudgetGroup
          title="Lainnya (Belum Masuk Pilar)"
          groupKey="uncategorized"
          items={groupedBudgets.uncategorized}
          allocated={allocatedSums.uncategorized || 0}
          target={0}
          expectedIncome={expectedIncome}
          spentByCategory={spentByCategory}
          categories={categories}
          onEditBudget={(budget) => {
            setEditingBudget(budget);
            setBudgetOpen(true);
          }}
          onDeleteBudget={setBudgetToDelete}
        />
      </div>
      <ConfirmDeleteDialog
        open={!!budgetToDelete}
        onOpenChange={(open) => !open && setBudgetToDelete(null)}
        title="Hapus Budget?"
        description={`Anda yakin ingin menghapus budget ini? Pengeluaran yang sudah tercatat tidak akan dihapus.`}
        onConfirm={handleDeleteBudget}
        isDeleting={isDeletingBudget}
      />
    </div>
  );
}
