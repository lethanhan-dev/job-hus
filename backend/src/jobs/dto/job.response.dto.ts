export class JobResponseDto {
    id: string;
    title: string;
    location: string;
    status: 'Draft' | 'Active' | 'Closed';
    description: string;
    createdAt?: string;
    updatedAt?: string;
}