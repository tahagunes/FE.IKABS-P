'use client'
import TagList from "@/components/TagList";
import FileList from "@/components/FileList";
import { DecisionFile, Tag } from "@/interfaces/common";
import { useEffect, useState } from "react";
import { AuthService } from "@/services/authService";
import { getAllTagHierarchical, getUpRelativeHierarchicalTags } from "@/services/tagService";
import { getAllDecisionFiles, getDecisionFilesByTag, postDecisionFile } from "@/services/decisionFileService";
import Loading from "@/components/loading";
import { colors } from "@/lib/colors";
import AlertModal from "@/components/AlertModal";
import { useAlert } from "@/hooks/useAlert";
import { postCourtFile } from "@/services/courtFileService";

export default function AdminHome() {
    const [selectedTag, setSelectedTag] = useState<Tag>();
    const [tags, setTags] = useState<Tag[]>([]);
    const [decisionFiles, setDecisionFiles] = useState<DecisionFile[]>([]);
    const [selectedDecisionFile, setSelectedDecisionFile] = useState<DecisionFile | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { alertProps, showSuccess, showError, showConfirm, showWarning } = useAlert();
    const [isLoadingFile, setIsLoadingFile] = useState(false);
    const [fileContent, setFileContent] = useState<string | null>(null);
    const [fileUrl, setFileUrl] = useState<string | null>(null);
    const [selectedDecisionFileTags, setSelectedDecisionFileTags] = useState<Tag[]>([]);
    const [showTagSelector, setShowTagSelector] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedFiles, setUploadedFiles] = useState(0);
    const [currentBatch, setCurrentBatch] = useState(0);
    const [totalFiles, setTotalFiles] = useState(0);
    const [totalBatches, setTotalBatches] = useState(0);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [isDecision, setIsDecision] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);


    const accessToken = AuthService.getAccessToken();
    if (!accessToken) {

        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                color: '#666'
            }}>
            </div>
        );
    }

    const userRole = AuthService.getUserRole();

    useEffect(() => {
        if (selectedTag) {
            setSearchQuery("");
            fetchFiles();
        } else {
            fetchAllFiles();
        }
        setCurrentPage(1);
    }, [selectedTag]);

    useEffect(() => {

        if (selectedTag) {
            fetchFiles();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        } else {
            fetchAllFiles();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
        ;
    }, [currentPage, searchQuery]);


    useEffect(() => {
        if (selectedDecisionFile) {
            setIsLoading(true);
            const fetchFileContent = async () => {
                setIsLoadingFile(true);
                setFileContent(null);
                try {
                    // Use a dedicated function to fetch a single file by id
                    const response = await getAllDecisionFiles({ id: selectedDecisionFile.id ?? "" });
                    setFileContent(response.items[0].content);
                } catch (error) {
                    console.error("Dosya içeriği getirme hatası:", selectedDecisionFile.fileName, error);
                    setFileContent("Dosya içeriği okuma hatası");
                }
                try {
                    const responseTags = await getUpRelativeHierarchicalTags({
                        fileId: selectedDecisionFile.id
                    });
                    setSelectedDecisionFileTags(responseTags);
                } catch (error) {
                    console.error("Dosya etiketlerini getirme hatası:", selectedDecisionFile.fileName, error);
                    setSelectedDecisionFileTags([]);
                }
                setIsLoadingFile(false);
                setIsLoading(false);
            }
            fetchFileContent();
        }

    }, [selectedDecisionFile]);

    useEffect(() => {
        setIsLoading(true);
        const fetchTags = async () => {
            try {
                const response = await getAllTagHierarchical();
                setTags(response.items);
            } catch (error) {
                console.error("Etiket getirme hatası:", error);
            }
            setIsLoading(false);
        };
        fetchTags();
    }, []);

    const needRefreshTagList = async () => {
        setIsLoading(true);
        try {
            const response = await getAllTagHierarchical();
            setTags(response.items);
        } catch (error) {
            console.error("Etiket getirme hatası:", error);
        }
        setIsLoading(false);
    };

    const fetchFiles = async () => {
        setIsLoading(true);
        setSelectedDecisionFile(null);
        try {
            const response = await getDecisionFilesByTag({
                tagId: selectedTag?.id ?? "",
                pageNumber: currentPage,
                sortOrder: 'asc'
            });
            setDecisionFiles(response.items);
            setTotalCount(response.totalCount);
        } catch (error) {
            console.error("Etiket için dosya getirme hatası:", selectedTag?.name, error);
        }
        setIsLoading(false);
    };

    const fetchAllFiles = async () => {
        setIsLoading(true);
        setSelectedDecisionFile(null);
        try {
            const response = await getAllDecisionFiles({
                pageNumber: currentPage,
                sortOrder: 'asc',
                fileName: searchQuery || undefined
            });
            setDecisionFiles(response.items.map(decisionFiles => decisionFiles).filter((file): file is DecisionFile => file !== undefined));
            setTotalCount(response.totalCount);
        } catch (error) {
            console.error("Dosya getirme hatası:", error);
        }
        setIsLoading(false);
    };

    const needRefreshDecisionFiles = async () => {
        fetchAllFiles();
        setSelectedDecisionFile(null);
        setSelectedTag(undefined);
        setSearchQuery("");
    }

    const handlePageChange = (page: number) => {
        setCurrentPage(page);

    };

    const needRefreshFileTags = async () => {
        setIsLoading(true);
        try {
            const responseTags = await getUpRelativeHierarchicalTags({
                fileId: selectedDecisionFile?.id
            });
            setSelectedDecisionFileTags(responseTags);
        } catch (error) {
            console.error("Dosya etiketlerini getirme hatası:", selectedDecisionFile?.fileName, error);
            setSelectedDecisionFileTags([]);
        }
        setIsLoading(false);
    }

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const { valid, invalid } = validateFiles(files);

            if (invalid.length > 0) {
                const invalidFileNames = invalid.map(f => `${f.name} (${formatFileSize(f.size)})`).join(', ');
                if (isDecision) {
                    showError(
                        'Dosya Boyutu Hatası',
                        `Şu dosyalar çok büyük (maksimum 5MB): ${invalidFileNames}`
                    );
                }
                else {
                    showError(
                        'Mahkeme Boyutu Hatası',
                        `Şu mahkemeler çok büyük (maksimum 5MB): ${invalidFileNames}`
                    );
                }

            }

            if (valid.length > 0) {
                const validFileList = new DataTransfer();
                valid.forEach(file => validFileList.items.add(file));
                await handleFileUploadLogic(validFileList.files);
            }

            event.target.value = '';
        }
    };

    const handleFileUploadLogic = async (files: FileList) => {
        if (!files || files.length === 0) return;

        setIsUploading(true);
        setUploadProgress(0);
        setUploadedFiles(0);
        setCurrentBatch(0);

        const maxFileSize = 25 * 1024 * 1024; // 25MB limit per request
        const fileArray = Array.from(files);
        const batches: File[][] = [];
        let currentBatchFiles: File[] = [];
        let currentBatchSize = 0;

        // Group files into batches based on size limit
        for (const file of fileArray) {
            const fileSize = file.size;

            // If adding this file would exceed the limit, start a new batch
            if (currentBatchSize + fileSize > maxFileSize && currentBatchFiles.length > 0) {
                batches.push([...currentBatchFiles]);
                currentBatchFiles = [file];
                currentBatchSize = fileSize;
            } else {
                currentBatchFiles.push(file);
                currentBatchSize += fileSize;
            }
        }

        // Add the last batch if it has files
        if (currentBatchFiles.length > 0) {
            batches.push(currentBatchFiles);
        }

        setTotalFiles(fileArray.length);
        setTotalBatches(batches.length);

        try {

            let totalSuccessfulUploads = 0;

            for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
                setCurrentBatch(batchIndex + 1);
                const batch = batches[batchIndex];

                const formData = new FormData();
                batch.forEach(file => {
                    formData.append('request', file);
                });

                if (isDecision) {
                    try {
                        const response = await postDecisionFile(formData);
                        if (Array.isArray(response)) {
                            totalSuccessfulUploads += response.length;
                        } else {
                            totalSuccessfulUploads += 1;
                        }
                        setUploadedFiles(totalSuccessfulUploads);
                        setUploadProgress(Math.round((totalSuccessfulUploads / fileArray.length) * 100));

                        await new Promise(resolve => setTimeout(resolve, 300));
                    } catch (batchError) {
                        console.error(`Batch ${batchIndex + 1} upload error:`, batchError);
                    }
                }
                else {
                    try {
                        const response = await postCourtFile(formData);
                        if (Array.isArray(response)) {
                            totalSuccessfulUploads += response.length;
                        } else {
                            totalSuccessfulUploads += 1;
                        }
                        setUploadedFiles(totalSuccessfulUploads);
                        setUploadProgress(Math.round((totalSuccessfulUploads / fileArray.length) * 100));
                        await new Promise(resolve => setTimeout(resolve, 300));
                    }
                    catch (batchError) {
                        console.error(`Batch ${batchIndex + 1} upload error:`, batchError);
                    }
                }
            }

            needRefreshDecisionFiles();

            if (totalSuccessfulUploads > 0) {
                const failedUploads = fileArray.length - totalSuccessfulUploads;
                if (failedUploads === 0) {
                    if (isDecision) {
                        showSuccess(
                            'Dosya Yükleme Başarılı',
                            `${totalSuccessfulUploads} dosya başarıyla yüklendi!`
                        );
                    }
                    else {
                        showSuccess(
                            'Mahkeme Yükleme Başarılı',
                            `${totalSuccessfulUploads} mahkeme başarıyla yüklendi!`
                        );
                    }
                } else {
                    if (isDecision) {
                        showSuccess(
                            'Kısmi Yükleme Başarılı',
                            `${totalSuccessfulUploads} dosya başarıyla yüklendi. ${failedUploads} dosya yüklenemedi.`
                        );
                    }
                    else {
                        showSuccess(
                            'Kısmi Yükleme Başarılı',
                            `${totalSuccessfulUploads} mahkeme başarıyla yüklendi. ${failedUploads} mahkeme yüklenemedi.`
                        );
                    }
                }
            } else {
                if (isDecision) {
                    showError('Dosya Yükleme Hatası', 'Hiçbir dosya yüklenemedi. Lütfen tekrar deneyin.');
                }
                else {
                    showError('Mahkeme Yükleme Hatası', 'Hiçbir mahkeme yüklenemedi. Lütfen tekrar deneyin.');
                }
            }



            // Auto-close modal after 2 seconds
            setTimeout(() => {
                setShowUploadModal(false);
            }, 2000);
        } catch (error) {
            console.error("Dosya yükleme hatası:", error);
            showError('Dosya Yükleme Hatası', 'Dosyalar yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');

        }

        setIsUploading(false);
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const validateFiles = (files: FileList): { valid: File[], invalid: File[], totalSize: number } => {
        const maxFileSize = 5 * 1024 * 1024; // 5MB per file
        const validFiles: File[] = [];
        const invalidFiles: File[] = [];
        let totalSize = 0;

        Array.from(files).forEach(file => {
            if (file.size > maxFileSize) {
                invalidFiles.push(file);
            } else {
                validFiles.push(file);
                totalSize += file.size;
            }
        });

        return { valid: validFiles, invalid: invalidFiles, totalSize };
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        if (isUploading) return;

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            const { valid, invalid } = validateFiles(files);

            if (invalid.length > 0) {
                const invalidFileNames = invalid.map(f => `${f.name} (${formatFileSize(f.size)})`).join(', ');
                showError(
                    'Dosya Boyutu Hatası',
                    `Şu dosyalar çok büyük (maksimum 5MB): ${invalidFileNames}`
                );
            }

            if (valid.length > 0) {
                const validFileList = new DataTransfer();
                valid.forEach(file => validFileList.items.add(file));
                handleFileUploadLogic(validFileList.files);
            }
        }
    };

    return (
        <>
            <Loading isLoading={isLoading} />
            <div className="main-container">

                <AlertModal {...alertProps} />
                <div className="top-section">
                    <input
                        type="file"
                        id="fileUpload"
                        multiple
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        style={{ display: 'none' }}
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                    />

                    <div style={{ display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'center' }}>
                        <button
                            onClick={() => {
                                setShowUploadModal(true)
                                setIsDecision(true)
                            }}
                            disabled={isUploading}
                            style={{
                                background: colors.primary.light,
                                color: 'white',
                                border: 'none',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            }}
                            onMouseEnter={(e) => {
                                const target = e.target as HTMLButtonElement;
                                target.style.backgroundColor = colors.primary.dark;
                                target.style.transform = 'translateY(-1px)';
                                target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                            }}
                            onMouseLeave={(e) => {
                                const target = e.target as HTMLButtonElement;
                                target.style.backgroundColor = colors.primary.light;
                                target.style.transform = 'translateY(0)';
                                target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                            }}
                            title="Dosya yükleme modalını aç"
                        >
                            📁 Karar Yükle
                        </button>
                        <button
                            onClick={() => {
                                setShowUploadModal(true)
                                setIsDecision(false)
                            }}
                            disabled={isUploading}
                            style={{
                                background: colors.primary.light,
                                color: 'white',
                                border: 'none',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            }}
                            onMouseEnter={(e) => {
                                const target = e.target as HTMLButtonElement;
                                target.style.backgroundColor = colors.primary.dark;
                                target.style.transform = 'translateY(-1px)';
                                target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                            }}
                            onMouseLeave={(e) => {
                                const target = e.target as HTMLButtonElement;
                                target.style.backgroundColor = colors.primary.light;
                                target.style.transform = 'translateY(0)';
                                target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                            }}
                            title="Dosya yükleme modalını aç"
                        >
                            📁 Mahkeme Yükle
                        </button>
                    </div>

                    <button
                        disabled={!selectedTag}
                        onClick={() => {

                            needRefreshDecisionFiles()
                                ;
                        }}
                        style={{
                            background: !selectedTag ? '#cccccc' : colors.primary.light,
                            color: 'white',
                            border: 'none',
                            padding: '10px 16px',
                            borderRadius: '8px',
                            cursor: !selectedTag ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s ease',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        }}
                        onMouseEnter={(e) => {
                            if (!selectedTag) return;
                            const target = e.target as HTMLButtonElement;
                            target.style.backgroundColor = colors.primary.dark;
                            target.style.transform = 'translateY(-1px)';
                            target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                        }}
                        onMouseLeave={(e) => {
                            if (!selectedTag) return;
                            const target = e.target as HTMLButtonElement;
                            target.style.backgroundColor = colors.primary.light;
                            target.style.transform = 'translateY(0)';
                            target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                        }}
                        title="Tüm dosyaları filtresiz göster"
                    >
                        🗂️ Tüm Dosyalar
                    </button>

                </div>

                <div className="content-container">
                    <div className="left-section">
                        <TagList
                            setSelectedTag={setSelectedTag}
                            userRole={userRole}
                            tags={tags}
                            needRefreshTagList={needRefreshTagList}
                            setIsLoading={setIsLoading}
                            showSuccess={showSuccess}
                            showError={showError}
                            showWarning={showWarning}
                            showConfirm={showConfirm}
                            setIsLoadingFile={setIsLoadingFile}
                            selectedDecisionFile={selectedDecisionFile}
                            setSelectedDecisionFileTags={setSelectedDecisionFileTags}
                            selectedDecisionFileTags={selectedDecisionFileTags}
                            needRefreshFileTags={needRefreshFileTags}
                        />
                    </div>
                    <div className="right-section">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '10px',
                            fontSize: '36px',
                            fontWeight: 'bold',
                            color: '#343a40',
                            padding: '10px 0',
                            border: '1px solid #dee2e6',
                        }}>{selectedTag?.name ?? "Tüm Dosyalar"}</div>
                        <FileList
                            setDecisionFiles={setDecisionFiles}
                            setSelectedDecisionFile={setSelectedDecisionFile}
                            setFileUrl={setFileUrl}
                            setSelectedDecisionFileTags={setSelectedDecisionFileTags}
                            setShowTagSelector={setShowTagSelector}

                            onPageChange={handlePageChange}
                            showError={showError}

                            userRole={userRole}
                            decisionFiles={decisionFiles}
                            selectedDecisionFile={selectedDecisionFile}
                            totalCount={totalCount}
                            currentPage={currentPage}
                            fileUrl={fileUrl}
                            isLoadingFile={isLoadingFile}
                            selectedDecisionFileTags={selectedDecisionFileTags}
                            fileContent={fileContent}
                            showTagSelector={showTagSelector}
                        />
                    </div>
                </div>
                {
                    showUploadModal && (
                        <div
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                zIndex: 1000,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onClick={() => !isUploading && setShowUploadModal(false)}
                        >
                            <div
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: '12px',
                                    padding: '30px',
                                    maxWidth: '500px',
                                    width: '90%',
                                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                                    position: 'relative'
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '25px',
                                    paddingBottom: '15px',
                                    borderBottom: '2px solid #dee2e6'
                                }}>
                                    <h3 style={{ margin: 0, color: '#333', fontSize: '20px', fontWeight: '600' }}>
                                        {isDecision ? "📁 Dosya Yükle" : "📁 Mahkeme Yükle"}
                                    </h3>
                                    {!isUploading && (
                                        <button
                                            onClick={() => setShowUploadModal(false)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                fontSize: '24px',
                                                cursor: 'pointer',
                                                color: '#6c757d',
                                                padding: '0',
                                                width: '30px',
                                                height: '30px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                borderRadius: '50%',
                                                transition: 'all 0.2s ease'
                                            }}
                                            onMouseEnter={(e) => {
                                                const target = e.target as HTMLButtonElement;
                                                target.style.backgroundColor = '#f8f9fa';
                                                target.style.color = '#dc3545';
                                            }}
                                            onMouseLeave={(e) => {
                                                const target = e.target as HTMLButtonElement;
                                                target.style.backgroundColor = 'transparent';
                                                target.style.color = '#6c757d';
                                            }}
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>

                                <div
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragEnter={handleDragEnter}
                                    onDragLeave={handleDragLeave}
                                    onClick={() => !isUploading && document.getElementById('fileUpload')?.click()}
                                    style={{
                                        border: isDragOver ? '3px dashed #007bff' : '3px dashed #dee2e6',
                                        borderRadius: '12px',
                                        padding: '40px 20px',
                                        textAlign: 'center',
                                        cursor: isUploading ? 'not-allowed' : 'pointer',
                                        backgroundColor: isDragOver ? '#f8f9ff' : (isUploading ? '#f8f9fa' : '#ffffff'),
                                        transition: 'all 0.3s ease',
                                        minHeight: '200px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '15px',
                                        position: 'relative',
                                        boxShadow: isDragOver ? '0 8px 25px rgba(0, 123, 255, 0.15)' : '0 2px 8px rgba(0,0,0,0.1)'
                                    }}
                                >
                                    <div style={{ fontSize: '48px' }}>
                                        {isUploading ? '⏳' : (isDragOver ? '📂' : '📁')}
                                    </div>
                                    <div style={{
                                        fontSize: '18px',
                                        color: isUploading ? '#6c757d' : '#495057',
                                        fontWeight: '600',
                                        maxWidth: '350px',
                                        lineHeight: '1.4'
                                    }}>
                                        {isDecision
                                            ? (
                                                isUploading
                                                    ? `Karar dosyaları yükleniyor... (${uploadedFiles}/${totalFiles})`
                                                    : (isDragOver
                                                        ? 'Karar dosyalarını buraya bırakın'
                                                        : 'Karar dosyalarını sürükleyip bırakın veya tıklayın'
                                                    )
                                            )
                                            : (
                                                isUploading
                                                    ? `Mahkeme dosyaları yükleniyor... (${uploadedFiles}/${totalFiles})`
                                                    : (isDragOver
                                                        ? 'Mahkeme dosyalarını buraya bırakın'
                                                        : 'Mahkeme dosyalarını sürükleyip bırakın veya tıklayın'
                                                    )
                                            )
                                        }
                                    </div>
                                    <div style={{
                                        fontSize: '14px',
                                        color: '#6c757d',
                                        marginTop: '8px',
                                        fontWeight: '400',
                                        padding: '8px 16px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '20px',
                                        border: '1px solid #e9ecef'
                                    }}>
                                        Desteklenen formatlar: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG, GIF
                                        <br />
                                        <small>Maksimum dosya boyutu: 5MB | Toplu yükleme: 25MB/batch</small>
                                    </div>
                                    {isUploading && (
                                        <div style={{
                                            marginTop: '15px',
                                            width: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '10px'
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                fontSize: '14px',
                                                color: '#495057'
                                            }}>
                                                <span>İlerleme: {uploadProgress}%</span>
                                                <span>{totalBatches > 1 ? `Batch ${currentBatch}/${totalBatches}` : `${uploadedFiles}/${totalFiles} dosya`}</span>
                                            </div>
                                            <div style={{
                                                width: '100%',
                                                height: '8px',
                                                backgroundColor: '#e9ecef',
                                                borderRadius: '4px',
                                                overflow: 'hidden'
                                            }}>
                                                <div style={{
                                                    width: `${uploadProgress}%`,
                                                    height: '100%',
                                                    backgroundColor: '#007bff',
                                                    borderRadius: '4px',
                                                    transition: 'width 0.3s ease'
                                                }} />
                                            </div>
                                            <div style={{
                                                fontSize: '16px',
                                                color: uploadProgress === 100 ? '#28a745' : '#007bff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                justifyContent: 'center'
                                            }}>
                                                {uploadProgress === 100 ? (
                                                    <>
                                                        <div style={{ fontSize: '20px' }}>✅</div>
                                                        Tamamlandı!
                                                    </>
                                                ) : (
                                                    <>
                                                        <div style={{
                                                            width: '20px',
                                                            height: '20px',
                                                            border: '3px solid #f3f3f3',
                                                            borderTop: '3px solid #007bff',
                                                            borderRadius: '50%',
                                                            animation: 'spin 1s linear infinite'
                                                        }} />
                                                        İşleniyor...
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                }
            </div>
        </>

    );
}
