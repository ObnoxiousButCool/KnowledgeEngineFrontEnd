import { useState, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ConfirmationDialog from './ConfirmationDialog'

export default function DocumentList({ contextId, contextName = 'Context', onToast }) {
    const { auth } = useAuth()
    const [documents, setDocuments] = useState([])
    const [loading, setLoading] = useState(false)
    const [actioningDocId, setActioningDocId] = useState(null)
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        action: null,  // 'pause', 'resume', 'delete'
        docId: null,
        docName: null,
    })

    useEffect(() => {
        if (contextId) fetchDocuments()
    }, [contextId]) // eslint-disable-line react-hooks/exhaustive-deps

    const fetchDocuments = async () => {
        if (!contextId) return
        setLoading(true)
        try {
            const data = await api.adminGetContextDocuments(auth.token, contextId)
            const docs = Array.isArray(data) ? data : (data.documents || [])
            setDocuments(docs)
        } catch (err) {
            onToast?.(err.message || 'Failed to load documents', 'error')
        } finally {
            setLoading(false)
        }
    }

    const handlePause = async (docId) => {
        setActioningDocId(docId)
        try {
            await api.adminPauseDocument(auth.token, docId)
            onToast?.('Document paused', 'success')
            fetchDocuments()
        } catch (err) {
            onToast?.(err.message || 'Pause failed', 'error')
        } finally {
            setActioningDocId(null)
            closeConfirm()
        }
    }

    const handleResume = async (docId) => {
        setActioningDocId(docId)
        try {
            await api.adminResumeDocument(auth.token, docId)
            onToast?.('Document resumed', 'success')
            fetchDocuments()
        } catch (err) {
            onToast?.(err.message || 'Resume failed', 'error')
        } finally {
            setActioningDocId(null)
            closeConfirm()
        }
    }

    const handleDelete = async (docId) => {
        setActioningDocId(docId)
        try {
            await api.adminDeleteDocument(auth.token, docId)
            onToast?.('Document deleted', 'success')
            fetchDocuments()
        } catch (err) {
            onToast?.(err.message || 'Delete failed', 'error')
        } finally {
            setActioningDocId(null)
            closeConfirm()
        }
    }

    const openConfirm = (action, docId, docName) => {
        setConfirmDialog({
            isOpen: true,
            action,
            docId,
            docName,
        })
    }

    const closeConfirm = () => {
        setConfirmDialog({ isOpen: false, action: null, docId: null, docName: null })
    }

    const getConfirmConfig = () => {
        const { action, docName } = confirmDialog
        switch (action) {
            case 'pause':
                return {
                    title: 'Pause Document?',
                    message: `Pausing "${docName}" will exclude it from search results without deleting it. You can resume it later.`,
                    confirmText: 'Pause',
                    isDangerous: false,
                }
            case 'resume':
                return {
                    title: 'Resume Document?',
                    message: `Resuming "${docName}" will include it in search results again.`,
                    confirmText: 'Resume',
                    isDangerous: false,
                }
            case 'delete':
                return {
                    title: 'Delete Document?',
                    message: `Are you sure you want to permanently delete "${docName}"? This cannot be undone.`,
                    confirmText: 'Delete',
                    isDangerous: true,
                }
            default:
                return {}
        }
    }

    const handleConfirmAction = async () => {
        const { action, docId } = confirmDialog
        if (action === 'pause') await handlePause(docId)
        else if (action === 'resume') await handleResume(docId)
        else if (action === 'delete') await handleDelete(docId)
    }

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-end mb-4 px-1">
                <button
                    onClick={fetchDocuments}
                    disabled={loading}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1 transition-colors disabled:opacity-50"
                >
                    <span className="material-symbols-outlined text-[14px]">refresh</span>
                    Refresh List
                </button>
            </div>

            {/* Loading state */}
            {loading && !documents.length ? (
                <div className="text-on-surface-variant text-sm text-center py-8">
                    <div className="inline-block">
                        <svg className="w-5 h-5 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                    <p className="mt-2 font-medium">Loading documents…</p>
                </div>
            ) : documents.length === 0 ? (
                <div className="text-center py-12 bg-surface-container-low border border-dashed border-outline-variant/30 rounded-xl">
                    <span className="material-symbols-outlined text-4xl text-outline-variant mb-2">folder_open</span>
                    <p className="text-on-surface-variant text-sm font-medium">No documents ingested for {contextName}</p>
                </div>
            ) : (
                <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar max-h-[400px]">
                    {documents.map((doc) => (
                        <div
                            key={doc.id}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all ${doc.is_paused
                                ? 'bg-surface-container-low border-surface-container opacity-70 hover:opacity-100'
                                : 'bg-surface-container-lowest border-outline-variant/20 hover:border-primary/30 hover:shadow-sm'
                                }`}
                        >
                            {/* Document info */}
                            <div className="flex items-center gap-4 min-w-0 mb-3 sm:mb-0">
                                <div className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${doc.is_paused ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-primary'}`}>
                                    <span className="material-symbols-outlined text-[20px]">
                                        {doc.is_paused ? 'block' : 'description'}
                                    </span>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-on-surface truncate pr-4" title={doc.filename}>
                                        {doc.filename}
                                    </p>
                                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                                        <span>{doc.chunk_count} chunks</span>
                                        <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                                        <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                                    </p>
                                </div>
                            </div>

                            {/* Status badge & Actions */}
                            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 mt-2 sm:mt-0">
                                {doc.is_paused ? (
                                    <span className="text-[10px] font-bold uppercase px-2 py-1 rounded bg-orange-100 text-orange-700 max-w-fit">
                                        Paused
                                    </span>
                                ) : (
                                    <span className="text-[10px] font-bold uppercase px-2 py-1 rounded bg-green-100 text-green-700 max-w-fit flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Active
                                    </span>
                                )}

                                {/* Action buttons */}
                                <div className="flex items-center gap-1 bg-surface-container-low rounded-lg p-1 border border-outline-variant/10">
                                    {doc.is_paused ? (
                                        <button
                                            onClick={() => openConfirm('resume', doc.id, doc.filename)}
                                            disabled={actioningDocId === doc.id}
                                            title="Resume document"
                                            className="p-1.5 text-green-600 hover:bg-green-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => openConfirm('pause', doc.id, doc.filename)}
                                            disabled={actioningDocId === doc.id}
                                            title="Pause document (exclude from search)"
                                            className="p-1.5 text-orange-500 hover:bg-orange-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">pause</span>
                                        </button>
                                    )}

                                    <div className="w-[1px] h-4 bg-outline-variant/30 mx-1"></div>

                                    <button
                                        onClick={() => openConfirm('delete', doc.id, doc.filename)}
                                        disabled={actioningDocId === doc.id}
                                        title="Delete document permanently"
                                        className="p-1.5 text-error hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">delete</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Confirmation Dialog */}
            <ConfirmationDialog
                isOpen={confirmDialog.isOpen}
                title={getConfirmConfig().title}
                message={getConfirmConfig().message}
                confirmText={getConfirmConfig().confirmText}
                isDangerous={getConfirmConfig().isDangerous}
                isLoading={actioningDocId !== null}
                onConfirm={handleConfirmAction}
                onCancel={closeConfirm}
            />
        </div>
    )
}
