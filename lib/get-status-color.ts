export const getStatusColor = (status: string) => {
  switch (status) {
    case "todo":
      return "bg-blue-100 border-blue-200 dark:bg-blue-900/40 dark:border-blue-800";
    case "in_progress":
      return "bg-emerald-100 border-emerald-200 dark:bg-emerald-900/40 dark:border-emerald-800";
    case "upcoming":
      return "bg-amber-100 border-amber-200 dark:bg-amber-900/40 dark:border-amber-800";
    case "completed":
      return "bg-gray-100 border-gray-200 dark:bg-gray-800 dark:border-gray-700";
    default:
      return "bg-gray-100 border-gray-200";
  }
};

export const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "high":
      return "bg-red-500";
    case "normal":
      return "bg-muted-foreground/64";
    case "low":
      return "bg-emerald-500";
    default:
      return "bg-muted-foreground/64";
  }
};
