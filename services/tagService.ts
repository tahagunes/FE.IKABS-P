import { PaginatedResponse, Tag } from '@/interfaces/common';
import api from '@/lib/api';

export interface TagFilterParams {
    Id?: string;
    name?: string;
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
}

export interface TagFilterParamsWithParent {
    fileId?: string;
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
}

export interface UpdateTagParams {
    id: string;
    name: string;
}


export const getAllTag = async (filter?: TagFilterParams): Promise<PaginatedResponse<Tag>> => {
    const response = await api.get('/TAG/get', { params: filter });
    return response.data;
};

export const getAllTagHierarchical = async (filter?: TagFilterParams): Promise<PaginatedResponse<Tag>> => {
    const response = await api.get('/TAG/get-hierarchical', { params: filter });
    return response.data;
};

export const getUpRelativeHierarchicalTags = async (filter?: TagFilterParamsWithParent): Promise<Tag[]> => {
    const response = await api.get('/TAG/get-up-relative-hierarchical-tags', { params: filter });
    return response.data;
};

export const postTag = async (data: Tag): Promise<Tag> => {
    const response = await api.post('/TAG/add', data);
    return response.data;
};


export const updateTag = async (data: UpdateTagParams): Promise<Tag> => {
    const response = await api.post('/TAG/update', data);
    return response.data;
};

export const deleteTag = async (id: string): Promise<Tag> => {
    const response = await api.delete(`/TAG/delete/${id}`);
    return response.data;
};
