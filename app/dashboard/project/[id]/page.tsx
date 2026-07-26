import { ProjectView } from "@/components/dashboard/features/project/project-view";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div>
      <ProjectView projectId={id} />
    </div>
  );
}
