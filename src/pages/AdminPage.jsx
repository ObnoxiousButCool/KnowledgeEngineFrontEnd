import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast, ToastContainer } from '../hooks/useToast.jsx'
import { api } from '../api'
import AdminIngestion from '../components/AdminIngestion'
import { formatStateName } from '../components/ContextSelector'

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
            setContexts(list.map(c => ({
                ...c,
                display_name: formatStateName(c.display_name || c.state_key)
            })))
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
                        className="flex items-center gap-1.5 text-text-secondary hover:text-red-500 text-sm transition-colors px-3 py-1.5 rounded hover:bg-red-50"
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
                            {tab === 'ingest' ? 'Ingest Documents' : 'Manage Contexts'}
                        </button>
                    ))}
                </div>

                {activeTab === 'ingest' ? (
                    <div className="animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="max-w-full">
                            <AdminIngestion
                                onToast={(msg, type) =>
                                    type === 'success' ? toastSuccess(msg) : toastError(msg)
                                }
                            />
                        </div>

                        {/* Ingestion status peek */}
                        <div className="bg-surface border border-border p-5 h-fit">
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
                                <div className="flex flex-col gap-1.5 max-h-[300px] overflow-y-auto pr-1">
                                    {ingestionStatus.map((job, i) => (
                                        <div key={i} className="flex items-center justify-between bg-white border border-border px-3 py-2 text-sm w-full">
                                            <span className="text-primary font-mono text-[11px] truncate mr-2 flex-1">{job.filename || job.id}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 border font-sans uppercase tracking-wider flex-shrink-0 ${job.status === 'completed'
                                                ? 'border-success/30 text-success bg-success/5'
                                                : job.status === 'failed'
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
                            <div className="text-text-secondary text-sm text-center py-12">Loading…</div>
                        ) : contexts.length === 0 ? (
                            <div className="text-center py-16">
                                <p className="text-text-secondary text-sm">No contexts found.</p>
                                <p className="text-text-secondary text-xs mt-1">Ingest documents first to create contexts.</p>
                            </div>
                        ) : (
                            <div className="border border-border rounded overflow-hidden shadow-sm">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-bg text-muted border-b border-border text-xs font-semibold uppercase tracking-wider">
                                        <tr>
                                            <th className="px-4 py-3">State</th>
                                            <th className="px-4 py-3 font-mono">Key</th>
                                            <th className="px-4 py-3 text-right">Docs</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border bg-white">
                                        {contexts.map((ctx) => {
                                            const stateKey = ctx.state_key
                                            const displayName = ctx.display_name
                                            const docCount = ctx.doc_count ?? 0
                                            return (
                                                <tr key={stateKey} className="hover:bg-bg/50 transition-colors group">
                                                    <td className="px-4 py-2.5 flex items-center gap-2">
                                                        <span className="inline-block w-2 h-2 rounded bg-emerald-500 flex-shrink-0" />
                                                        <span className="font-medium text-primary text-[13px]">{displayName}</span>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-muted font-mono text-[11px]">{stateKey}</td>
                                                    <td className="px-4 py-2.5 text-muted text-right text-[13px] font-medium">
                                                        {docCount}
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </main>

            <ToastContainer toasts={toasts} dismiss={dismiss} />
        </div>
    )
}
