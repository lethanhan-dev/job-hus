import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type JobDocument = HydratedDocument<Job>;
export type JobStatus = 'Draf' | 'Active' | 'CLosed';

@Schema({ timestamps: true })
export class Job {
    @Prop({ required: true, trim: true })
    title: string;

    @Prop({ required: true, trim: true })
    location: string;

    @Prop({
        required: true,
        enum: ['Draft', 'Active', 'Closed'],
        default: 'Draft',
    })
    status: JobStatus;

    @Prop({ default: '' })
    description: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);

JobSchema.index({ title: 'text' })
