export default function SessionSidebar({
    sessions,
    activeSessionId,
    onSelectSession,
    onNewChat,
    onLogout,
    width = 260,
    isCollapsed = false,
    onToggleCollapse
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
        <div className="flex flex-col h-full bg-sidebar-blue border-r-0 relative transition-all duration-300" style={{ width: isCollapsed ? 64 : width }}>
            {/* Logo/Brand */}
            <div className={`px-4 py-4 border-b border-white/10 flex-shrink-0 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
                {!isCollapsed ? (
                    <div className="flex items-center gap-2 overflow-hidden">
                        <div className="min-w-0">
                            <h1 className="text-white text-sm font-semibold leading-tight truncate">
                                Digital Solutions Studio
                            </h1>
                            <p className="text-white/60 text-[10px] font-sans truncate">Knowledge Engine</p>
                        </div>
                    </div>
                ) : (
                    <div className="w-8 h-8 rounded bg-primary-blue/15 border border-primary-blue/30 flex items-center justify-center">
                        <span className="text-primary-blue text-[10px] font-bold font-sans">DS</span>
                    </div>
                )}
                {!isCollapsed && (
                    <button onClick={onToggleCollapse} className="text-white/50 hover:text-white focus:outline-none p-1 shrink-0" title="Collapse Sidebar">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
                    </button>
                )}
            </div>

            {isCollapsed && (
                <button onClick={onToggleCollapse} className="text-white/50 hover:text-white p-2 mx-auto mt-2" title="Expand Sidebar">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
                </button>
            )}

            {/* New Chat Button */}
            <div className={`px-3 py-3 flex-shrink-0 ${isCollapsed ? 'flex justify-center' : ''}`}>
                <button
                    onClick={onNewChat}
                    id="new-chat-button"
                    title={isCollapsed ? "New Chat" : ""}
                    className={`flex items-center justify-center gap-2 rounded border border-white/20 text-white/80 hover:bg-white/10 hover:text-white transition-colors text-sm group ${isCollapsed ? 'w-10 h-10 p-0' : 'w-full px-3 py-2'}`}
                >
                    <svg
                        className="w-4 h-4 transition-colors shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    {!isCollapsed && <span className="truncate">New Chat</span>}
                </button>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto px-2 py-1 mt-2">
                {sessions.length === 0 ? (
                    <div className="px-2 py-6 text-center">
                        {!isCollapsed && (
                            <>
                                <p className="text-white/70 text-xs">No sessions yet</p>
                                <p className="text-white/50 text-[11px] mt-1">Start a new chat above</p>
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        {!isCollapsed && (
                            <p className="px-3 py-1 mb-1 text-[10px] text-white/40 uppercase tracking-widest font-sans font-semibold">
                                Channels
                            </p>
                        )}
                        {sessions.map((session) => (
                            <button
                                key={session.id}
                                onClick={() => onSelectSession(session.id)}
                                title={isCollapsed ? (session.title || 'Untitled Session') : ""}
                                className={`w-full text-left rounded mb-0.5 transition-colors flex items-center ${isCollapsed ? 'justify-center py-2' : 'px-3 py-1.5'} ${activeSessionId === session.id
                                        ? 'bg-white/10 text-white'
                                        : 'text-white/60 hover:bg-white/5 hover:text-white/90 group'
                                    }`}
                            >
                                {isCollapsed ? (
                                    <span className="text-sm">#</span>
                                ) : (
                                    <div className="flex flex-col w-full min-w-0">
                                        <div className="flex items-center justify-between gap-2 overflow-hidden">
                                            <span className="text-sm font-medium truncate flex-1">
                                                <span className="text-white/30 mr-1.5 font-normal">#</span>
                                                {session.title || 'Untitled Session'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </button>
                        ))}
                    </>
                )}
            </div>

            {/* Logout */}
            <div className={`px-3 py-3 border-t border-white/10 flex-shrink-0 ${isCollapsed ? 'flex justify-center' : ''}`}>
                <button
                    onClick={onLogout}
                    id="logout-button"
                    title={isCollapsed ? "Sign Out" : ""}
                    className={`flex items-center gap-2 rounded text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm ${isCollapsed ? 'justify-center w-10 h-10 p-0' : 'w-full px-3 py-2'}`}
                >
                    <svg
                        className="w-4 h-4 shrink-0"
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
                    {!isCollapsed && <span>Sign Out</span>}
                </button>
            </div>
        </div>
    )
}
