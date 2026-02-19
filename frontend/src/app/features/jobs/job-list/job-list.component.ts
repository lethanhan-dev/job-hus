import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, merge, Observable, of, shareReplay, startWith, Subject, switchMap, takeUntil, tap } from 'rxjs';
import { JobsApiService, JobStatus } from '../services/jobs-api.service';
import { JobsBroadcastService } from '../services/jobs-broadcast.service';
import { CommonModule } from '@angular/common';

type Vm = {
  q: string;
  status: JobStatus | 'All';
  page: number;
  pageSize: number;
  total: number;
  items: any[];
  loading: boolean;
  error: string | null;
};

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './job-list.component.html',
  styleUrl: './job-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  private destroy$ = new Subject<void>();

  loading = false;

  vm$!: Observable<Vm>;;

  constructor(
    private jobsApi: JobsApiService,
    private broadcast: JobsBroadcastService,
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

        this.broadcast.patch({
          q,
          status,
          page: Number.isFinite(page) && page > 0 ? page : 1,
          pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10,
        });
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
      this.broadcast.state$.pipe(
        map((s) => ({ ...s, q: s.q.trim() })),
        debounceTime(250),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      ),
      this.broadcast.refresh$.pipe(map(() => this.broadcast.snapshot)),
    ).pipe(
      startWith(this.broadcast.snapshot),
      tap(() => (this.loading = true)),
      switchMap((s) =>
        this.jobsApi.list({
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

  onSearch(value: string) {
    this.broadcast.patch({ q: value, page: 1 });
    this.syncUrl();
  }

  onChangeStatus(value: JobStatus | 'All') {
    this.broadcast.patch({ status: value, page: 1 });
    this.syncUrl();
  }

  onRefresh() {
    this.broadcast.triggerRefresh()
  }

  onReset() {
    this.broadcast.reset();
    // this.searchInput.nativeElement.value = '';
    // this.broadcast.patch({ q: '', status: 'All', page: 1, pageSize: 10 });
  }

  prev(vm: Vm) {
    if (vm.page > 1) {
      this.broadcast.patch({ page: vm.page - 1 });
      this.syncUrl();
    }
  }

  next(vm: Vm) {
    const totalPages = this.totalPages(vm.total, vm.pageSize);
    if (vm.page < totalPages) {
      this.broadcast.patch({ page: vm.page + 1 });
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
    const s = this.broadcast.snapshot;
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
