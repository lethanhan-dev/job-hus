import { PaginatedResponse } from "../../../../shared/models/pagination.model";
import { Job } from "./job.model";

export type ListJobsResponse = PaginatedResponse<Job>;