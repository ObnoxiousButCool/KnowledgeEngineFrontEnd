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
    const [activeTab, setActiveTab] = useState('dashboard')  // 'dashboard' (manage) | 'uploads' (ingest)
    const [selectedContextIds, setSelectedContextIds] = useState([])

    useEffect(() => {
        if (activeTab === 'dashboard') fetchContexts()
        else if (activeTab === 'uploads') fetchIngestionStatus()
    }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

    const fetchContexts = async () => {
        setLoadingContexts(true)
        try {
            const data = await api.adminGetContexts(auth.token)
            const list = Array.isArray(data) ? data : (data.contexts || [])
            setContexts(list.map(c => ({
                ...c,
                display_name: formatStateName(c.display_name || c.state_key)
            })))
            if (list.length > 0 && selectedContextIds.length === 0) {
                setSelectedContextIds([list[0].id])
            }
        } catch (err) {
            toastError(err.message || 'Failed to load contexts')
        } finally {
            setLoadingContexts(false)
        }
    }

    const toggleContextSelection = (contextId) => {
        setSelectedContextIds(prev => prev.includes(contextId) 
            ? prev.filter(id => id !== contextId) 
            : [...prev, contextId]
        )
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

    return (
        <div className="flex min-h-screen font-inter bg-surface text-on-surface">
            {/* SideNavBar Component */}
            <aside className="hidden md:flex flex-col sticky top-0 h-screen w-72 bg-slate-50 dark:bg-slate-900 border-none z-40 shadow-[1px_0_10px_rgba(0,0,0,0.02)]">
                <div className="p-8">
                    <h1 className="text-xl font-bold tracking-tighter text-slate-900 dark:text-slate-100">Digital Curator</h1>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">Legal Intelligence</p>
                </div>
                
                <nav className="flex-1 px-4 space-y-2">
                    <button 
                        onClick={() => setActiveTab('dashboard')} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'}`}
                    >
                        <span className="material-symbols-outlined">dashboard</span>
                        <span>Dashboard</span>
                    </button>
                    <button 
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        <span className="material-symbols-outlined">account_balance</span>
                        <span>Jurisdictions</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('uploads')} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'uploads' ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'}`}
                    >
                        <span className="material-symbols-outlined">cloud_upload</span>
                        <span>Uploads</span>
                    </button>
                    <button 
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        <span className="material-symbols-outlined">folder_open</span>
                        <span>Archive</span>
                    </button>
                    <button 
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        <span className="material-symbols-outlined">analytics</span>
                        <span>Insights</span>
                    </button>
                </nav>
                
                <div className="px-4 py-8 mt-auto border-t border-slate-100 dark:border-slate-800/50">
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors mb-2">
                        <span className="material-symbols-outlined">settings</span>
                        <span>Settings</span>
                    </button>
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 hover:text-error dark:hover:bg-slate-800/50 transition-colors">
                        <span className="material-symbols-outlined">logout</span>
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            <main className="flex-1 flex flex-col min-w-0">
                {/* TopNavBar Component */}
                <header className="flex justify-between items-center px-8 w-full h-16 sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md shadow-sm dark:shadow-none">
                    <div className="flex items-center gap-8">
                        <span className="text-lg font-black text-indigo-900 dark:text-indigo-100 md:hidden">LEXIS</span>
                        <div className="hidden lg:flex items-center gap-6">
                            <button 
                                onClick={() => setActiveTab('dashboard')} 
                                className={`font-inter text-sm tracking-wide uppercase font-semibold transition-all ${activeTab === 'dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-2' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
                            >
                                Dashboard
                            </button>
                            <button className="text-slate-500 hover:text-slate-800 dark:text-slate-400 font-inter text-sm tracking-wide uppercase font-semibold transition-all">
                                Jurisdictions
                            </button>
                            <button 
                                onClick={() => setActiveTab('uploads')} 
                                className={`font-inter text-sm tracking-wide uppercase font-semibold transition-all ${activeTab === 'uploads' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-2' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
                            >
                                Uploads
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={() => setActiveTab('uploads')} className="primary-gradient text-white px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm hover:brightness-110 transition-all hidden sm:flex">
                            <span className="material-symbols-outlined text-[20px]">upload_file</span>
                            Upload New Document
                        </button>
                        <div className="h-8 w-[1px] bg-slate-200 mx-2 hidden sm:block"></div>
                        <button className="text-slate-500 hover:text-indigo-500 p-2">
                            <span className="material-symbols-outlined">notifications</span>
                        </button>
                        <div className="flex items-center gap-2 pl-2">
                            <div className="h-8 w-8 rounded-full bg-primary-container flex items-center justify-center text-primary font-bold overflow-hidden uppercase">
                                {auth.email ? auth.email[0] : 'A'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Canvas */}
                <div className="p-8 space-y-8 max-w-7xl mx-auto w-full animate-fade-in">
                    
                    {/* Dashboard Stats */}
                    <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-none relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                <span className="material-symbols-outlined text-6xl">description</span>
                            </div>
                            <p className="text-label-md uppercase tracking-wider text-on-surface-variant font-semibold text-[10px]">Total Contexts</p>
                            <h3 className="text-3xl font-bold mt-2 text-on-surface">{contexts.length}</h3>
                            <div className="mt-4 flex items-center gap-2 text-xs text-indigo-600 font-medium">
                                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                                <span>+12% this month</span>
                            </div>
                        </div>
                        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-none">
                            <p className="text-label-md uppercase tracking-wider text-on-surface-variant font-semibold text-[10px]">Active Docs</p>
                            <h3 className="text-3xl font-bold mt-2 text-on-surface">
                                {contexts.reduce((acc, ctx) => acc + (ctx.doc_count || 0), 0)}
                            </h3>
                            <div className="mt-4 flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                                <span className="text-xs text-on-surface-variant">Live in production</span>
                            </div>
                        </div>
                        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-none">
                            <p className="text-label-md uppercase tracking-wider text-on-surface-variant font-semibold text-[10px]">Paused Docs</p>
                            <h3 className="text-3xl font-bold mt-2 text-on-surface">0</h3>
                            <div className="mt-4 flex items-center gap-2 text-xs text-error font-medium">
                                <span className="material-symbols-outlined text-[14px]">pause_circle</span>
                                <span>Requires review</span>
                            </div>
                        </div>
                        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-none">
                            <p className="text-label-md uppercase tracking-wider text-on-surface-variant font-semibold text-[10px]">Recent Jobs</p>
                            <h3 className="text-3xl font-bold mt-2 text-on-surface">{ingestionStatus.length}</h3>
                            <p className="text-xs text-on-surface-variant mt-4">Upload activities mapped</p>
                        </div>
                    </section>
                    
                    {activeTab === 'dashboard' ? (
                        /* Dashboard / Manage View */
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                            <section className="xl:col-span-2 space-y-6">
                                <div className="flex items-center justify-between mt-4">
                                    <h2 className="text-2xl font-bold tracking-tight text-on-surface">Jurisdiction Overview</h2>
                                    <div className="flex items-center gap-3">
                                        <div className="bg-surface-container-low px-3 py-1.5 rounded-lg flex items-center gap-2">
                                            <span className="material-symbols-outlined text-sm text-outline">search</span>
                                            <input className="bg-transparent border-none text-sm focus:ring-0 p-0 w-32 placeholder:text-outline-variant outline-none" placeholder="Filter states..." type="text"/>
                                        </div>
                                        <button className="bg-surface-container-high p-1.5 rounded-lg text-on-surface-variant hover:text-indigo-600 transition-colors">
                                            <span className="material-symbols-outlined">filter_list</span>
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {loadingContexts ? (
                                        <div className="col-span-full py-12 text-center text-outline text-sm font-semibold">Loading contexts...</div>
                                    ) : contexts.length === 0 ? (
                                        <div className="col-span-full py-12 text-center text-outline text-sm font-semibold border-2 border-dashed border-outline-variant/30 rounded-xl">No jurisdictions found. Upload a document to create one.</div>
                                    ) : (
                                        contexts.map(ctx => (
                                            <div 
                                                key={ctx.id} 
                                                onClick={() => toggleContextSelection(ctx.id)}
                                                className={`bg-surface-container-lowest p-5 rounded-xl shadow-sm border-2 cursor-pointer transition-all group ${selectedContextIds.includes(ctx.id) ? 'border-primary bg-primary/5' : 'border-transparent hover:border-primary/20'}`}
                                            >
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h4 className="font-bold text-lg text-on-surface">{ctx.display_name}</h4>
                                                        <p className="text-xs text-on-surface-variant">ID: {ctx.id}</p>
                                                    </div>
                                                    <span className="bg-primary-container text-on-primary-fixed text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                                                </div>
                                                <div className="flex items-end justify-between">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs text-on-surface-variant">Active Docs:</span>
                                                            <span className="text-sm font-semibold">{ctx.doc_count || 0}</span>
                                                        </div>
                                                    </div>
                                                    {selectedContextIds.includes(ctx.id) && (
                                                        <span className="material-symbols-outlined text-primary">check_circle</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                {/* Document List rendering */}
                                {selectedContextIds.length > 0 && (
                                    <div className="mt-8 space-y-6">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-xl font-bold tracking-tight text-on-surface">Documents in Scope</h2>
                                        </div>
                                        {contexts.filter(ctx => selectedContextIds.includes(ctx.id)).map(ctx => (
                                            <div key={ctx.id} className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden p-6 gap-6 flex flex-col">
                                                <h3 className="font-bold text-lg text-on-surface border-b border-surface-container pb-4">
                                                    Jurisdiction: {ctx.display_name}
                                                </h3>
                                                <DocumentList
                                                    contextId={ctx.id}
                                                    contextName={ctx.display_name}
                                                    onToast={(msg, type) => type === 'success' ? toastSuccess(msg) : toastError(msg)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <aside className="space-y-8 xl:col-span-1">
                                <div className="bg-surface-container-highest p-6 rounded-xl shadow-sm border-none">
                                    <h3 className="font-bold text-on-surface mb-4">Librarian Toolbox</h3>
                                    <div className="space-y-3">
                                        <button className="w-full bg-white p-3 rounded-lg text-sm font-semibold flex items-center justify-between hover:shadow-md transition-all group">
                                            <span className="flex items-center gap-3 text-on-surface">
                                                <span className="material-symbols-outlined text-indigo-600 group-hover:rotate-180 transition-transform duration-500">published_with_changes</span>
                                                Sync Global Schema
                                            </span>
                                            <span className="material-symbols-outlined text-outline">chevron_right</span>
                                        </button>
                                        <button className="w-full bg-white p-3 rounded-lg text-sm font-semibold flex items-center justify-between hover:shadow-md transition-all">
                                            <span className="flex items-center gap-3 text-on-surface">
                                                <span className="material-symbols-outlined text-indigo-600">verified_user</span>
                                                Validate Citations
                                            </span>
                                            <span className="material-symbols-outlined text-outline">chevron_right</span>
                                        </button>
                                    </div>
                                </div>
                                <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-sm border-none relative overflow-hidden">
                                    <div className="absolute -bottom-4 -right-4 opacity-10">
                                        <span className="material-symbols-outlined text-9xl">sticky_note_2</span>
                                    </div>
                                    <h3 className="font-bold mb-3">Librarian's Note</h3>
                                    <p className="text-xs text-indigo-100/80 leading-relaxed mb-4">
                                        "Ensure all contexts are synchronized after bulk upload. Cross-reference incoming documents with the active knowledge graph before committing."
                                    </p>
                                </div>
                            </aside>
                        </div>
                    ) : (
                        /* Uploads / Ingest View */
                        <div className="grid grid-cols-12 gap-8">
                            <div className="col-span-12 lg:col-span-7 space-y-8">
                                <AdminIngestion onToast={(msg, type) => type === 'success' ? toastSuccess(msg) : toastError(msg)} />
                            </div>
                            
                            <div className="col-span-12 lg:col-span-5 flex flex-col">
                                <section className="bg-surface-container-lowest rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
                                    <div className="p-6 border-b border-surface-container bg-surface-container-low flex items-center justify-between">
                                        <h3 className="font-semibold text-on-surface">Ingestion Queue</h3>
                                        <button onClick={fetchIngestionStatus} className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[14px]">refresh</span>
                                            Refresh
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[500px] custom-scrollbar">
                                        {ingestionStatus.length === 0 ? (
                                            <p className="text-center text-sm text-outline-variant py-10 font-medium">No recent ingestion jobs.</p>
                                        ) : (
                                            ingestionStatus.map((job, i) => {
                                                const isSuccess = job.status === 'done' || job.status === 'completed'
                                                const isFail = job.status === 'error' || job.status === 'failed'
                                                
                                                return (
                                                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant/10 bg-surface-container-lowest hover:bg-surface transition-colors">
                                                        <div className="flex items-center gap-3 overflow-hidden">
                                                            <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${isSuccess ? 'bg-green-50 text-green-600' : isFail ? 'bg-red-50 text-error' : 'bg-blue-50 text-primary'}`}>
                                                                <span className="material-symbols-outlined text-[18px]">
                                                                    {isSuccess ? 'task_alt' : isFail ? 'error' : 'description'}
                                                                </span>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-semibold text-on-surface truncate">{job.file || job.filename || job.id}</p>
                                                                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider truncate">{job.id}</p>
                                                            </div>
                                                        </div>
                                                        <span className={`text-[10px] font-bold uppercase shrink-0 py-1 px-2 rounded ${isSuccess ? 'text-green-600 bg-green-50' : isFail ? 'text-error bg-red-50' : 'text-primary bg-primary-container'}`}>
                                                            {job.status}
                                                        </span>
                                                    </div>
                                                )
                                            })
                                        )}
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <ToastContainer toasts={toasts} dismiss={dismiss} />
        </div>
    )
}
