import { DecisionFile, Tag } from "@/interfaces/common";
import { deleteTag, postTag, updateTag } from "@/services/tagService";
import { useState } from "react";
import { deleteFileTag, postFileTag } from "@/services/fileTagService";

export interface TagItemProps {
    tag: Tag;
    tagIndex: string;
    expandedTags: Set<string>;
    toggleTag: (index: string) => void;
    onTagClick: (tag: Tag) => void;
    needRefreshTagList?: () => void;
    needRefreshFileTags?: () => void;
    userRole?: string | null;
    showError?: (title: string, message: string, onConfirm?: () => void) => void;
    showWarning?: (title: string, message: string, onConfirm?: () => void) => void;
    selectedDecisionFile?: DecisionFile | null;
    selectedDecisionFileTags?: Tag[];
    setIsLoading?: (isLoading: boolean) => void;
}
export default function TagItem({
    tag,
    tagIndex,
    expandedTags,
    toggleTag,
    onTagClick,
    needRefreshTagList,
    userRole,
    showError,
    showWarning,
    selectedDecisionFile,
    selectedDecisionFileTags,
    needRefreshFileTags,
    setIsLoading,
}: TagItemProps) {
    const hasChildren = tag.children && tag.children.length > 0;
    const isExpanded = expandedTags.has(tagIndex);
    const [showAddInput, setShowAddInput] = useState(false);
    const [showEditInput, setShowEditInput] = useState(false);
    const [newTagName, setNewTagName] = useState('');
    const [newEditTagName, setEditNewTagName] = useState('');

    const handleEditTag = async () => {
        if (showEditInput) {
            if (!tag.id) {
                showError?.('Hata', "Etiket düzenlenemez: Etiket ID'si eksik");
                return;
            }
            if (newEditTagName && newEditTagName.trim()) {
                setIsLoading?.(true);
                try {
                    await updateTag({ id: tag.id, name: newEditTagName });
                    needRefreshTagList?.();
                    setShowEditInput(false);
                } catch (error) {
                    // Error handled by UI
                }
                setIsLoading?.(false);
            }
        }
    };

    const handleEdit = (tag: Tag) => {
        if (!tag.id) {
            showError?.('Hata', "Etiket düzenlenemez: Etiket ID'si eksik");
            return;
        }

        setShowEditInput(true);
        setEditNewTagName(tag.name);
    };

    const handleAddNewTag = async () => {
        if (showAddInput) {
            if (newTagName.trim()) {
                setIsLoading?.(true);
                try {
                    await postTag({ name: newTagName, parentId: tag.id });
                    needRefreshTagList?.();
                } catch (error) {
                    // Error handled by UI
                }
                setIsLoading?.(false);
                setNewTagName('');
                setShowAddInput(false);
            }
        } else {
            setShowAddInput(true);
        }
    };

    const handleAddChildTag = async () => {
        if (newTagName.trim()) {
            setIsLoading?.(true);
            try {
                await postTag({ name: newTagName, parentId: tag.id });
                needRefreshTagList?.();
            } catch (error) {
                // Error handled by UI
            }
            setIsLoading?.(false);
            setNewTagName('');
            setShowAddInput(false);
        }
    };

    const handleCancelAdd = () => {
        setNewTagName('');
        setShowAddInput(false);
    };

    const handleCancelEdit = () => {
        setEditNewTagName('');
        setShowEditInput(false);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleAddChildTag();
        } else if (e.key === 'Escape') {
            handleCancelAdd();
        }
    };

    const mixedTags = selectedDecisionFileTags?.map((tag) => {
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
    })

    const handleDeleteFileTag = (tag: Tag) => {
        if (!selectedDecisionFile || !selectedDecisionFile.id || !tag.id) {
            showError?.('Hata', "Dosya etiketi silinemez: Dosya veya etiket ID'si eksik");
            return;
        }

        const response = deleteFileTag(
            {
                fileId: selectedDecisionFile.id,
                tagId: tag.id
            }
        );
        response.then(() => {
            needRefreshFileTags?.();

        }).catch(error => {
            needRefreshFileTags?.();
        });
    }

    const handleAddFileTag = (tag: Tag) => {
        if (!selectedDecisionFile || !selectedDecisionFile.id || !tag.id) {
            showError?.('Hata', "Dosya etiketi eklenemez: Dosya veya etiket ID'si eksik");
            return;
        }

        const response = postFileTag(
            {
                fileId: selectedDecisionFile.id,
                tagId: tag.id
            }
        );
        response.then(() => {
            needRefreshFileTags?.();

        }).catch(error => {
            // Error handled by UI
        });
    }

    const handleDelete = (tag: Tag) => {
        if (!tag.id) {
            showError?.('Hata', "Etiket silinemez: Etiket ID'si eksik");
            return;
        }
        const response = deleteTag(tag.id);
        response.then(() => {
            needRefreshTagList?.();
        }).catch(error => {
            showError?.('Hata', "Etiket silme işlemi başarısız oldu. Lütfen tekrar deneyin.");
        });
    };
    return (
        <li >
            <div style={{
                display: 'flex',
                alignItems: 'center',
                marginLeft:
                    (!hasChildren && tag.parentId != null && (!isExpanded || (tag.children?.length === 0))) ? '13px' : '0px'
            }}>
                {hasChildren && (
                    <button
                        onClick={() => toggleTag(tagIndex)}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '15px',
                            color: '#666',
                            padding: '0',
                            height: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        {isExpanded ? '▼' : '▶'}
                    </button>
                )}

                <button
                    onClick={() => !showEditInput && onTagClick(tag)}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        transition: 'background-color 0.2s ease',
                        fontSize: '16px',
                        textAlign: 'left'
                    }}
                >
                    {showEditInput ?
                        <>
                            <input
                                type="text"
                                value={newEditTagName}
                                onChange={(e) => setEditNewTagName(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Etiket adını girin"
                                autoFocus
                                style={{
                                    padding: '4px 8px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    fontSize: '14px',
                                    outline: 'none',
                                    minWidth: '150px'
                                }}
                            />
                            <button
                                onClick={handleEditTag}
                                disabled={!newEditTagName.trim()}
                                style={{
                                    background: newEditTagName.trim() ? '#28a745' : '#ccc',
                                    color: 'white',
                                    border: 'none',
                                    cursor: newEditTagName.trim() ? 'pointer' : 'not-allowed',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    fontWeight: '500'
                                }}
                                title="Etiketi kaydet"
                            >
                                ✓
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                style={{
                                    background: '#dc3545',
                                    color: 'white',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    fontWeight: '500'
                                }}
                                title="İptal"
                            >
                                ✕
                            </button>
                        </>
                        :
                        <div style={{
                            fontWeight: 'bold',
                            fontSize: '12px',
                            whiteSpace: 'nowrap',
                            display: 'flex',
                            alignItems: 'center',
                        }}>
                            {selectedDecisionFile && tag.parentId != null && (
                                <input
                                    type="checkbox"
                                    checked={mixedTags?.some((tags) => tags.some((t) => t.id === tag.id))}
                                    onClick={e => e.stopPropagation()}
                                    onChange={() => {
                                        if (mixedTags?.some((tags) => tags.some((t) => t.id === tag.id))) {
                                            handleDeleteFileTag(tag)
                                        }
                                        else {
                                            handleAddFileTag(tag)
                                        }
                                    }}
                                    style={{
                                        marginLeft: !isExpanded ? '2px' : '0px',
                                        marginRight: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                />
                            )}
                            {tag.name}
                        </div>
                    }

                </button>
                {!showAddInput && !showEditInput && (
                    <div>
                        <button
                            onClick={handleAddNewTag}
                            style={{
                                background: 'none',
                                border: '1px solid #ddd',
                                cursor: 'pointer',
                                marginLeft: '8px',
                                paddingBottom: '4px',
                                borderRadius: '4px',
                                fontSize: '24px',
                                color: '#666',
                                transition: 'all 0.2s ease',
                                width: '24px',
                                height: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                boxSizing: 'border-box'
                            }}
                            title="Yeni etiket ekle"
                        >
                            <span style={{ width: '100%', textAlign: 'center' }}>+</span>
                        </button>
                    </div>
                )
                }
                {userRole === "Admin" && !showAddInput && !showEditInput &&
                    <button
                        onClick={() => {
                            handleEdit(tag)
                        }}
                        style={{
                            background: 'none',
                            border: '1px solid #ddd',
                            cursor: 'pointer',
                            marginLeft: '8px',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#666',
                            transition: 'all 0.2s ease',
                            maxWidth: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        title={`${tag.name} etiketini düzenle`}
                    >

                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M3 17.25V21h3.75l11.06-11.06-3.75-3.75L3 17.25zm17.71-10.04a1.003 1.003 0 0 0 0-1.42l-2.5-2.5a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                        </svg>
                    </button>
                }
                {userRole === "Admin" && !showAddInput && !showEditInput &&
                    <button
                        onClick={() => {
                            handleDelete(tag)
                        }}
                        style={{
                            background: 'none',
                            border: '1px solid #ddd',
                            cursor: 'pointer',
                            marginLeft: '8px',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#666',
                            transition: 'all 0.2s ease',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        title={`${tag.name} etiketini sil`}
                    >
                        <svg style={{ height: '12px', width: '12px' }} version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122.878 122.88"  >
                            <path d="M1.426,8.313c-1.901-1.901-1.901-4.984,0-6.886c1.901-1.902,4.984-1.902,6.886,0l53.127,53.127l53.127-53.127 c1.901-1.902,4.984-1.902,6.887,0c1.901,1.901,1.901,4.985,0,6.886L68.324,61.439l53.128,53.128c1.901,1.901,1.901,4.984,0,6.886 c-1.902,1.902-4.985,1.902-6.887,0L61.438,68.326L8.312,121.453c-1.901,1.902-4.984,1.902-6.886,0 c-1.901-1.901-1.901-4.984,0-6.886l53.127-53.128L1.426,8.313L1.426,8.313z" />
                        </svg>
                    </button>
                }
            </div >
            {showAddInput && (
                <>
                    <input
                        type="text"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Etiket adını girin"
                        autoFocus
                        style={{
                            padding: '4px 8px',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '14px',
                            outline: 'none',
                            minWidth: '150px'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#007bff'}
                        onBlur={(e) => e.target.style.borderColor = '#ddd'}
                    />
                    <button
                        onClick={handleAddNewTag}
                        disabled={!newTagName.trim()}
                        style={{
                            background: newTagName.trim() ? '#28a745' : '#ccc',
                            color: 'white',
                            border: 'none',
                            cursor: newTagName.trim() ? 'pointer' : 'not-allowed',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '500'
                        }}
                        title="Etiketi kaydet"
                    >
                        ✓
                    </button>
                    <button
                        onClick={handleCancelAdd}
                        style={{
                            background: '#dc3545',
                            color: 'white',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '500'
                        }}
                        title="İptal"
                    >
                        ✕
                    </button>
                </>
            )}
            {
                (hasChildren && isExpanded) || showAddInput ? (
                    <ul style={{ marginLeft: '17px' }}>
                        {hasChildren && tag.children!.map((child, childIndex) => (
                            <TagItem
                                key={childIndex}
                                tag={child}
                                tagIndex={`${tagIndex}-${childIndex}`}
                                expandedTags={expandedTags}
                                toggleTag={toggleTag}
                                onTagClick={onTagClick}
                                needRefreshTagList={needRefreshTagList}
                                userRole={userRole}
                                selectedDecisionFile={selectedDecisionFile}
                                selectedDecisionFileTags={selectedDecisionFileTags}
                                needRefreshFileTags={needRefreshFileTags}
                                setIsLoading={setIsLoading}
                                showError={showError}
                                showWarning={showWarning}
                            />
                        ))}
                    </ul>
                ) : null
            }
        </li >
    );
}