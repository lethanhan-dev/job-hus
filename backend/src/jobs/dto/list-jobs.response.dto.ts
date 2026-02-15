import { JobResponseDto } from './job.response.dto';

export class ListJobsResponseDto {
    items: JobResponseDto[];
    total: number;
    page: number;
    pageSize: number;
}