import { FileTag, PaginatedResponse } from '@/interfaces/common';
import api from '@/lib/api';

export interface FileTagFilterParams {
    fileId?: string;
    tagId?: string;
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
}

export interface DeleteFileTagParams {
    fileId: string;
    tagId: string;
}

export const getAllFileTag = async (filter?: FileTagFilterParams): Promise<PaginatedResponse<FileTag>> => {
    const response = await api.get('/FileTag/get', { params: filter });
    return response.data;
};

export const getAllFileTagHierarchical = async (filter?: FileTagFilterParams): Promise<PaginatedResponse<FileTag>> => {
    const response = await api.get('/FileTag/get-hierarchical', { params: filter });
    return response.data;
};

export const postFileTag = async (data: FileTagFilterParams): Promise<FileTag> => {
    const response = await api.post('/FileTag/add', data);
    return response.data;
};

export const deleteFileTag = async (data: DeleteFileTagParams): Promise<FileTag> => {
    const response = await api.delete(`/FileTag/delete`, { params: data });
    return response.data;
};
