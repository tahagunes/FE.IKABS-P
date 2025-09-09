import { DecisionFile, PaginatedResponse } from "@/interfaces/common";
import api from "@/lib/api";

export interface DecisionFileFilterParams {
    id?: string;
    fileName?: string;
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
    tagId?: string;
}


export const getAllDecisionFiles = async (filter?: DecisionFileFilterParams): Promise<PaginatedResponse<DecisionFile>> => {
    const response = await api.get('/DecisionFile/get', { params: filter });
    return response.data;
}

export const postDecisionFile = async (data: FormData): Promise<DecisionFile[]> => {
    const response = await api.post('/DecisionFile/upload', data);
    return response.data;
}

export const deleteDecisionFile = async (id: string): Promise<DecisionFile> => {
    const response = await api.delete(`/DecisionFile/delete/${id}`);
    return response.data;
}

export const getDecisionFilesByTag = async (filter?: DecisionFileFilterParams): Promise<PaginatedResponse<DecisionFile>> => {
    const response = await api.get(`/DecisionFile/get-by-tag/`, { params: filter });
    return response.data;
}