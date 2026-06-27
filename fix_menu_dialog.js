import fs from 'fs';
let content = fs.readFileSync('components/dashboard/views/budgeting-view.tsx', 'utf8');

// 1. Add editingBudget state
content = content.replace(
  /const \[budgetOpen, setBudgetOpen\] = useState\(false\);/,
  `const [budgetOpen, setBudgetOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any | null>(null);`
);

// 2. Update actions array onClick
content = content.replace(
  /onClick: \(\) => setBudgetOpen\(true\),/g,
  `onClick: () => {
        setEditingBudget(null);
        setBudgetOpen(true);
      },`
);

// 3. Remove BudgetDialog inside MenuPopup and use onClick
const oldPopup = `<MenuPopup align="end">
                          <BudgetDialog
                            categories={categories}
                            period={currentPeriod}
                            budgetToEdit={budget}
                            trigger={
                              <MenuItem nativeButton={false} render={<div />}>
                                <IconEdit className="mr-2" /> Edit
                              </MenuItem>
                            }
                          />
                          <MenuItem
                            variant="destructive"
                            onClick={() => setBudgetToDelete(budget)}
                          >
                            <IconTrash className="mr-2" /> Hapus
                          </MenuItem>
                        </MenuPopup>`;

const newPopup = `<MenuPopup align="end">
                          <MenuItem
                            onClick={() => {
                              setEditingBudget(budget);
                              setBudgetOpen(true);
                            }}
                          >
                            <IconEdit className="mr-2" /> Edit
                          </MenuItem>
                          <MenuItem
                            variant="destructive"
                            onClick={() => setBudgetToDelete(budget)}
                          >
                            <IconTrash className="mr-2" /> Hapus
                          </MenuItem>
                        </MenuPopup>`;

content = content.replace(oldPopup, newPopup);

// 4. Update standalone BudgetDialog
const oldDialog = `<BudgetDialog
          categories={categories}
          period={currentPeriod}
          open={budgetOpen}
          onOpenChange={setBudgetOpen}
          showTrigger={false}
        />`;

const newDialog = `<BudgetDialog
          categories={categories}
          period={currentPeriod}
          budgetToEdit={editingBudget}
          open={budgetOpen}
          onOpenChange={(open) => {
            setBudgetOpen(open);
            if (!open) setTimeout(() => setEditingBudget(null), 200);
          }}
          showTrigger={false}
        />`;

content = content.replace(oldDialog, newDialog);

fs.writeFileSync('components/dashboard/views/budgeting-view.tsx', content);
