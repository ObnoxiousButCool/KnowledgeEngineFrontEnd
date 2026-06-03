import { useState, useEffect, useRef } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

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
    const [allStates, setAllStates] = useState([])
    const [open, setOpen] = useState(isNewSession)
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
        onApply(selected)
        if (!isNewSession) setOpen(false)
        setSearch('')
    }

    const getDisplayName = (stateKey) => {
        const found = allStates.find((s) => s.state_key === stateKey)
        return found ? found.display_name : formatStateName(stateKey)
    }

    // For new session: full-width prominent selector
    if (isNewSession) {
        return (
            <div className={`w-full ${className} text-left`}>
                <div className="relative mb-6">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                    <input
                        type="text"
                        placeholder="Search states..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface-container rounded border-none focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none placeholder:text-outline-variant"
                        autoFocus
                    />
                </div>
                {loading ? (
                    <div className="text-on-surface-variant text-sm py-4 text-center animate-pulse">Loading contexts...</div>
                ) : (
                    <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto mb-8 p-1 custom-scrollbar justify-center">
                        {filteredStates.map((state) => {
                            const isSelected = selected.includes(state.state_key)
                            return (
                                <span
                                    key={state.state_key}
                                    onClick={() => toggle(state.state_key)}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 cursor-pointer transition-all border shadow-sm ${
                                        isSelected
                                            ? 'bg-primary-container text-on-primary-fixed border-transparent'
                                            : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/30 hover:border-primary/50'
                                    }`}
                                >
                                    {state.display_name}
                                    {isSelected && <span className="material-symbols-outlined text-[14px]">check</span>}
                                </span>
                            )
                        })}
                    </div>
                )}
                <button
                    onClick={handleApply}
                    disabled={selected.length === 0}
                    className="w-full py-3 bg-primary-gradient text-white rounded-lg font-semibold shadow-sm transform transition-transform active:scale-95 duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                    {selected.length === 0 ? 'Select at least one state' : 'Initialize Workspace'}
                    {selected.length > 0 && <span className="material-symbols-outlined text-sm">arrow_forward</span>}
                </button>
            </div>
        )
    }

    // For mid-chat: compact pill + dropdown
    return (
        <div className={`relative ${className} flex items-center space-x-2 w-full sm:w-auto overflow-visible`} ref={dropdownRef}>
            <div className="flex gap-2 flex-wrap sm:flex-nowrap items-center">
                {activeContexts.length > 0 ? (
                    activeContexts.map((stateKey, idx) => (
                        <span
                            key={stateKey}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${idx === 0 ? 'bg-primary-container text-on-primary-fixed' : 'bg-surface-container-high text-on-surface-variant'}`}
                        >
                            {getDisplayName(stateKey).toUpperCase()}
                        </span>
                    ))
                ) : (
                    <span className="text-on-surface-variant text-[10px] font-bold bg-surface-container-high px-2 py-0.5 rounded-full">NO CONTEXT</span>
                )}
            </div>

            <div className="h-4 w-px bg-outline-variant/30 hidden sm:block mx-1"></div>

            <button
                onClick={() => setOpen((o) => !o)}
                className="text-[10px] font-bold text-primary hover:underline uppercase tracking-tight shrink-0 ml-auto sm:ml-0"
            >
                Edit Scope
            </button>

            {open && (
                <div className="absolute top-full right-0 sm:left-0 mt-2 w-80 bg-surface-container-lowest border border-outline-variant/20 rounded-xl shadow-lg z-50 p-4 animate-fade-in">
                    <p className="text-xs text-on-surface-variant mb-3 font-bold uppercase tracking-wide">
                        Modify Scope
                    </p>
                    <div className="relative mb-3">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">search</span>
                        <input
                            type="text"
                            placeholder="Search states..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-surface-container border-none rounded text-sm text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                            autoFocus
                        />
                    </div>
                    {loading ? (
                        <div className="text-on-surface-variant text-xs py-4 text-center">Loading...</div>
                    ) : (
                        <div className="flex flex-col gap-1 max-h-52 overflow-y-auto mb-4 custom-scrollbar pr-1">
                            {filteredStates.map((state) => {
                                const isSelected = selected.includes(state.state_key)
                                return (
                                    <label
                                        key={state.state_key}
                                        className={`
                                            flex items-center gap-3 px-3 py-2 rounded cursor-pointer text-sm transition-colors
                                            ${isSelected
                                                ? 'bg-primary-container/50 text-on-primary-fixed font-medium'
                                                : 'text-on-surface hover:bg-surface-container-low'
                                            }
                                        `}
                                    >
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary' : 'border-outline-variant/50'}`}>
                                            {isSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggle(state.state_key)}
                                            className="hidden"
                                        />
                                        {state.display_name}
                                    </label>
                                )
                            })}
                            {filteredStates.length === 0 && (
                                <div className="text-on-surface-variant text-xs text-center py-4">No states found</div>
                            )}
                        </div>
                    )}
                    <button
                        onClick={handleApply}
                        disabled={selected.length === 0}
                        className="w-full py-2 bg-primary-gradient text-white text-sm font-bold rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        Apply New Scope
                    </button>
                </div>
            )}
        </div>
    )
}
