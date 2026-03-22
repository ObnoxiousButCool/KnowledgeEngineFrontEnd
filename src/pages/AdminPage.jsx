import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast, ToastContainer } from '../hooks/useToast.jsx'
import { api } from '../api'
import AdminIngestion from '../components/AdminIngestion'
import DocumentList from '../components/DocumentList'
import { formatStateName } from '../components/ContextSelector'

export default function AdminPage() {
    const { auth, logout } = useAuth()
    const { toasts, toastError, toastSuccess, toastInfo, dismiss } = useToast()

    const [contexts, setContexts] = useState([])
    const [ingestionStatus, setIngestionStatus] = useState([])
    const [loadingContexts, setLoadingContexts] = useState(false)
    const [activeTab, setActiveTab] = useState('ingest')  // 'ingest' | 'manage'
    const [selectedContextIds, setSelectedContextIds] = useState([])  // Changed to array for multi-select

    useEffect(() => {
        if (activeTab === 'manage') fetchContexts()
    }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

    const fetchContexts = async () => {
        setLoadingContexts(true)
        try {
            const data = await api.adminGetContexts(auth.token)
            // Backend may return { contexts: [...] } or just an array
            const list = Array.isArray(data) ? data : (data.contexts || [])
            console.log(`[AdminPage] Loaded ${list.length} contexts:`, list.map(c => ({id: c.id, name: c.display_name, docs: c.doc_count})))
            setContexts(list.map(c => ({
                ...c,
                display_name: formatStateName(c.display_name || c.state_key)
            })))
            // Auto-select first context if available and no selection exists
            if (list.length > 0 && selectedContextIds.length === 0) {
                console.log(`[AdminPage] Auto-selecting first context: ID ${list[0].id}`)
                setSelectedContextIds([list[0].id])
            }
        } catch (err) {
            toastError(err.message || 'Failed to load contexts')
        } finally {
            setLoadingContexts(false)
        }
    }

    const toggleContextSelection = (contextId) => {
        setSelectedContextIds(prev => {
            if (prev.includes(contextId)) {
                return prev.filter(id => id !== contextId)
            } else {
                return [...prev, contextId]
            }
        })
    }

    const fetchIngestionStatus = async () => {
        try {
            const data = await api.adminGetIngestionStatus(auth.token)
            const jobs = Array.isArray(data) ? data : (data.jobs || [])
            setIngestionStatus(jobs)
        } catch {
            // Ignore, non-critical
        }
    }

    const handleLogout = () => logout()

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Top nav */}
            <header className="flex-shrink-0 bg-white border-b border-border px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-primary-blue/15 border border-primary-blue/30 flex items-center justify-center">
                        <span className="text-primary-blue text-[10px] font-bold font-sans">KE</span>
                    </div>
                    <div>
                        <h1 className="text-text-primary text-sm font-semibold">Knowledge Engine</h1>
                        <p className="text-text-secondary text-[10px] font-sans">Admin Dashboard</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-text-secondary text-xs font-sans hidden sm:block">{auth.email}</span>
                    <button
                        onClick={handleLogout}
                        id="admin-logout-button"
                        className="flex items-center gap-1.5 text-text-secondary hover:text-danger text-sm transition-colors px-3 py-1.5 rounded hover:bg-red-50"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                    </button>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 w-full mx-auto px-4 py-8">
                <div className="max-w-5xl mx-auto">
                    {/* Tabs */}
                    <div className="flex gap-6 border-b-2 border-border mb-8 w-full">
                        {['ingest', 'manage'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                id={`admin-tab-${tab}`}
                                className={`pb-3 px-2 text-sm font-medium capitalize transition-colors -mb-[2px] border-b-2 ${activeTab === tab
                                    ? 'border-primary-blue text-primary-blue'
                                    : 'border-transparent text-text-secondary hover:text-text-primary'
                                    }`}
                            >
                                {tab === 'ingest' ? 'Ingest Documents' : 'Manage Documents'}
                            </button>
                        ))}
                    </div>

                    {activeTab === 'ingest' ? (
                        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div>
                                <AdminIngestion
                                    onToast={(msg, type) =>
                                        type === 'success' ? toastSuccess(msg) : toastError(msg)
                                    }
                                />
                            </div>

                            {/* Ingestion status peek */}
                            <div className="lg:col-span-2 bg-surface border border-border p-5">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-primary text-sm font-semibold">Recent Ingestions</h2>
                                    <button
                                        onClick={fetchIngestionStatus}
                                        className="text-xs text-accent underline underline-offset-2 hover:text-accent/80 transition-colors"
                                    >
                                        Refresh
                                    </button>
                                </div>
                                {ingestionStatus.length === 0 ? (
                                    <p className="text-muted text-xs">No recent ingestion jobs.</p>
                                ) : (
                                    <div className="flex flex-col gap-1.5 max-h-[400px] overflow-y-auto pr-1">
                                        {ingestionStatus.map((job, i) => (
                                            <div key={i} className="flex items-center justify-between bg-white border border-border px-3 py-2 text-sm w-full rounded">
                                                <span className="text-primary font-mono text-[11px] truncate mr-2 flex-1">{job.file || job.filename || job.id}</span>
                                                <span className={`text-[10px] px-1.5 py-0.5 border font-sans uppercase tracking-wider flex-shrink-0 rounded ${job.status === 'done' || job.status === 'completed'
                                                    ? 'border-success/30 text-success bg-success/5'
                                                    : job.status === 'error' || job.status === 'failed'
                                                        ? 'border-danger/30 text-danger bg-danger/10'
                                                        : 'border-accent/30 text-accent bg-accent/5'
                                                    }`}>
                                                    {job.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="animate-fade-in">
                            {/* Context selector */}
                            <div className="mb-6">
                                <label className="block text-xs text-muted uppercase tracking-wide font-mono mb-2">
                                    Select Context
                                </label>
                                {loadingContexts ? (
                                    <div className="w-full bg-bg border border-border rounded px-4 py-2.5 text-sm text-muted">
                                        Loading contexts…
                                    </div>
                                ) : contexts.length === 0 ? (
                                    <div className="w-full bg-surface border border-border rounded px-4 py-3 text-sm text-text-secondary text-center">
                                        No contexts available. Ingest a document first.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                        {contexts.map((ctx) => (
                                            <button
                                                key={ctx.id}
                                                onClick={() => toggleContextSelection(ctx.id)}
                                                className={`p-3 rounded-lg border-2 transition-all text-left ${selectedContextIds.includes(ctx.id)
                                                    ? 'border-primary-blue bg-primary-blue/5'
                                                    : 'border-border bg-white hover:border-accent hover:shadow-soft'
                                                    }`}
                                            >
                                                <div className="font-medium text-sm text-text-primary flex items-center gap-2">
                                                    {selectedContextIds.includes(ctx.id) && (
                                                        <svg className="w-4 h-4 text-primary-blue flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    )}
                                                    {ctx.display_name}
                                                </div>
                                                <div className="text-xs text-muted mt-1">
                                                    {ctx.doc_count} document{ctx.doc_count !== 1 ? 's' : ''}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Document list */}
                            {selectedContextIds.length === 0 ? (
                                <div className="text-center py-8 bg-surface border border-border rounded-lg">
                                    <svg className="w-12 h-12 mx-auto text-border mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-text-secondary text-sm">Please select a context above to view its documents.</p>
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {contexts
                                        .filter(ctx => selectedContextIds.includes(ctx.id))
                                        .map(ctx => (
                                            <div key={ctx.id} className="bg-white border border-border rounded-lg p-5">
                                                <div className="mb-4 pb-4 border-b border-border">
                                                    <h3 className="text-sm font-semibold text-text-primary">{ctx.display_name}</h3>
                                                </div>
                                                <DocumentList
                                                    contextId={ctx.id}
                                                    contextName={ctx.display_name}
                                                    onToast={(msg, type) =>
                                                        type === 'success' ? toastSuccess(msg) : toastError(msg)
                                                    }
                                                />
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>

            <ToastContainer toasts={toasts} dismiss={dismiss} />
        </div>
    )
}
