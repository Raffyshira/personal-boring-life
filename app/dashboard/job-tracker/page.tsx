import { JobTrackerView } from "@/components/dashboard/views/jobtracker-view";
import { getJobApplications } from "@/app/actions/job-tracker";

export default async function JobTrackerPage() {
  const applications = await getJobApplications();

  return (
    <div className="flex h-[calc(100vh-(spacing.16))] flex-col space-y-6 p-4 md:p-6">
      <div className="flex-1 overflow-auto">
        <JobTrackerView applications={applications} />
      </div>
    </div>
  );
}
