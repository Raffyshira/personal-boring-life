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
import { Group, GroupSeparator } from "@/components/ui/group";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from "@/components/ui/number-field";
import { Loader2 } from "lucide-react";
import { JobApplicationInput } from "@/types/job-tracker";

interface JobTrackerNewFormProps {
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  status: JobApplicationInput["status"];
  setStatus: (status: JobApplicationInput["status"]) => void;
  loading: boolean;
}

export function JobTrackerNewForm({
  handleSubmit,
  status,
  setStatus,
  loading,
}: JobTrackerNewFormProps) {
  return (
    <div className="overflow-y-auto pr-1 pb-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="company_name">Company Name *</Label>
          <Input
            id="company_name"
            name="company_name"
            required
            placeholder="e.g. Google"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job_title">Job Title *</Label>
          <Input
            id="job_title"
            name="job_title"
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
              <SelectItem value="Interviewing">Interviewing</SelectItem>
              <SelectItem value="Offered">Offered</SelectItem>
              <SelectItem value="Accepted">Accepted</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {["Interviewing", "Offered", "Accepted"].includes(status) && (
          <div className="space-y-2">
            <Label htmlFor="interview_date">Interview Date</Label>
            <Input id="interview_date" name="interview_date" type="date" />
          </div>
        )}
        {["Offered", "Accepted"].includes(status) && (
          <div className="space-y-2">
            <Label htmlFor="offer_deadline">Offer Deadline</Label>
            <Input id="offer_deadline" name="offer_deadline" type="date" />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="job_url">Job URL</Label>
          <Input
            id="job_url"
            name="job_url"
            type="url"
            placeholder="https://..."
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="work_type">Work Type</Label>
            <Select name="work_type">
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
            <Select name="employment_type">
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
              placeholder="e.g. Jakarta"
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Range Salary</Label>
          <Group aria-label="Range input">
            <NumberField
              name="salary_min"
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
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            name="notes"
            placeholder="Any additional information..."
            rows={4}
          />
        </div>
        <div className="flex flex-col gap-2 pt-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Application
          </Button>
        </div>
      </form>
    </div>
  );
}
