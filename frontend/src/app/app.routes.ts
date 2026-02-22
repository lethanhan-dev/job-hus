import { Routes } from '@angular/router';
import { JobListComponent } from './features/jobs/pages/job-list/job-list.component';

export const routes: Routes = [
    { path: '', redirectTo: 'jobs', pathMatch: 'full' },
    {
        path: 'jobs',
        loadComponent: () =>
            import('./features/jobs/pages/job-list/job-list.component')
                .then(m => m.JobListComponent),
    },
    { path: '**', redirectTo: 'jobs' },
];
