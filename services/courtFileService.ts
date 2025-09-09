import { CourtFile, PaginatedResponse } from "@/interfaces/common";
import api from "@/lib/api";

export interface CourtFileFilterParams {
    id?: string;
    fileName?: string;
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
}

export const getAllCourtFiles = async (filter?: CourtFileFilterParams): Promise<PaginatedResponse<CourtFile>> => {
    const response = await api.get('/CourtFile/get', { params: filter });
    return response.data;
}

export const postCourtFile = async (data: FormData): Promise<CourtFile[]> => {
    const response = await api.post('/CourtFile/upload', data);
    return response.data;
}

export const deleteCourtFile = async (id: string): Promise<CourtFile> => {
    const response = await api.delete(`/CourtFile/delete/${id}`);
    return response.data;
}