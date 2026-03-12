import { useState, useRef, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function AdminIngestion({ onToast }) {
    const { auth } = useAuth()
    // stateKey: the selected state_key string (sent to API)
    const [stateKey, setStateKey] = useState('')
    const [contexts, setContexts] = useState([])   // [{state_key, display_name, ...}]
    const [loadingContexts, setLoadingContexts] = useState(false)
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState(null)
    const fileInputRef = useRef(null)

    // Load available contexts for the dropdown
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

    const handleIngest = async () => {
        if (!stateKey || !file) return
        setUploading(true)
        setResult(null)
        try {
            const res = await api.adminIngest(auth.token, stateKey, file)
            setResult({ ok: true, message: res.message || 'Ingestion started successfully.' })
            onToast?.('Ingestion started', 'success')
            setFile(null)
            setStateKey('')
        } catch (err) {
            setResult({ ok: false, message: err.message || 'Ingestion failed.' })
            onToast?.(err.message || 'Ingestion failed', 'error')
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="bg-surface border border-border rounded-none p-5 h-fit">
            <h2 className="text-primary text-sm font-semibold mb-1">Ingest Legal Document</h2>
            <p className="text-muted text-[11px] mb-4">
                Upload a PDF, DOCX, or TXT file to add it to a state-specific knowledge context.
            </p>

            {/* State dropdown */}
            <div className="mb-3">
                <label className="block text-[10px] text-muted uppercase tracking-wide font-mono mb-1">
                    State / Context
                </label>
                {loadingContexts ? (
                    <div className="w-full bg-bg border border-border rounded-none px-3 py-2.5 text-sm text-muted">
                        Loading contexts…
                    </div>
                ) : (
                    <select
                        value={stateKey}
                        onChange={(e) => setStateKey(e.target.value)}
                        id="admin-state-select"
                        className="w-full bg-bg border border-border rounded-none px-3 py-2.5 text-sm text-primary focus:outline-none focus:border-accent transition-colors appearance-none cursor-pointer"
                    >
                        <option value="" disabled>Select a state…</option>
                        {contexts.map((ctx) => (
                            <option key={ctx.state_key} value={ctx.state_key}>
                                {ctx.display_name}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* File picker */}
            <div className="mb-4">
                <label className="block text-[10px] text-muted uppercase tracking-wide font-mono mb-1">
                    Document
                </label>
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
                    className="cursor-pointer w-full border border-dashed border-border rounded-none px-3 py-4 flex flex-col items-center justify-center gap-1.5 hover:border-accent/50 hover:bg-black/[0.02] transition-colors group"
                >
                    <svg className="w-5 h-5 text-muted group-hover:text-accent transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    {file ? (
                        <span className="text-xs text-primary font-mono truncate max-w-full px-2">{file.name}</span>
                    ) : (
                        <span className="text-[11px] text-muted text-center leading-tight">Click to select a file<br />(.pdf, .docx, .txt)</span>
                    )}
                </div>
            </div>

            {/* Submit */}
            <button
                onClick={handleIngest}
                disabled={!stateKey || !file || uploading}
                id="admin-ingest-button"
                className="w-full py-2 rounded-none text-sm font-medium bg-accent text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors flex items-center justify-center gap-2 shadow-sm active:translate-y-[1px]"
            >
                {uploading ? (
                    <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Ingesting…
                    </>
                ) : (
                    'Ingest Document'
                )}
            </button>

            {/* Result */}
            {result && (
                <div className={`mt-4 px-4 py-3 rounded-none border text-sm ${result.ok
                    ? 'bg-success/5 border-success/30 text-success'
                    : 'bg-danger/10 border-danger/30 text-danger'
                    }`}>
                    {result.message}
                </div>
            )}
        </div>
    )
}
