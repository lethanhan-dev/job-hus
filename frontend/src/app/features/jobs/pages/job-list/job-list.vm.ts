import { Job, JobStatus } from "../../models/job.model";

export type Vm = {
    q: string;
    status: JobStatus | 'All';
    page: number;
    pageSize: number;
    total: number;
    items: Job[];
    loading: boolean;
    error: string | null;
};