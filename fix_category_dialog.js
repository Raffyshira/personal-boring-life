const fs = require('fs');
let content = fs.readFileSync('components/dashboard/features/budgeting/category-manager-dialog.tsx', 'utf8');

// Update Props
content = content.replace(
  /type Props = \{/,
  `type Props = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;`
);

// Update function signature
content = content.replace(
  /export function CategoryManagerDialog\(\{ categories, pillars, trigger \}: Props\) \{/,
  `export function CategoryManagerDialog({ categories, pillars, trigger, open: controlledOpen, onOpenChange: setControlledOpen, showTrigger = true }: Props) {`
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
  `{showTrigger && <DialogTrigger render={trigger} />}`
);

fs.writeFileSync('components/dashboard/features/budgeting/category-manager-dialog.tsx', content);
