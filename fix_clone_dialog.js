import fs from 'fs';
let content = fs.readFileSync('components/dashboard/features/budgeting/clone-budget-dialog.tsx', 'utf8');

// Update Props
content = content.replace(
  /type CloneBudgetDialogProps = \{/,
  `type CloneBudgetDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;`
);

// Update function signature
content = content.replace(
  /export function CloneBudgetDialog\(\{[\s\S]*?trigger,\s*\}\: CloneBudgetDialogProps\) \{/,
  `export function CloneBudgetDialog({
  budgets,
  categories,
  currentPeriod,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: CloneBudgetDialogProps) {`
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

fs.writeFileSync('components/dashboard/features/budgeting/clone-budget-dialog.tsx', content);
