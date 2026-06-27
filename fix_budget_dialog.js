import fs from 'fs';
let content = fs.readFileSync('components/dashboard/features/budgeting/budget-dialog.tsx', 'utf8');

// Update Props
content = content.replace(
  /type BudgetDialogProps = \{/,
  `type BudgetDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;`
);

// Update function signature
content = content.replace(
  /export function BudgetDialog\(\{[\s\S]*?trigger,\s*\}\: BudgetDialogProps\) \{/,
  `export function BudgetDialog({
  categories,
  period,
  budgetToEdit,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: BudgetDialogProps) {`
);

// Update state usage
content = content.replace(
  /const \[open, setOpen\] = useState\(false\);/,
  `const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;`
);

// Update Trigger
content = content.replace(
  /<DialogTrigger render=\{trigger\} \/>/,
  `{showTrigger && trigger && <DialogTrigger render={trigger} />}`
);

// Update `trigger: React.ReactElement;` to `trigger?: React.ReactElement;`
content = content.replace(
  /trigger: React.ReactElement;/,
  `trigger?: React.ReactElement;`
);

fs.writeFileSync('components/dashboard/features/budgeting/budget-dialog.tsx', content);
