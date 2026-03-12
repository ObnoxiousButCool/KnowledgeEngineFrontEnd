export default function SessionSidebar({
    sessions,
    activeSessionId,
    onSelectSession,
    onNewChat,
    onLogout,
}) {
    const formatDate = (ts) => {
        if (!ts) return ''
        try {
            const d = new Date(ts)
            const now = new Date()
            const diff = (now - d) / 1000
            if (diff < 60) return 'Just now'
            if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
            if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
            return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
        } catch {
            return ''
        }
    }

    return (
        <div className="flex flex-col h-full bg-sidebar border-r-0" style={{ width: 260 }}>
            {/* Logo/Brand */}
            <div className="px-5 py-5 border-b border-border/20 flex-shrink-0">
                <div className="flex items-center gap-2.5">
                    <div>
                        <h1 className="text-white text-sm font-semibold leading-tight">
                            Digital Solutions Studio
                        </h1>
                        <p className="text-sidebar-text text-[10px] font-mono">Knowledge Engine</p>
                    </div>
                </div>
            </div>

            {/* New Chat Button */}
            <div className="px-4 py-3 flex-shrink-0">
                <button
                    onClick={onNewChat}
                    id="new-chat-button"
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-none border border-sidebar-text/30 text-sidebar-text hover:bg-white/5 hover:text-white transition-colors text-sm group"
                >
                    <svg
                        className="w-4 h-4 group-hover:text-accent transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    New Chat
                </button>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto px-2 py-1 mt-4">
                {sessions.length === 0 ? (
                    <div className="px-4 py-6 text-center">
                        <p className="text-sidebar-text text-xs">No sessions yet</p>
                        <p className="text-sidebar-text/70 text-[11px] mt-1">Start a new chat above</p>
                    </div>
                ) : (
                    <>
                        <p className="px-3 py-2 text-[10px] text-sidebar-text/70 uppercase tracking-widest font-mono">
                            Recent
                        </p>
                        {sessions.map((session) => (
                            <button
                                key={session.id}
                                onClick={() => onSelectSession(session.id)}
                                className={`
                  w-full text-left px-3 py-2.5 rounded-none mb-0.5 transition-colors group
                  ${activeSessionId === session.id
                                        ? 'bg-header text-white border-l-4 border-accent pl-2'
                                        : 'text-sidebar-text hover:bg-white/5 hover:text-white border-l-4 border-transparent pl-2'
                                    }
                `}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <p
                                        className={`text-sm truncate leading-snug ${activeSessionId === session.id ? 'text-white' : 'text-sidebar-text group-hover:text-white'
                                            }`}
                                    >
                                        {session.title || 'Untitled Session'}
                                    </p>
                                    <span className="text-[10px] opacity-70 font-mono flex-shrink-0 mt-0.5">
                                        {formatDate(session.created_at || session.updated_at)}
                                    </span>
                                </div>
                                {session.active_contexts && session.active_contexts.length > 0 && (
                                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                                        {session.active_contexts.slice(0, 2).map((ctx) => (
                                            <span
                                                key={ctx}
                                                className="text-[10px] bg-black/20 text-sidebar-text rounded-none px-1.5 py-0.5 font-mono"
                                            >
                                                {ctx}
                                            </span>
                                        ))}
                                        {session.active_contexts.length > 2 && (
                                            <span className="text-[10px] opacity-70">
                                                +{session.active_contexts.length - 2}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </button>
                        ))}
                    </>
                )}
            </div>

            {/* Logout */}
            <div className="px-4 py-4 border-t border-border/20 flex-shrink-0">
                <button
                    onClick={onLogout}
                    id="logout-button"
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-none text-sidebar-text hover:text-white hover:bg-white/5 transition-colors text-sm"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                    </svg>
                    Sign Out
                </button>
            </div>
        </div>
    )
}
