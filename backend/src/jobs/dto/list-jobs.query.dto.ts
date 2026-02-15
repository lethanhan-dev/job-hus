import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Transform } from 'class-transformer'

const clampInt = (v: any, def: number, min: number, max: number) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return def;
    return Math.min(Math.max(Math.trunc(n), min), max);
};

export class ListJobsQueryDto {
    @IsOptional()
    @IsString()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    q?: string;

    @IsOptional()
    @IsIn(['Draft', 'Active', 'Closed'])
    status?: 'Draft' | 'Active' | 'Closed';

    @IsOptional()
    @IsInt()
    @Min(1)
    @Transform(({ value }) => clampInt(value, 1, 1, 10_000))
    page: number = 1;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(100)
    @Transform(({ value }) => clampInt(value, 20, 1, 100))
    pageSize: number = 20;
}