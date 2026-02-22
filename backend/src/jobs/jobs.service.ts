import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Job, JobDocument } from './schemas/job.schema';
import { Model, Types } from 'mongoose';
import { JobResponseDto } from './dto/job.response.dto';
import { ListJobsQueryDto } from './dto/list-jobs.query.dto';

@Injectable()
export class JobsService {
    constructor(
        @InjectModel(Job.name)
        private readonly jobModel: Model<JobDocument>
    ) { }

    private toDto(doc: any): JobResponseDto {
        return {
            id: String(doc._id),
            title: doc.title,
            location: doc.location,
            status: doc.status,
            description: doc.description,
            createdAt: doc.createdAt?.toISOString?.() ?? doc.createdAt,
            updatedAt: doc.updatedAt?.toISOString?.() ?? doc.updatedAt,
        };
    }

    async list(query: ListJobsQueryDto) {
        const { q, status, page, pageSize } = query;

        const filter: Record<string, any> = {};
        if (status) {
            filter.status = status;
        }

        if (q) {
            filter.title = { $regex: q, $options: 'i' };
        }

        const skip = (page - 1) * pageSize;

        const [rows, total] = await Promise.all([
            this.jobModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
            this.jobModel.countDocuments(filter),
        ])

        return {
            items: rows.map((r) => this.toDto(r)),
            total,
            page,
            pageSize,
        };
    }

    async getById(id: string) {
        if (!Types.ObjectId.isValid(id)) {
            throw new NotFoundException('Job not found');
        }

        const doc = await this.jobModel.findById(id).lean();

        if (!doc) {
            throw new NotFoundException('Job not found');
        }
        return this.toDto(doc);
    }
}
