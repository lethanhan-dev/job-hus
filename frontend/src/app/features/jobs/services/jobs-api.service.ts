import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

export type JobStatus = 'Draft' | 'Active' | 'Closed';

export interface Job {
    id: string;
    title: string;
    location: string;
    status: JobStatus;
    description: string;
    createdAt?: string;
}

export interface ListJobsResponse {
    items: Job[];
    total: number;
    page: number;
    pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class JobsApiService {
    constructor(private http: HttpClient) { }

    list(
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
}