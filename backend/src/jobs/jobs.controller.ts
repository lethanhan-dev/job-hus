import { Controller, Get, Param, Query } from '@nestjs/common';
import { JobsService } from './jobs.service';

@Controller('api/jobs')
export class JobsController {
    constructor(private readonly jobsService: JobsService) { }

    @Get()
    list(@Query() query: any) {
        return this.jobsService.list(query);
    }

    @Get(':id')
    get(@Param('id') id: string) {
        return this.jobsService.getById(id);
    }
}
