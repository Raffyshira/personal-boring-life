"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { JobApplication, JobApplicationInput } from "@/types/job-tracker";
import {
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
} from "@/app/actions/job-tracker";

import { Loader2 } from "lucide-react";
import { toastManager } from "@/components/ui/toast";
import { Group, GroupSeparator } from "@/components/ui/group";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from "@/components/ui/number-field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JobTrackerTasks } from "./jobtracker-tasks";
import { JobTrackerNewForm } from "./jobtracker-new-form";
import { IconTrash } from "@tabler/icons-react";

interface JobTrackerFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: JobApplication | null;
  defaultStatus?: JobApplicationInput["status"];
  onSuccess?: () => void;
}

export function JobTrackerFormSheet({
  open,
  onOpenChange,
  initialData,
  defaultStatus = "Saved",
  onSuccess,
}: JobTrackerFormSheetProps) {
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<JobApplicationInput["status"]>(
    initialData?.status || defaultStatus
  );

  useEffect(() => {
    if (open) {
      setStatus(initialData?.status || defaultStatus);
    }
  }, [open, initialData, defaultStatus]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const salaryMin = formData.get("salary_min") as string;
    const salaryMax = formData.get("salary_max") as string;
    let salaryString = undefined;
    if (salaryMin && salaryMax) {
      salaryString = `${salaryMin} - ${salaryMax}`;
    } else if (salaryMin || salaryMax) {
      salaryString = salaryMin || salaryMax;
    }

    const data: JobApplicationInput = {
      company_name: formData.get("company_name") as string,
      job_title: formData.get("job_title") as string,
      job_url: (formData.get("job_url") as string) || undefined,
      work_type: (formData.get("work_type") as any) || undefined,
      employment_type: (formData.get("employment_type") as any) || undefined,
      location: (formData.get("location") as string) || undefined,
      status: (formData.get("status") as any) || defaultStatus,
      interview_date: (formData.get("interview_date") as string) || null,
      offer_deadline: (formData.get("offer_deadline") as string) || null,
      salary: salaryString,
      notes: (formData.get("notes") as string) || undefined,
    };

    try {
      if (initialData?.id) {
        await updateJobApplication(initialData.id, data);
        toastManager.add({
          type: "success",
          title: "Job application updated",
        });
      } else {
        await createJobApplication(data);
        toastManager.add({
          type: "success",
          title: "Job application created",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toastManager.add({
        type: "error",
        title: "An error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!initialData?.id) return;

    if (confirm("Are you sure you want to delete this job application?")) {
      setDeleting(true);
      try {
        await deleteJobApplication(initialData.id);
        toastManager.add({
          type: "success",
          title: "Job application deleted",
        });
        onOpenChange(false);
        onSuccess?.();
      } catch (error) {
        toastManager.add({
          type: "error",
          title: "Failed to delete",
        });
      } finally {
        setDeleting(false);
      }
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup
        className="w-full overflow-y-auto sm:max-w-xl"
        variant="inset"
      >
        <SheetHeader className="mb-6">
          <SheetTitle>
            {initialData ? "Edit Application" : "New Job Application"}
          </SheetTitle>
          <SheetDescription>
            {initialData
              ? "Update the details of your job application."
              : "Track a new job application."}
          </SheetDescription>
        </SheetHeader>
        <SheetPanel className="flex h-[calc(100vh-120px)] flex-col">
          {initialData ? (
            <Tabs
              defaultValue="details"
              className="flex h-full min-h-0 flex-1 flex-col"
            >
              <TabsList className="mb-4 grid w-full shrink-0 grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="todos">To-Dos</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="flex-1">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="company_name">Company Name *</Label>
                    <Input
                      id="company_name"
                      name="company_name"
                      defaultValue={initialData?.company_name}
                      required
                      placeholder="e.g. Google"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="job_title">Job Title *</Label>
                    <Input
                      id="job_title"
                      name="job_title"
                      defaultValue={initialData?.job_title}
                      required
                      placeholder="e.g. Frontend Engineer"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      name="status"
                      value={status}
                      onValueChange={(val: any) => setStatus(val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectItem value="Saved">Saved</SelectItem>
                        <SelectItem value="Applied">Applied</SelectItem>
                        <SelectItem value="Interviewing">
                          Interviewing
                        </SelectItem>
                        <SelectItem value="Offered">Offered</SelectItem>
                        <SelectItem value="Accepted">Accepted</SelectItem>
                        <SelectItem value="Rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {["Interviewing", "Offered", "Accepted"].includes(status) && (
                    <div className="space-y-2">
                      <Label htmlFor="interview_date">Interview Date</Label>
                      <Input
                        id="interview_date"
                        name="interview_date"
                        type="date"
                        defaultValue={
                          initialData?.interview_date
                            ? new Date(initialData.interview_date)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                      />
                    </div>
                  )}
                  {["Offered", "Accepted"].includes(status) && (
                    <div className="space-y-2">
                      <Label htmlFor="offer_deadline">Offer Deadline</Label>
                      <Input
                        id="offer_deadline"
                        name="offer_deadline"
                        type="date"
                        defaultValue={
                          initialData?.offer_deadline
                            ? new Date(initialData.offer_deadline)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="job_url">Job URL</Label>
                    <Input
                      id="job_url"
                      name="job_url"
                      type="url"
                      defaultValue={initialData?.job_url || ""}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="work_type">Work Type</Label>
                      <Select
                        name="work_type"
                        defaultValue={initialData?.work_type || ""}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          <SelectItem value="Remote">Remote</SelectItem>
                          <SelectItem value="Hybrid">Hybrid</SelectItem>
                          <SelectItem value="On-site">On-site</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="employment_type">Employment</Label>
                      <Select
                        name="employment_type"
                        defaultValue={initialData?.employment_type || ""}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          <SelectItem value="Full-time">Full-time</SelectItem>
                          <SelectItem value="Part-time">Part-time</SelectItem>
                          <SelectItem value="Contract">Contract</SelectItem>
                          <SelectItem value="Internship">Internship</SelectItem>
                          <SelectItem value="Freelance">Freelance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2 sm:col-span-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        name="location"
                        defaultValue={initialData?.location || ""}
                        placeholder="e.g. Jakarta"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Range Salary</Label>
                    <Group aria-label="Range input">
                      <NumberField
                        name="salary_min"
                        defaultValue={
                          initialData?.salary
                            ? Number(
                                initialData.salary
                                  .split(" - ")[0]
                                  .replace(/\D/g, "")
                              ) || undefined
                            : undefined
                        }
                        format={{ maximumFractionDigits: 0 }}
                        aria-label="Min value"
                        render={<NumberFieldGroup />}
                      >
                        <NumberFieldInput
                          className="pl-1 text-left"
                          placeholder="From"
                        />
                      </NumberField>
                      <GroupSeparator />
                      <NumberField
                        name="salary_max"
                        defaultValue={
                          initialData?.salary
                            ? Number(
                                initialData.salary
                                  .split(" - ")[1]
                                  ?.replace(/\D/g, "") ||
                                  initialData.salary
                                    .split(" - ")[0]
                                    ?.replace(/\D/g, "")
                              ) || undefined
                            : undefined
                        }
                        format={{ maximumFractionDigits: 0 }}
                        aria-label="Max value"
                        render={<NumberFieldGroup />}
                      >
                        <NumberFieldInput
                          className="pl-1 text-left"
                          placeholder="To"
                        />
                      </NumberField>
                    </Group>
                  </div>

                  <input
                    type="hidden"
                    name="notes"
                    value={initialData?.notes || ""}
                  />

                  <div className="flex w-full flex-col justify-start gap-2 pt-4 md:flex-row-reverse">
                    <Button type="submit" disabled={loading || deleting}>
                      {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Save Changes
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={handleDelete}
                      disabled={loading || deleting}
                    >
                      {deleting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      <IconTrash aria-hidden="true" />
                      Delete Application
                    </Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent
                value="todos"
                className="flex-1 overflow-y-auto pr-1 pb-4"
              >
                <JobTrackerTasks jobId={initialData.id} />
              </TabsContent>

              <TabsContent
                value="notes"
                className="flex h-full min-h-[300px] flex-1 flex-col overflow-hidden"
              >
                <form
                  onSubmit={handleSubmit}
                  className="flex h-full flex-col space-y-4"
                >
                  {/* Hidden inputs to preserve required data when updating notes */}
                  <input
                    type="hidden"
                    name="company_name"
                    value={initialData.company_name}
                  />
                  <input
                    type="hidden"
                    name="job_title"
                    value={initialData.job_title}
                  />
                  <input
                    type="hidden"
                    name="status"
                    value={initialData.status}
                  />

                  <div className="flex min-h-0 flex-1 flex-col space-y-2">
                    <Label htmlFor="notes" className="shrink-0">
                      Notes
                    </Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      defaultValue={initialData?.notes || ""}
                      placeholder="Any additional information, interview notes, etc..."
                      className="flex-1 resize-none"
                    />
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 pt-2">
                    <Button type="submit" disabled={loading || deleting}>
                      {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Save Notes
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          ) : (
            <JobTrackerNewForm
              handleSubmit={handleSubmit}
              status={status}
              setStatus={setStatus}
              loading={loading}
            />
          )}
        </SheetPanel>
      </SheetPopup>
    </Sheet>
  );
}
