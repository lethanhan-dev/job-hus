export type JobStatus = 'Draft' | 'Active' | 'Closed';

export interface Job {
    id: string;
    title: string;
    location: string;
    status: JobStatus;
    description: string;
    createdAt?: string;
}