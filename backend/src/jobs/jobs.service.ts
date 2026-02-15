import { Injectable } from '@nestjs/common';

@Injectable()
export class JobsService {
    // TODO Step 2: replace bằng Mongo/Mongoose
    private jobs = [
        { id: '1', title: 'Pressure Monitoring – Offshore', location: 'Vung Tau', status: 'Active', description: '...' },
        { id: '2', title: 'Telemetry Link Health Check', location: 'Offshore', status: 'Active', description: '...' },
    ];

    list(query: any) {
        const page = Number(query.page ?? 1);
    }
}
