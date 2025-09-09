'use client';

import { DecisionFile, Tag } from "@/interfaces/common";
import { postTag } from "@/services/tagService";
import { useState } from "react";
import TagItem from "./TagItem";


export interface TagListProps {
    setSelectedTag: (tag: Tag) => void;
    userRole?: string | null;
    tags: Tag[];
    needRefreshTagList?: () => void;
    setIsLoading?: (isLoading: boolean) => void;
    showSuccess?: (title: string, message: string, onConfirm?: () => void) => void;
    showError?: (title: string, message: string, onConfirm?: () => void) => void;
    showWarning?: (title: string, message: string, onConfirm?: () => void) => void;
    showConfirm?: (title: string, message: string, onConfirm: () => void) => void;
    expandedTagIds?: Set<string>;
    isLoadingFile?: boolean;
    setIsLoadingFile?: (isLoading: boolean) => void;
    selectedDecisionFile?: DecisionFile | null;
    selectedDecisionFileTags?: Tag[];
    setSelectedDecisionFileTags?: (tags: Tag[]) => void;
    needRefreshFileTags?: () => void;
}

export default function TagList({
    setSelectedTag,
    tags,
    needRefreshTagList,
    userRole,
    setIsLoading,
    showError,
    showWarning,
    selectedDecisionFile,
    selectedDecisionFileTags,
    needRefreshFileTags
}: TagListProps) {
    const [expandedTags, setExpandedTags] = useState<Set<string>>(new Set());
    const [showAddInput, setShowAddInput] = useState(false);
    const [newTagName, setNewTagName] = useState('');

    const toggleTag = (index: string) => {
        const newExpandedTags = new Set(expandedTags);
        if (newExpandedTags.has(index)) {
            newExpandedTags.delete(index);
        } else {
            newExpandedTags.add(index);
        }
        setExpandedTags(newExpandedTags);
    };

    const handleTagClick = (tag: Tag) => {
        setSelectedTag(tag);
    };

    const handleAddNewTag = async () => {
        if (showAddInput) {
            if (newTagName.trim()) {
                setIsLoading?.(true);
                try {
                    await postTag({ name: newTagName });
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

    const handleCancelAdd = () => {
        setNewTagName('');
        setShowAddInput(false);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleAddNewTag();
        } else if (e.key === 'Escape') {
            handleCancelAdd();
        }
    };

    return (
        <div>
            {
                tags.length > 0 ? (
                    <ul>
                        <li>
                            <div style={{ display: 'flex', alignItems: 'center', marginTop: '10px', gap: '8px' }}>
                                {userRole === "Admin" &&
                                    <div>
                                        {showAddInput ? (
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
                                        ) : (
                                            <div>
                                                <button
                                                    onClick={handleAddNewTag}
                                                    style={{
                                                        background: 'none',
                                                        border: '1px solid #ddd',
                                                        cursor: 'pointer',
                                                        marginLeft: '4px',
                                                        padding: '2px 6px',
                                                        borderRadius: '4px',
                                                        fontSize: '14px',
                                                        color: '#666',
                                                        transition: 'all 0.2s ease',
                                                        minWidth: '24px',
                                                        height: '24px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        marginBottom: '10px',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        const target = e.target as HTMLButtonElement;
                                                        target.style.backgroundColor = '#f0f8f0';
                                                        target.style.borderColor = '#28a745';
                                                        target.style.color = '#28a745';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        const target = e.target as HTMLButtonElement;
                                                        target.style.backgroundColor = 'transparent';
                                                        target.style.borderColor = '#ddd';
                                                        target.style.color = '#666';
                                                    }}
                                                    title="Yeni etiket ekle"
                                                >
                                                    <span>+</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>}
                            </div>
                        </li>
                        {tags.map((tag, index) => (
                            <TagItem
                                key={index}
                                tag={tag}
                                tagIndex={index.toString()}
                                expandedTags={expandedTags}
                                toggleTag={toggleTag}
                                onTagClick={handleTagClick}
                                needRefreshTagList={needRefreshTagList}
                                needRefreshFileTags={needRefreshFileTags}
                                userRole={userRole}
                                showError={showError}
                                showWarning={showWarning}
                                selectedDecisionFile={selectedDecisionFile}
                                selectedDecisionFileTags={selectedDecisionFileTags}
                                setIsLoading={setIsLoading}
                            />
                        ))}
                    </ul>
                ) : (
                    <p>Etiketler yükleniyor...</p>
                )
            }
        </div >
    );
}
