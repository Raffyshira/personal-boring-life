import { TasksView } from "@/components/dashboard/features/task-manager/my-tasks/my-tasks-view";

import { format } from "date-fns";
import { enUS } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { IconShare, IconUsers } from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function TasksManagerView() {
  const hariIni = new Date();

  const formatIndonesia = format(hariIni, "EEEE, MMMM d yyyy", {
    locale: enUS,
  });

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-1 flex-col gap-4 p-4">
        <div className="flex w-full flex-row items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-medium tracking-normal">
              Good Morning, Jimmy 👋
            </h1>
            <p className="text-sm font-medium text-muted-foreground">
              {formatIndonesia} • Three things need your attention Today
            </p>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <div className="flex -space-x-[0.6rem]">
              <Avatar className="ring-2 ring-background">
                <AvatarImage
                  alt="U1"
                  src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=96&h=96&dpr=2&q=80"
                />
                <AvatarFallback>U1</AvatarFallback>
              </Avatar>
              <Avatar className="ring-2 ring-background">
                <AvatarImage
                  alt="U2"
                  src="https://images.unsplash.com/photo-1628157588553-5eeea00af15c?w=96&h=96&dpr=2&q=80"
                />
                <AvatarFallback>U2</AvatarFallback>
              </Avatar>
              <Avatar className="ring-2 ring-background">
                <AvatarImage
                  alt="U3"
                  src="https://images.unsplash.com/photo-1655874819398-c6dfbec68ac7?w=96&h=96&dpr=2&q=80"
                />
                <AvatarFallback>U3</AvatarFallback>
              </Avatar>
              <Button
                className="flex size-10 items-center justify-center rounded-full bg-background text-xs text-muted-foreground ring-2 ring-background"
                size="icon"
                variant="secondary"
              >
                +3
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <Button>
                <IconUsers aria-hidden="true" />
                <span>Invite Members</span>
              </Button>
              <Button variant="outline">
                <span>Share</span>
                <IconShare aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      <TasksView />
    </div>
  );
}
