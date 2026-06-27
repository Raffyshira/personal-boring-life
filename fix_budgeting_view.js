import fs from 'fs';
let content = fs.readFileSync('components/dashboard/views/budgeting-view.tsx', 'utf8');

// 1. Add import for ActionButtons and ActionConfig
if (!content.includes('import { ActionButtons, ActionConfig }')) {
  content = content.replace(
    /import \{ BudgetDialog \} from "\@\/components\/dashboard\/features\/budgeting";/,
    `import { BudgetDialog } from "@/components/dashboard/features/budgeting";\nimport { ActionButtons, ActionConfig } from "@/components/dashboard/shared/action-buttons";`
  );
}

// 2. Add state for the dialogs
if (!content.includes('const [categoryOpen, setCategoryOpen]')) {
  content = content.replace(
    /const \[localExpectedIncome, setLocalExpectedIncome\] = useState\(/,
    `const [categoryOpen, setCategoryOpen] = useState(false);\n  const [cloneOpen, setCloneOpen] = useState(false);\n  const [budgetOpen, setBudgetOpen] = useState(false);\n\n  const [localExpectedIncome, setLocalExpectedIncome] = useState(`
  );
}

// 3. Create the actions array
if (!content.includes('const actions: ActionConfig[] = [')) {
  content = content.replace(
    /const renderGroup = \(title: string, pillarId: string \| null, items: any\[\]\) => \{/,
    `const actions: ActionConfig[] = [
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
      onClick: () => setBudgetOpen(true),
    },
  ];\n\n  const renderGroup = (title: string, pillarId: string | null, items: any[]) => {`
  );
}

// 4. Replace the old inline div with the ActionButtons + Dialogs
const targetHtml = `<div className="flex flex-wrap items-center gap-2">
          <CategoryManagerDialog
            categories={categories}
            pillars={pillars}
            trigger={
              <Button size="sm" variant="secondary">
                <IconSettings className="mr-2 size-4" /> Atur Kategori
              </Button>
            }
          />
          <CloneBudgetDialog
            budgets={budgets}
            categories={categories}
            currentPeriod={currentPeriod}
            trigger={
              <Button size="sm" variant="outline" className="hidden sm:flex">
                <IconCopy className="mr-2 size-4" /> Salin Bulan Lalu
              </Button>
            }
          />
          <BudgetDialog
            categories={categories}
            period={currentPeriod}
            trigger={
              <Button size="sm">
                <IconPlus className="mr-2 size-4" /> Tambah Budget
              </Button>
            }
          />
        </div>`;

const replacementHtml = `<ActionButtons actions={actions} />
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
          open={budgetOpen}
          onOpenChange={setBudgetOpen}
          showTrigger={false}
        />`;

content = content.replace(targetHtml, replacementHtml);

fs.writeFileSync('components/dashboard/views/budgeting-view.tsx', content);
