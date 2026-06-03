import { useState, useRef, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function AdminIngestion({ onToast }) {
    const { auth } = useAuth()
    const [stateKey, setStateKey] = useState('')
    const [contexts, setContexts] = useState([])
    const [loadingContexts, setLoadingContexts] = useState(false)
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const fileInputRef = useRef(null)

    useEffect(() => {
        setLoadingContexts(true)
        api.adminGetContexts(auth.token)
            .then((data) => {
                const list = Array.isArray(data) ? data : (data.contexts || [])
                setContexts(list)
            })
            .catch(() => setContexts([]))
            .finally(() => setLoadingContexts(false))
    }, [auth.token])

    const handleFile = (e) => {
        const f = e.target.files?.[0]
        if (f) setFile(f)
        e.target.value = ''
    }

    const handleDrop = (e) => {
        e.preventDefault()
        const f = e.dataTransfer.files?.[0]
        if (f && (f.name.endsWith('.pdf') || f.name.endsWith('.docx') || f.name.endsWith('.txt'))) {
            setFile(f)
        }
    }

    const handleDragOver = (e) => e.preventDefault()

    const handleIngest = async () => {
        if (!stateKey || !file) return
        setUploading(true)
        try {
            const res = await api.adminIngest(auth.token, stateKey, file)
            onToast?.(res.message || 'Ingestion started successfully', 'success')
            setFile(null)
            setStateKey('')
        } catch (err) {
            onToast?.(err.message || 'Ingestion failed', 'error')
        } finally {
            setUploading(false)
        }
    }

    const filteredContexts = contexts.filter(ctx => 
        (ctx.display_name || ctx.state_key).toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Section */}
            <div className="mb-6 flex flex-col gap-2">
                <h1 className="text-4xl font-semibold tracking-tight text-on-surface">Bulk Intelligence Ingestion</h1>
                <p className="text-on-surface-variant max-w-2xl leading-relaxed">
                    Streamline the ingestion of federal or multi-jurisdictional regulations by allowing bulk tagging and processing in a single editorial action.
                </p>
            </div>

            {/* Drag & Drop Zone */}
            <section className="bg-surface-container-lowest rounded-xl p-1 shadow-sm overflow-hidden group">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFile}
                    className="hidden"
                    id="admin-file-input"
                />
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className="cursor-pointer border-2 border-dashed border-outline-variant/30 rounded-lg p-12 flex flex-col items-center justify-center gap-4 hover:bg-surface-container-low/30 transition-all duration-300"
                >
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 transition-colors ${file ? 'bg-green-100 text-green-600' : 'bg-primary-container text-on-primary-fixed'}`}>
                        <span className="material-symbols-outlined text-3xl">
                            {file ? 'task_alt' : 'upload_file'}
                        </span>
                    </div>
                    <div className="text-center">
                        <h3 className="text-lg font-semibold text-on-surface">
                            {file ? file.name : 'Drop regulatory documents here'}
                        </h3>
                        <p className="text-sm text-on-surface-variant mt-1">
                            {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Support for PDF, DOCX, and TXT.'}
                        </p>
                    </div>
                    {!file && (
                        <button className="mt-4 px-6 py-2 bg-surface-container-high text-on-surface font-medium rounded hover:bg-surface-container-highest transition-colors">
                            Browse Local Files
                        </button>
                    )}
                </div>
            </section>

            {/* Target Selection */}
            <section className="bg-surface-container-lowest rounded-xl p-8 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-lg font-semibold text-on-surface">Jurisdictional Tagging</h3>
                        <p className="text-xs text-on-surface-variant uppercase tracking-widest font-bold mt-1">Select Target State</p>
                    </div>
                </div>

                <div className="relative mb-6">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                    <input 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface-container rounded border-none focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none" 
                        placeholder="Search state or territory..." 
                        type="text"
                    />
                </div>

                <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto custom-scrollbar p-1">
                    {loadingContexts ? (
                        <span className="text-sm text-outline-variant font-medium">Loading contexts...</span>
                    ) : filteredContexts.length === 0 ? (
                        <span className="text-sm text-outline-variant font-medium">No contexts found.</span>
                    ) : (
                        filteredContexts.map((ctx) => {
                            const isSelected = stateKey === ctx.state_key
                            return (
                                <span 
                                    key={ctx.state_key}
                                    onClick={() => setStateKey(isSelected ? '' : ctx.state_key)}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 cursor-pointer transition-colors border ${
                                        isSelected 
                                        ? 'bg-primary-container text-on-primary-fixed border-transparent' 
                                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/30 hover:border-primary/50'
                                    }`}
                                >
                                    {ctx.display_name || ctx.state_key}
                                    {isSelected && <span className="material-symbols-outlined text-[14px]">check</span>}
                                </span>
                            )
                        })
                    )}
                </div>
            </section>

            {/* Submit Action */}
            <div className="bg-surface-container-low/50 p-6 rounded-xl border border-outline-variant/10 shadow-sm flex flex-col gap-4">
                <button 
                    onClick={handleIngest}
                    disabled={!stateKey || !file || uploading}
                    className="w-full py-4 bg-primary-gradient text-white font-bold rounded shadow-lg hover:shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                    {uploading ? (
                        <>
                            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Processing...
                        </>
                    ) : (
                        <>
                            Apply & Process Document
                            <span className="material-symbols-outlined">arrow_forward</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}
