import fs from 'fs';
let content = fs.readFileSync('components/dashboard/views/budgeting-view.tsx', 'utf8');

// 1. Add imports
if (!content.includes('IconDotsVertical')) {
  content = content.replace(
    /IconSettings,/,
    "IconSettings,\n  IconDotsVertical,\n  IconEdit,\n  IconTrash,"
  );
}

if (!content.includes('ConfirmDeleteDialog')) {
  content = content.replace(
    /import \{ ActionButtons, ActionConfig \} from "\@\/components\/dashboard\/shared\/actions-button";/,
    `import { ActionButtons, ActionConfig } from "@/components/dashboard/shared/actions-button";
import { ConfirmDeleteDialog } from "../shared/confirm-delete-dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/menu";
import { deleteBudget } from "@/app/actions/budget";`
  );
}

// 2. Add State for budget deletion
if (!content.includes('budgetToDelete')) {
  content = content.replace(
    /const \[budgetOpen, setBudgetOpen\] = useState\(false\);/,
    `const [budgetOpen, setBudgetOpen] = useState(false);
  const [budgetToDelete, setBudgetToDelete] = useState<any | null>(null);
  const [isDeletingBudget, setIsDeletingBudget] = useState(false);`
  );
}

// 3. Add handleDeleteBudget function
if (!content.includes('handleDeleteBudget')) {
  content = content.replace(
    /const handleNextMonth = \(\) => setCurrentDate\(addMonths\(currentDate, 1\)\);/,
    `const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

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
  };`
  );
}

// 4. Replace BudgetDialog trigger with DropdownMenu
const oldTrigger = `<BudgetDialog
                        categories={categories}
                        period={currentPeriod}
                        budgetToEdit={budget}
                        trigger={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs"
                          >
                            Edit
                          </Button>
                        }
                      />`;

const newTrigger = `<DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                          <IconDotsVertical className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <BudgetDialog
                            categories={categories}
                            period={currentPeriod}
                            budgetToEdit={budget}
                            trigger={
                              <DropdownMenuItem render={<div />}>
                                <IconEdit className="mr-2" /> Edit
                              </DropdownMenuItem>
                            }
                          />
                          <DropdownMenuItem variant="destructive" onClick={() => setBudgetToDelete(budget)}>
                            <IconTrash className="mr-2" /> Hapus
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>`;

content = content.replace(oldTrigger, newTrigger);

// 5. Add ConfirmDeleteDialog to the bottom
if (!content.includes('ConfirmDeleteDialog open={!!budgetToDelete}')) {
  content = content.replace(
    /<\/div>\n    <\/div>\n  \);\n\}/,
    `</div>
      <ConfirmDeleteDialog
        open={!!budgetToDelete}
        onOpenChange={(open) => !open && setBudgetToDelete(null)}
        title="Hapus Budget?"
        description={\`Anda yakin ingin menghapus budget ini? Pengeluaran yang sudah tercatat tidak akan dihapus.\`}
        onConfirm={handleDeleteBudget}
        isDeleting={isDeletingBudget}
      />
    </div>
  );
}`
  );
}

fs.writeFileSync('components/dashboard/views/budgeting-view.tsx', content);
