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
            console.log(`[DocumentList] Fetching documents for context ID: ${contextId}`)
            const data = await api.adminGetContextDocuments(auth.token, contextId)
            console.log(`[DocumentList] Response:`, data)
            const docs = Array.isArray(data) ? data : (data.documents || [])
            console.log(`[DocumentList] Parsed documents:`, docs)
            setDocuments(docs)
        } catch (err) {
            console.error(`[DocumentList] Fetch error:`, err)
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
            setConfirmDialog({ isOpen: false, action: null, docId: null, docName: null })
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
            setConfirmDialog({ isOpen: false, action: null, docId: null, docName: null })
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
            setConfirmDialog({ isOpen: false, action: null, docId: null, docName: null })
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
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-primary text-base font-semibold">Documents</h2>
                <button
                    onClick={fetchDocuments}
                    disabled={loading}
                    className="text-xs text-accent underline underline-offset-2 hover:text-primary-blue/80 transition-colors disabled:opacity-50"
                >
                    Refresh
                </button>
            </div>

            {/* Loading state */}
            {loading && !documents.length ? (
                <div className="text-text-secondary text-sm text-center py-8">
                    <div className="inline-block">
                        <svg className="w-5 h-5 animate-spin text-accent" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                    <p className="mt-2">Loading documents…</p>
                </div>
            ) : documents.length === 0 ? (
                <div className="text-center py-12 bg-surface border border-border rounded-lg">
                    <svg className="w-12 h-12 mx-auto text-border mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-text-secondary text-sm">No documents ingested yet for {contextName}</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {documents.map((doc) => (
                        <div
                            key={doc.id}
                            className={`flex items-center justify-between p-4 border rounded-lg transition-all ${doc.is_paused
                                ? 'bg-gray-50/50 border-border opacity-60 hover:opacity-80'
                                : 'bg-white border-border hover:border-accent hover:shadow-soft'
                                }`}
                        >
                            {/* Document info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-sm font-medium text-text-primary truncate">
                                        {doc.filename}
                                    </span>
                                </div>
                                <div className="mt-1 flex items-center gap-2 text-xs text-text-secondary">
                                    <span>{doc.chunk_count} chunks</span>
                                    <span>•</span>
                                    <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>

                            {/* Status badge */}
                            <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                                <div className="flex items-center gap-1">
                                    {doc.is_paused ? (
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-warning/10 text-warning border border-warning/30 rounded">
                                            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                                            Paused
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-success/10 text-success border border-success/30 rounded">
                                            <span className="w-1.5 h-1.5 rounded-full bg-success" />
                                            Active
                                        </span>
                                    )}
                                </div>

                                {/* Action buttons */}
                                <div className="flex items-center gap-1.5">
                                    {doc.is_paused ? (
                                        <button
                                            onClick={() => openConfirm('resume', doc.id, doc.filename)}
                                            disabled={actioningDocId === doc.id}
                                            title="Resume document"
                                            className="p-1.5 text-success hover:bg-success/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                            </svg>
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => openConfirm('pause', doc.id, doc.filename)}
                                            disabled={actioningDocId === doc.id}
                                            title="Pause document (exclude from search)"
                                            className="p-1.5 text-warning hover:bg-warning/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                            </svg>
                                        </button>
                                    )}

                                    <button
                                        onClick={() => openConfirm('delete', doc.id, doc.filename)}
                                        disabled={actioningDocId === doc.id}
                                        title="Delete document permanently"
                                        className="p-1.5 text-danger hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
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
