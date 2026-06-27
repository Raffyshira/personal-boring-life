import { ProjectView } from "@/components/dashboard/features/task-manager/project/project-view";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex h-full w-full flex-col">
      <ProjectView projectId={id} />
    </div>
  );
}
