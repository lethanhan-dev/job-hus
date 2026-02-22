import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Job, JobStatus } from "../models/job.model";
import { ListJobsResponse } from "../models/jobs.dto";
@Injectable({ providedIn: 'root' })
export class JobsApiService {
    constructor(private http: HttpClient) { }

    getJobs(
        params:
            {
                q?: string;
                status?: JobStatus;
                page: number;
                pageSize: number
            }): Observable<ListJobsResponse> {

        let p = new HttpParams()
            .set('page', params.page)
            .set('pageSize', params.pageSize);

        if (params.q) p = p.set('q', params.q);
        if (params.status) p = p.set('status', params.status);

        return this.http.get<ListJobsResponse>('/api/jobs', { params: p });
    }

    getJobById(id: string) {
        return this.http.get<Job>(`/api/jobs/${id}`);
    }
}