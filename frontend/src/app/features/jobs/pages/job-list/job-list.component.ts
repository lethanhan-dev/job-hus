import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, merge, Observable, of, shareReplay, startWith, Subject, switchMap, takeUntil, tap } from 'rxjs';
import { JobsApiService } from '../../services/jobs-api.service';
import { JobsBroadcastService } from '../../services/jobs-broadcast.service';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Vm } from './job-list.vm';
import { JobStatus } from '../../models/job.model';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './job-list.component.html',
  styleUrl: './job-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  private destroy$ = new Subject<void>();

  loading = false;
  vm$!: Observable<Vm>;
  searchCtrl = new FormControl('', { nonNullable: true });

  constructor(
    private jobsApi: JobsApiService,
    private jobBroadcastService: JobsBroadcastService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.buildViewModel();
    // ✅ sync URL -> broadcast state (real-world)
    this.route.queryParamMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const q = params.get('q') ?? '';
        const status = (params.get('status') as any) ?? 'All';
        const page = Number(params.get('page') ?? 1);
        const pageSize = Number(params.get('pageSize') ?? 10);

        this.searchCtrl.setValue(q, { emitEvent: false });
        this.jobBroadcastService.patch({
          q,
          status,
          page: Number.isFinite(page) && page > 0 ? page : 1,
          pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10,
        });
      });

    this.searchCtrl.valueChanges.pipe(
      map(v => v.trim()),
      debounceTime(250),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe((q) => {
      this.jobBroadcastService.patch({ q, page: 1 });
      this.syncUrl();
    });
  }

  ngAfterViewInit(): void {
    queueMicrotask(() => this.searchInput?.nativeElement?.focus());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  buildViewModel() {
    this.vm$ = merge(
      this.jobBroadcastService.state$.pipe(
        map((s) => ({ ...s, q: s.q.trim() })),
        debounceTime(250),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      ),
      this.jobBroadcastService.refresh$.pipe(map(() => this.jobBroadcastService.snapshot)),
    ).pipe(
      startWith(this.jobBroadcastService.snapshot),
      tap(() => (this.loading = true)),
      switchMap((s) =>
        this.jobsApi.getJobs({
          q: s.q || undefined,
          status: s.status === 'All' ? undefined : s.status,
          page: s.page,
          pageSize: s.pageSize,
        })
          .pipe(
            map((res) => ({
              ...s,
              total: res.total,
              items: res.items,
              loading: false,
              error: null,
            }) as Vm),
            catchError((e) => {
              const msg = e?.error?.message || e?.message || 'Unexpected error';
              return of({
                ...s,
                total: 0,
                items: [],
                loading: false,
                error: msg,
              } as Vm);
            }),
          ),
      ),
      shareReplay({ bufferSize: 1, refCount: true }),
      takeUntil(this.destroy$),
    )
  }

  onChangeStatus(value: JobStatus | 'All') {
    this.jobBroadcastService.patch({ status: value, page: 1 });
    this.syncUrl();
  }

  onRefresh() {
    this.jobBroadcastService.triggerRefresh()
  }

  onReset() {
    this.jobBroadcastService.reset();
    // this.searchInput.nativeElement.value = '';
    // this.broadcast.patch({ q: '', status: 'All', page: 1, pageSize: 10 });
  }

  prev(vm: Vm) {
    if (vm.page > 1) {
      this.jobBroadcastService.patch({ page: vm.page - 1 });
      this.syncUrl();
    }
  }

  next(vm: Vm) {
    const totalPages = this.totalPages(vm.total, vm.pageSize);
    if (vm.page < totalPages) {
      this.jobBroadcastService.patch({ page: vm.page + 1 });
      this.syncUrl();
    }
  }

  totalPages(total: number, pageSize: number) {
    return Math.max(1, Math.ceil(total / pageSize));
  }

  trackById(_: number, item: any) {
    return item.id;
  }

  private syncUrl() {
    const s = this.jobBroadcastService.snapshot;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: s.q || null,
        status: s.status === 'All' ? null : s.status,
        page: s.page,
        pageSize: s.pageSize,
      },
      queryParamsHandling: 'merge',
    })
  }
}
