import { useState, useEffect, useRef } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

// Dot color for active state pill
const DOT = <span className="inline-block w-2 h-2 rounded-none bg-success mr-1.5 flex-shrink-0" />

export const formatStateName = (name) => {
    if (!name) return name;
    if (name.length === 2) return name.toUpperCase();
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

export default function ContextSelector({
    activeContexts = [],
    onApply,
    sessionId,
    isNewSession = false,
    className = '',
}) {
    const { auth } = useAuth()
    // allStates: array of { state_key, display_name }
    const [allStates, setAllStates] = useState([])
    const [open, setOpen] = useState(isNewSession)
    // selected: array of state_key strings
    const [selected, setSelected] = useState(activeContexts || [])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(false)
    const dropdownRef = useRef(null)

    useEffect(() => {
        setSelected(activeContexts)
    }, [activeContexts])

    useEffect(() => {
        if (open && allStates.length === 0) {
            setLoading(true)
            api.getContexts(auth.token)
                .then((data) => {
                    // API returns [{id, state_key, display_name, doc_count}, ...]
                    const states = Array.isArray(data)
                        ? data.map((s) => {
                            const key = typeof s === 'string' ? s : s.state_key;
                            const dName = typeof s === 'string' ? s : (s.display_name || s.state_key);
                            return { state_key: key, display_name: formatStateName(dName) };
                        })
                        : []
                    setAllStates(states)
                })
                .catch(() => setAllStates([]))
                .finally(() => setLoading(false))
        }
    }, [open, auth.token, allStates.length])

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                if (!isNewSession) setOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [isNewSession])

    const filteredStates = allStates.filter((s) =>
        s.display_name.toLowerCase().includes(search.toLowerCase())
    )

    const toggle = (stateKey) => {
        setSelected((prev) =>
            prev.includes(stateKey) ? prev.filter((s) => s !== stateKey) : [...prev, stateKey]
        )
    }

    const handleApply = () => {
        if (selected.length === 0) return
        onApply(selected) // passes array of state_key strings to parent
        if (!isNewSession) setOpen(false)
        setSearch('')
    }

    // Helper: get display name for a state_key
    const getDisplayName = (stateKey) => {
        const found = allStates.find((s) => s.state_key === stateKey)
        return found ? found.display_name : formatStateName(stateKey)
    }

    // For new session: full-width prominent selector
    if (isNewSession) {
        return (
            <div className={`w-full ${className}`}>
                <h2 className="text-text-primary text-sm font-medium mb-2">
                    Select state context(s) to begin
                </h2>
                <input
                    type="text"
                    placeholder="Search states…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input w-full mb-3"
                    autoFocus
                />
                {loading ? (
                    <div className="text-text-secondary text-sm py-4 text-center">Loading contexts…</div>
                ) : (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3 max-h-64 overflow-y-auto mb-4 p-1">
                        {filteredStates.map((state) => (
                            <button
                                key={state.state_key}
                                onClick={() => toggle(state.state_key)}
                                className={`
                  text-left p-3 rounded-md text-sm border transition-colors flex items-center
                  ${selected.includes(state.state_key)
                                        ? 'bg-primary-blue/10 border-primary-blue text-primary-blue font-semibold'
                                        : 'bg-white border-border text-text-primary hover:border-primary-blue/50'
                                    }
                `}
                            >
                                {selected.includes(state.state_key) && (
                                    <span className="inline-block w-1.5 h-1.5 rounded bg-emerald-500 mr-1.5" />
                                )}
                                {state.display_name}
                            </button>
                        ))}
                    </div>
                )}
                <button
                    onClick={handleApply}
                    disabled={selected.length === 0}
                    className="w-full btn-primary font-medium flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                    id="context-selector-apply"
                >
                    {selected.length === 0
                        ? 'Select at least one state'
                        : `Start with ${selected.length} state${selected.length > 1 ? 's' : ''}`}
                </button>
            </div>
        )
    }

    // For mid-chat: compact pill + dropdown
    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <div className="flex items-center gap-2 flex-wrap">
                {activeContexts.length > 0 ? (
                    activeContexts.map((stateKey) => (
                        <span
                            key={stateKey}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-white shadow-sm border border-border text-primary font-medium"
                        >
                            {DOT}{getDisplayName(stateKey)}
                        </span>
                    ))
                ) : (
                    <span className="text-muted text-xs">No context selected</span>
                )}
                <button
                    onClick={() => setOpen((o) => !o)}
                    className="text-xs text-primary-blue hover:text-primary-hover transition-colors underline underline-offset-2"
                    id="context-selector-change"
                    aria-label="Change context"
                >
                    Change
                </button>
            </div>

            {open && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-surface border border-border rounded-none shadow-none z-30 p-4">
                    <p className="text-xs text-muted mb-2 font-medium uppercase tracking-wide">
                        Select States
                    </p>
                    <input
                        type="text"
                        placeholder="Search states…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-bg border border-border rounded-none px-3 py-2 text-sm text-primary placeholder-muted focus:outline-none focus:border-accent mb-3"
                        autoFocus
                    />
                    {loading ? (
                        <div className="text-muted text-xs py-2 text-center">Loading…</div>
                    ) : (
                        <div className="flex flex-col gap-1 max-h-52 overflow-y-auto mb-3">
                            {filteredStates.map((state) => (
                                <label
                                    key={state.state_key}
                                    className={`
                    flex items-center gap-2.5 px-2 py-1.5 rounded-none cursor-pointer text-sm transition-colors
                    ${selected.includes(state.state_key)
                                            ? 'bg-accent/10 text-accent'
                                            : 'text-primary hover:bg-bg'
                                        }
                  `}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected.includes(state.state_key)}
                                        onChange={() => toggle(state.state_key)}
                                        className="accent-accent w-3.5 h-3.5"
                                    />
                                    {state.display_name}
                                </label>
                            ))}
                            {filteredStates.length === 0 && (
                                <div className="text-muted text-xs text-center py-2">No states found</div>
                            )}
                        </div>
                    )}
                    <button
                        onClick={handleApply}
                        disabled={selected.length === 0}
                        className="w-full py-2 rounded-none text-sm font-medium bg-accent text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors"
                        id="context-selector-apply-mid"
                    >
                        Apply ({selected.length} selected)
                    </button>
                </div>
            )}
        </div>
    )
}
