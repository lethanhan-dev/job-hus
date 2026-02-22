import { Injectable } from "@angular/core";
import { BehaviorSubject, Subject } from "rxjs";
import { JobStatus } from "../models/job.model";

export type JobsState = {
    q: string;
    status: JobStatus | 'All';
    page: number;
    pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class JobsBroadcastService {
    private stateSubject = new BehaviorSubject<JobsState>({
        q: '',
        status: 'All',
        page: 1,
        pageSize: 10,
    })

    state$ = this.stateSubject.asObservable();

    private refreshSubject = new Subject<void>();
    refresh$ = this.refreshSubject.asObservable();

    get snapshot(): JobsState {
        return this.stateSubject.value;
    }

    patch(partial: Partial<JobsState>) {
        this.stateSubject.next(
            {
                ...this.stateSubject.value,
                ...partial
            })
    }

    reset() {
        this.stateSubject.next({ q: '', status: 'All', page: 1, pageSize: 10 });
    }

    triggerRefresh() {
        this.refreshSubject.next();
    }
}