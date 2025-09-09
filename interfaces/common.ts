export interface PaginatedResponse<T> {
    hasNext: boolean;
    items: T[];
    hasPrevious: boolean;
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
}

export interface Tag {
    id?: string;
    name: string;
    parentId?: string;
    parent?: Tag;
    children?: Tag[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface FileTag {
    id?: string;
    fileId: string;
    tagId: string;
    tag?: Tag;
    file?: DecisionFile;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface DecisionFile {
    id?: string;
    fileName: string;
    content: string;
    decisionDate: Date;
    decisionYear: string;
    decisionType: string;
    decisionCount: string;
    decisionNumber: string;
    tenderer: string;
    fileTags?: FileTag[];
    createdAt?: Date;
    updatedAt?: Date;
    fileCourtFiles?: FileCourtFiles[];
}

export interface FileCourtFiles {
    id?: string;
    court: CourtFile;
    courtId?: string;
    fileId: string;
    file: DecisionFile;
    content: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CourtFile {
    id?: string;
    fileName: string;
    fileType: string;
    decisionNo: string;
    content: string;
    courtDate: string;
    createdAt?: Date;
    updatedAt?: Date;
}