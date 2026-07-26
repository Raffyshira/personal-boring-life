import { cn } from "@/lib/utils";

export function HabitsView() {
  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl leading-tight font-semibold">
            Welcome back, Shaban!
          </h1>
          <p className="text-base text-muted-foreground">
            let’s get things done.
          </p>
        </div>
        <div
          className={cn(
            "grid grid-cols-2 gap-px bg-border p-px lg:grid-cols-4",
            "*:min-h-48 *:w-full *:bg-background/90"
          )}
        >
          <div />
          <div />
          <div />
          <div />
          <div className="col-span-2 min-h-114! lg:col-span-4" />
          <div className="col-span-2 min-h-92! lg:col-span-2" />
          <div className="col-span-2 min-h-92! lg:col-span-2" />
        </div>
      </div>
    </div>
  );
}
