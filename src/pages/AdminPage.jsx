import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast, ToastContainer } from '../hooks/useToast.jsx'
import { api } from '../api'
import AdminIngestion from '../components/AdminIngestion'

export default function AdminPage() {
    const { auth, logout } = useAuth()
    const { toasts, toastError, toastSuccess, toastInfo, dismiss } = useToast()

    const [contexts, setContexts] = useState([])
    const [ingestionStatus, setIngestionStatus] = useState([])
    const [loadingContexts, setLoadingContexts] = useState(false)
    const [deletingKey, setDeletingKey] = useState(null)  // "state::filename"
    const [activeTab, setActiveTab] = useState('ingest')  // 'ingest' | 'manage'

    useEffect(() => {
        if (activeTab === 'manage') fetchContexts()
    }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

    const fetchContexts = async () => {
        setLoadingContexts(true)
        try {
            const data = await api.adminGetContexts(auth.token)
            // Backend may return { contexts: [...] } or just an array
            const list = Array.isArray(data) ? data : (data.contexts || [])
            setContexts(list)
        } catch (err) {
            toastError(err.message || 'Failed to load contexts')
        } finally {
            setLoadingContexts(false)
        }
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

    const handleDelete = async (stateName, filename) => {
        const key = `${stateName}::${filename}`
        setDeletingKey(key)
        try {
            await api.adminDeleteDoc(auth.token, stateName, filename)
            toastSuccess(`"${filename}" deleted`)
            fetchContexts()
        } catch (err) {
            toastError(err.message || 'Delete failed')
        } finally {
            setDeletingKey(null)
        }
    }

    const handleLogout = () => logout()

    return (
        <div className="min-h-screen bg-bg flex flex-col">
            {/* Top nav */}
            <header className="flex-shrink-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center">
                        <span className="text-accent text-[10px] font-bold font-mono">KE</span>
                    </div>
                    <div>
                        <h1 className="text-primary text-sm font-semibold font-sora">Knowledge Engine</h1>
                        <p className="text-muted text-[10px] font-mono">Admin Dashboard</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-muted text-xs font-mono hidden sm:block">{auth.email}</span>
                    <button
                        onClick={handleLogout}
                        id="admin-logout-button"
                        className="flex items-center gap-1.5 text-muted hover:text-red-400 text-sm transition-colors px-3 py-1.5 rounded-lg hover:bg-red-400/5"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                    </button>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
                {/* Tabs */}
                <div className="flex gap-1 bg-surface border border-border rounded-xl p-1 mb-8 w-fit">
                    {['ingest', 'manage'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            id={`admin-tab-${tab}`}
                            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${activeTab === tab
                                ? 'bg-accent text-white'
                                : 'text-muted hover:text-primary'
                                }`}
                        >
                            {tab === 'ingest' ? 'Ingest Documents' : 'Manage Contexts'}
                        </button>
                    ))}
                </div>

                {activeTab === 'ingest' ? (
                    <div className="animate-fade-in">
                        <AdminIngestion
                            onToast={(msg, type) =>
                                type === 'success' ? toastSuccess(msg) : toastError(msg)
                            }
                        />

                        {/* Ingestion status peek */}
                        <div className="mt-6">
                            <button
                                onClick={fetchIngestionStatus}
                                className="text-xs text-accent underline underline-offset-2 hover:text-accent/80 transition-colors"
                            >
                                Refresh ingestion status
                            </button>
                            {ingestionStatus.length > 0 && (
                                <div className="mt-3 flex flex-col gap-2">
                                    {ingestionStatus.map((job, i) => (
                                        <div key={i} className="flex items-center justify-between bg-surface border border-border rounded-lg px-4 py-2.5 text-sm">
                                            <span className="text-primary font-mono text-xs truncate">{job.filename || job.id}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full border font-mono ${job.status === 'completed'
                                                ? 'border-success/30 text-success bg-success/5'
                                                : job.status === 'failed'
                                                    ? 'border-red-500/30 text-red-400 bg-red-500/5'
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
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-primary text-base font-semibold">Context Documents</h2>
                            <button
                                onClick={fetchContexts}
                                className="text-xs text-accent underline underline-offset-2 hover:text-accent/80 transition-colors"
                            >
                                Refresh
                            </button>
                        </div>

                        {loadingContexts ? (
                            <div className="text-muted text-sm text-center py-12">Loading…</div>
                        ) : contexts.length === 0 ? (
                            <div className="text-center py-16">
                                <p className="text-muted text-sm">No contexts found.</p>
                                <p className="text-muted text-xs mt-1">Ingest documents first to create contexts.</p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {contexts.map((ctx) => {
                                    const stateKey = ctx.state_key
                                    const displayName = ctx.display_name
                                    const docCount = ctx.doc_count ?? 0
                                    return (
                                        <div key={stateKey} className="bg-surface border border-border rounded-xl overflow-hidden">
                                            <div className="flex items-center justify-between px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-block w-2 h-2 rounded-full bg-success" />
                                                    <div>
                                                        <h3 className="text-primary text-sm font-semibold">{displayName}</h3>
                                                        <p className="text-muted text-[11px] font-mono">{stateKey}</p>
                                                    </div>
                                                </div>
                                                <span className="text-muted text-xs font-mono bg-bg border border-border px-2.5 py-1 rounded-lg">
                                                    {docCount} doc{docCount !== 1 ? 's' : ''} ingested
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </main>

            <ToastContainer toasts={toasts} dismiss={dismiss} />
        </div>
    )
}
