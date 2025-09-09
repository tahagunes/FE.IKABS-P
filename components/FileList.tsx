'use client'

import { DecisionFile, Tag } from "@/interfaces/common";
import { colors } from "@/lib/colors";
import { deleteFileTag } from "@/services/fileTagService";
import { getUpRelativeHierarchicalTags } from "@/services/tagService";
import { useEffect, useState } from "react";

export interface FileProps {

    setDecisionFiles?: (files: DecisionFile[]) => void;
    setSelectedDecisionFile?: (file: DecisionFile | null) => void;
    showError?: (title: string, message: string, onConfirm?: () => void) => void;
    onPageChange?: (page: number) => void;
    setFileUrl?: (url: string | null) => void;
    setSelectedDecisionFileTags?: (tags: Tag[]) => void;
    setShowTagSelector?: (show: boolean) => void;

    userRole?: string | null
    decisionFiles?: DecisionFile[];
    selectedDecisionFile?: DecisionFile | null;
    totalCount?: number;
    currentPage?: number;
    pageSize?: number;
    fileUrl?: string | null;
    isLoadingFile?: boolean;
    fileContent?: string | null;
    selectedDecisionFileTags?: Tag[];
    showTagSelector?: boolean;
}

export default function FileList({
    decisionFiles,
    selectedDecisionFile,
    setSelectedDecisionFile,
    totalCount = 0,
    currentPage = 1,
    pageSize = 10,
    onPageChange,
    userRole,
    showError,
    fileUrl,
    setSelectedDecisionFileTags,
    setFileUrl,
    isLoadingFile,
    fileContent,
    selectedDecisionFileTags,
}: FileProps) {
    const [showFileCourtFileModal, setShowFileCourtFileModal] = useState(false);
    const [courtFileContent, setCourtFileContent] = useState<string | null>(null);

    const handleFileClick = (file: DecisionFile) => {
        if (setSelectedDecisionFile) {
            setSelectedDecisionFile(file);
        }
    };

    const handleFileCourtFileClick = (file: DecisionFile) => {
        if (file.fileCourtFiles && file.fileCourtFiles.length > 0 && file.fileCourtFiles[0].court) {
            setCourtFileContent(file.fileCourtFiles[0].court.content);
            setShowFileCourtFileModal(true);
        } else {
            setCourtFileContent(null);
        }
    }


    useEffect(() => {
        return () => {
            if (fileUrl) {
                URL.revokeObjectURL(fileUrl);
            }
        };
    }, [fileUrl]);

    const deleteTag = (tag: Tag) => {
        const response = deleteFileTag({
            fileId: selectedDecisionFile?.id ?? "",
            tagId: tag.id ?? ""
        });
        response.then(() => {
            getUpRelativeHierarchicalTags({ fileId: selectedDecisionFile?.id })
                .then(responseTags => {
                    setSelectedDecisionFileTags?.(responseTags);
                })
                .catch(error => {
                    showError?.('Hata', `Silme işleminden sonra güncellenmiş etiketler getirilemedi. Lütfen tekrar deneyin.`);
                });
        }).catch(error => {
            showError?.('Hata', `"${tag.name}" etiketi silinemedi. Lütfen tekrar deneyin.`);
        });
    };

    return (
        <div>
            {showFileCourtFileModal && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        zIndex: 2000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    onClick={() => setShowFileCourtFileModal(false)}
                >
                    <div
                        style={{
                            background: '#fff',
                            borderRadius: '12px',
                            maxWidth: '1000px',
                            width: '90%',
                            padding: '32px 24px',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                            position: 'relative'
                        }}
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setShowFileCourtFileModal(false)}
                            style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                background: 'none',
                                border: 'none',
                                fontSize: '24px',
                                color: '#888',
                                cursor: 'pointer',
                                borderRadius: '50%',
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'background 0.2s'
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = '#f8f9fa')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                            title="Kapat"
                        >
                            ×
                        </button>
                        <h3 style={{ marginTop: 0, marginBottom: 16, color: '#343a40', fontWeight: 600, fontSize: 20 }}>
                            Mahkeme Dosya İçeriği
                        </h3>
                        <div style={{
                            maxHeight: '60vh',
                            overflowY: 'auto',
                            background: '#f8f9fa',
                            borderRadius: '6px',
                            padding: '16px',
                            fontSize: '15px',
                            color: '#343a40',
                            whiteSpace: 'pre-wrap'
                        }}>
                            {courtFileContent}
                        </div>
                    </div>
                </div>
            )}
            <style>
                {`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}
            </style>
            <div>
                {selectedDecisionFile ? (
                    <div style={{
                        padding: '15px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #dee2e6',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            marginBottom: '15px',
                            paddingBottom: '10px',
                            borderBottom: '1px solid #dee2e6'
                        }}>
                            <button
                                onClick={() => {
                                    if (setSelectedDecisionFile) {
                                        setSelectedDecisionFile(null);
                                    }
                                    setSelectedDecisionFileTags?.([]);
                                    if (fileUrl) {
                                        URL.revokeObjectURL(fileUrl);
                                        setFileUrl?.(null);
                                    }
                                }}
                                style={{
                                    background: colors.primary.light,
                                    color: 'white',
                                    border: 'none',
                                    padding: '8px 12px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    flexShrink: 0
                                }}
                            >
                                ← Geri Dön
                            </button>

                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '16px',
                                    backgroundColor: '#ffffff',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
                                    fontFamily: 'sans-serif',
                                    marginLeft: '10px',
                                    flexGrow: 1
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <div style={{ fontWeight: 'bold', color: '#343a40' }}>
                                        Karar Tarihi: <span style={{ fontWeight: 'normal' }}>
                                            {selectedDecisionFile.decisionDate
                                                ? new Date(selectedDecisionFile.decisionDate).toLocaleDateString('tr-TR')
                                                : ""}
                                        </span>
                                    </div>
                                    <div style={{ fontWeight: 'bold', color: '#343a40' }}>
                                        Karar No: <span style={{ fontWeight: 'normal' }}>{
                                            selectedDecisionFile.decisionYear + "/" +
                                            selectedDecisionFile.decisionType + "." +
                                            selectedDecisionFile.decisionCount + "-" +
                                            selectedDecisionFile.decisionNumber}</span>
                                    </div>
                                </div>
                                <div style={{
                                    fontWeight: 'bold',
                                    color: '#343a40',
                                    border: 'none',
                                    padding: '8px 16px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    maxWidth: selectedDecisionFile.fileCourtFiles && selectedDecisionFile.fileCourtFiles.length > 0 ? '450px' : '600px'
                                }}>
                                    İhaleyi Yapan: <span style={{ fontWeight: 'normal' }}>{selectedDecisionFile.tenderer}</span>
                                </div>
                            </div>
                            {selectedDecisionFile.fileCourtFiles && selectedDecisionFile.fileCourtFiles.length > 0 && (
                                <button
                                    onClick={() => handleFileCourtFileClick(selectedDecisionFile)}
                                    style={{
                                        backgroundColor: '#0d6efd',
                                        border: 'none',
                                        color: '#fff',
                                        padding: '8px 16px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '500',
                                        transition: 'background-color 0.2s ease',
                                        whiteSpace: 'nowrap',
                                        marginLeft: '10px'
                                    }}
                                    onMouseEnter={(e) => {
                                        const target = e.target as HTMLButtonElement;
                                        target.style.backgroundColor = '#0b5ed7';
                                    }}
                                    onMouseLeave={(e) => {
                                        const target = e.target as HTMLButtonElement;
                                        target.style.backgroundColor = '#0d6efd';
                                    }}
                                >
                                    Mahkeme Kararı
                                </button>
                            )}
                        </div>

                        {userRole === "Admin" &&
                            <div style={{
                                marginBottom: '15px',
                                padding: '10px',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '4px',
                                border: '1px solid #e9ecef'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <strong>Etiketler</strong>
                                </div>
                                {selectedDecisionFileTags && selectedDecisionFileTags?.length > 0 ? (
                                    <div
                                        style={{
                                            marginTop: '10px',
                                            overflowX: 'auto',
                                            maxHeight: '100px', // 3 lines * 28px (approximate tag height)
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '10px',
                                            alignItems: 'center',
                                            scrollbarWidth: 'thin',
                                            scrollbarColor: '#dee2e6 #f8f9fa',
                                            paddingBottom: '4px',
                                        }}
                                    >
                                        {selectedDecisionFileTags.map((tag, index) => {
                                            const collectAllTags = (tag: Tag): Tag[] => {
                                                const result = [tag];
                                                if (tag.children && tag.children.length > 0) {
                                                    tag.children.forEach(child => {
                                                        result.push(...collectAllTags(child));
                                                    });
                                                }
                                                return result;
                                            };

                                            const allTags = collectAllTags(tag);

                                            return allTags
                                                .filter((currentTag) => !!currentTag.parentId)
                                                .map((currentTag, tagIndex) => (
                                                    <span
                                                        key={`${index}-${tagIndex}`}
                                                        style={{
                                                            backgroundColor: '#e9ecef',
                                                            color: '#495057',
                                                            padding: '4px 8px',
                                                            borderRadius: '4px',
                                                            fontSize: '13px',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '6px',
                                                            whiteSpace: 'nowrap',
                                                            marginBottom: '4px',
                                                        }}
                                                    >
                                                        <span>{currentTag.name}</span>
                                                        <button
                                                            onClick={() => {
                                                                deleteTag(currentTag);
                                                            }}
                                                            style={{
                                                                background: 'none',
                                                                border: 'none',
                                                                color: '#6c757d',
                                                                cursor: 'pointer',
                                                                padding: '0',
                                                                fontSize: '24px',
                                                                fontWeight: 'bold',
                                                                borderRadius: '50%',
                                                                width: '16px',
                                                                height: '16px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                transition: 'color 0.2s ease'
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                const target = e.target as HTMLButtonElement;
                                                                target.style.color = '#dc3545';
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                const target = e.target as HTMLButtonElement;
                                                                target.style.color = '#6c757d';
                                                            }}
                                                            title={`Etiketi kaldır: ${currentTag.name}`}
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ));
                                        })}
                                    </div>
                                ) : (
                                    <span style={{ color: '#6c757d' }}>Etiket yok</span>
                                )}
                            </div>}
                        <div style={{
                            height: '80vh',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '4px',
                            border: '1px solid #e9ecef'
                        }}>
                            {isLoadingFile ? (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    fontSize: '18px',
                                    color: '#6c757d'
                                }}>
                                    <div style={{
                                        display: 'inline-block',
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        border: '3px solid #dee2e6',
                                        borderTopColor: '#0d6efd',
                                        animation: 'spin 1s linear infinite'
                                    }}></div>
                                    Yükleniyor...
                                </div>
                            ) : (
                                <div style={{ width: '100%', height: '100%', overflowX: 'auto', maxWidth: '100%' }}>
                                    <pre style={{
                                        whiteSpace: 'pre',
                                        wordBreak: 'break-all',
                                        fontFamily: 'inherit',
                                        fontSize: '15px',
                                        color: '#343a40',
                                        margin: 0,
                                        padding: '16px',
                                        background: '#fff',
                                        borderRadius: '4px',
                                        minHeight: '100%',
                                        boxSizing: 'border-box'
                                    }}>
                                        {fileContent}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    decisionFiles && decisionFiles.length > 0 ? (
                        <ul>
                            {decisionFiles?.map((file) => (
                                <li key={file.id} style={{ marginBottom: '10px' }}>
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '16px',
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #dee2e6',
                                            borderRadius: '8px',
                                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
                                            fontFamily: 'sans-serif',
                                            position: 'relative',
                                            maxHeight: '90px', // 3 lines * 28px (approximate tag height)
                                        }}
                                    >
                                        {/* Sol blok: Karar Tarihi ve Karar No alt alta */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <div style={{ fontWeight: 'bold', color: '#343a40' }}>
                                                Karar Tarihi: <span style={{ fontWeight: 'normal' }}>
                                                    {file.decisionDate
                                                        ? new Date(file.decisionDate).toLocaleDateString('tr-TR')
                                                        : ""}
                                                </span>
                                            </div>
                                            <div style={{ fontWeight: 'bold', color: '#343a40', whiteSpace: 'nowrap' }}>
                                                Karar No: <span style={{ fontWeight: 'normal' }}>{
                                                    file.decisionYear + "/" +
                                                    file.decisionType + "." +
                                                    file.decisionCount + "-" +
                                                    file.decisionNumber}</span>
                                            </div>
                                        </div>
                                        <div style={{
                                            marginLeft: '15px',
                                            fontWeight: 'bold',
                                            color: '#343a40',
                                            maxWidth: file.fileCourtFiles && file.fileCourtFiles.length > 0 ? '500px' : '550px',
                                            overflow: 'hidden',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'normal',
                                        }}>
                                            <div style={{
                                                fontWeight: 'bold',
                                                overflow: 'hidden',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'normal',
                                            }}>
                                                İhaleyi Yapan: <span style={{ fontWeight: 'normal' }}>{file.tenderer}</span>
                                            </div>
                                        </div>

                                        {/* Sağdaki buton */}
                                        <div style={{ marginLeft: 'auto' }}>
                                            {file.fileCourtFiles && file.fileCourtFiles.length > 0 && (
                                                <button
                                                    onClick={() => handleFileCourtFileClick(file)}
                                                    style={{
                                                        backgroundColor: '#0d6efd',
                                                        border: 'none',
                                                        color: '#fff',
                                                        padding: '8px 16px',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '14px',
                                                        fontWeight: '500',
                                                        transition: 'background-color 0.2s ease',
                                                        whiteSpace: 'nowrap',
                                                        marginRight: '10px',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        const target = e.target as HTMLButtonElement;
                                                        target.style.backgroundColor = '#0b5ed7';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        const target = e.target as HTMLButtonElement;
                                                        target.style.backgroundColor = '#0d6efd';
                                                    }}
                                                >
                                                    Mahkeme
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleFileClick(file)}
                                                style={{
                                                    backgroundColor: '#0d6efd',
                                                    border: 'none',
                                                    color: '#fff',
                                                    padding: '8px 16px',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '14px',
                                                    fontWeight: '500',
                                                    transition: 'background-color 0.2s ease',
                                                    whiteSpace: 'nowrap'
                                                }}
                                                onMouseEnter={(e) => {
                                                    const target = e.target as HTMLButtonElement;
                                                    target.style.backgroundColor = '#0b5ed7';
                                                }}
                                                onMouseLeave={(e) => {
                                                    const target = e.target as HTMLButtonElement;
                                                    target.style.backgroundColor = '#0d6efd';
                                                }}
                                            >
                                                Karar
                                            </button>
                                        </div>
                                    </div>


                                </li>
                            ))
                            }
                            {
                                (decisionFiles?.length ?? 0) < 10 && Array(10 - (decisionFiles?.length ?? 0)).fill(0).map((_, index) => (
                                    <li key={`empty-${index}`} style={{ marginBottom: '10px' }}>
                                        <div style={{
                                            padding: '14px',
                                            backgroundColor: '#f8f9fa',
                                            border: '1px solid #dee2e6',
                                            borderRadius: '4px',
                                            visibility: 'hidden'
                                        }}>
                                            <span>Empty placeholder</span>
                                        </div>
                                    </li>
                                ))
                            }
                        </ul >
                    ) : <p>Bu etikette dosya bulunamadı.</p>
                )}
            </div >
            {
                totalCount > 0 && !selectedDecisionFile && (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '20px',
                        padding: '15px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '8px',
                        border: '1px solid #dee2e6',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '14px', color: '#6c757d' }}>
                                {/* Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount} files */}
                                {totalCount} Dosyadan {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, totalCount)} arası gösteriliyor
                            </span>
                            {/* <select
                                value={pageSize}
                                onChange={(e) => onPageSizeChange && onPageSizeChange(Number(e.target.value))}
                                style={{
                                    padding: '4px 8px',
                                    border: '1px solid #ced4da',
                                    borderRadius: '4px',
                                    fontSize: '14px'
                                }}
                            >
                                <option value={5}>5 dosya</option>
                                <option value={10}>10 dosya</option>
                                <option value={20}>20 dosya</option>
                                <option value={50}>50 dosya</option>
                            </select> */}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <button
                                onClick={() => onPageChange && onPageChange(currentPage - 1)}
                                disabled={currentPage <= 1}
                                style={{
                                    padding: '8px 12px',
                                    backgroundColor: currentPage <= 1 ? colors.neutral[200] : colors.neutral[800],
                                    color: currentPage <= 1 ? colors.neutral[500] : 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Önceki
                            </button>

                            {(() => {
                                const totalPages = Math.ceil(totalCount / pageSize);
                                const maxVisiblePages = 5;
                                const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                                const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                                const pageNumbers = [];

                                if (startPage > 1) {
                                    pageNumbers.push(
                                        <button
                                            key={1}
                                            onClick={() => onPageChange && onPageChange(1)}
                                            style={{
                                                padding: '8px 12px',
                                                backgroundColor: 'white',
                                                color: colors.neutral[800],
                                                border: `1px solid ${colors.neutral[400]}`,
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                margin: '0 2px'
                                            }}
                                        >
                                            1
                                        </button>
                                    );

                                    if (startPage > 2) {
                                        pageNumbers.push(<span key="ellipsis1" style={{ margin: '0 5px' }}>...</span>);
                                    }
                                }

                                for (let i = startPage; i <= endPage; i++) {
                                    pageNumbers.push(
                                        <button
                                            key={i}
                                            onClick={() => onPageChange && onPageChange(i)}
                                            style={{
                                                padding: '8px 12px',
                                                backgroundColor: i === currentPage ? colors.neutral[800] : 'white',
                                                color: i === currentPage ? 'white' : colors.neutral[800],
                                                border: `1px solid ${colors.neutral[400]}`,
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                margin: '0 2px'
                                            }}
                                        >
                                            {i}
                                        </button>
                                    );
                                }

                                if (endPage < totalPages) {
                                    if (endPage < totalPages - 1) {
                                        pageNumbers.push(<span key="ellipsis2" style={{ margin: '0 5px' }}>...</span>);
                                    }

                                    pageNumbers.push(
                                        <button
                                            key={totalPages}
                                            onClick={() => onPageChange && onPageChange(totalPages)}
                                            style={{
                                                padding: '8px 12px',
                                                backgroundColor: 'white',
                                                color: colors.neutral[800],
                                                border: `1px solid ${colors.neutral[400]}`,
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                margin: '0 2px'
                                            }}
                                        >
                                            {totalPages}
                                        </button>
                                    );
                                }

                                return pageNumbers;
                            })()}

                            <button
                                onClick={() => onPageChange && onPageChange(currentPage + 1)}
                                disabled={currentPage >= Math.ceil(totalCount / pageSize)}
                                style={{
                                    padding: '8px 12px',
                                    backgroundColor: currentPage >= Math.ceil(totalCount / pageSize) ? colors.neutral[200] : colors.neutral[800],
                                    color: currentPage >= Math.ceil(totalCount / pageSize) ? colors.neutral[500] : 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: currentPage >= Math.ceil(totalCount / pageSize) ? 'not-allowed' : 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Sonraki
                            </button>
                        </div>
                    </div>
                )
            }



        </div >
    );
}
