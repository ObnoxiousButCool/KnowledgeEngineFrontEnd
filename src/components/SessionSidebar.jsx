export default function SessionSidebar({
    sessions,
    activeSessionId,
    onSelectSession,
    onNewChat,
    onLogout,
    width = 288,
    isCollapsed = false,
    onToggleCollapse
}) {
    return (
        <aside className="flex flex-col h-full bg-slate-50 border-r-0 relative transition-all duration-300 z-40 hidden md:flex" style={{ width: isCollapsed ? 80 : width }}>
            {/* Header section */}
            <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center px-4' : 'space-x-3'} flex-shrink-0`}>
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white shrink-0 shadow-sm">
                    <span className="material-symbols-outlined text-[20px]" data-icon="account_balance">account_balance</span>
                </div>
                {!isCollapsed && (
                    <div className="overflow-hidden">
                        <h1 className="text-xl font-bold tracking-tighter text-slate-900 truncate">Digital Curator</h1>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-widest truncate">Legal Intelligence</p>
                    </div>
                )}
            </div>

            {/* CTA */}
            <div className={`px-6 mb-8 flex-shrink-0 ${isCollapsed ? 'px-4' : ''}`}>
                <button 
                    onClick={onNewChat}
                    title={isCollapsed ? "New Chat" : ""}
                    className={`w-full flex items-center justify-center space-x-2 ${isCollapsed ? 'p-3' : 'py-3 px-4'} primary-gradient text-white rounded-lg font-semibold shadow-sm transform transition-transform active:scale-95 duration-150`}
                >
                    <span className="material-symbols-outlined text-sm" data-icon="add_comment">add_comment</span>
                    {!isCollapsed && <span className="truncate">New Chat</span>}
                </button>
            </div>

            {/* Navigation Threads */}
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
                {!isCollapsed && (
                    <p className="px-2 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recent Threads</p>
                )}
                
                {sessions.length === 0 ? (
                    <div className="px-2 py-6 text-center">
                        {!isCollapsed && (
                            <>
                                <p className="text-slate-500 text-xs font-semibold">No sessions yet</p>
                                <p className="text-slate-400 text-[10px] mt-1 uppercase tracking-wider">Start a new chat</p>
                            </>
                        )}
                    </div>
                ) : (
                    sessions.map((session) => {
                        const isActive = activeSessionId === session.id;
                        return (
                            <button
                                key={session.id}
                                onClick={() => onSelectSession(session.id)}
                                title={session.title || 'Untitled Session'}
                                className={`w-full flex items-center ${isCollapsed ? 'justify-center p-3' : 'space-x-3 px-3 py-3'} rounded-lg font-semibold shadow-sm transition-colors mb-1 ${
                                    isActive
                                        ? 'bg-white text-primary'
                                        : 'text-slate-600 hover:bg-slate-200/50 shadow-none'
                                }`}
                            >
                                <span className={`material-symbols-outlined ${isActive ? 'text-primary' : 'text-slate-400'}`} data-icon="history">
                                    history
                                </span>
                                {!isCollapsed && (
                                    <span className="truncate text-sm font-inter tracking-tight flex-1 text-left">
                                        {session.title || 'Untitled Session'}
                                    </span>
                                )}
                            </button>
                        )
                    })
                )}

                {/* Static Links */}
                {!isCollapsed && (
                    <div className="mt-6 space-y-1 pt-4 border-t border-slate-200/50">
                        <a className="flex items-center space-x-3 px-3 py-3 rounded-lg text-slate-600 hover:bg-slate-200/50 transition-colors" href="#">
                            <span className="material-symbols-outlined text-slate-400" data-icon="archive">archive</span>
                            <span className="truncate text-sm font-inter tracking-tight font-semibold">Archive</span>
                        </a>
                        <a className="flex items-center space-x-3 px-3 py-3 rounded-lg text-slate-600 hover:bg-slate-200/50 transition-colors" href="#">
                            <span className="material-symbols-outlined text-slate-400" data-icon="folder_open">folder_open</span>
                            <span className="truncate text-sm font-inter tracking-tight font-semibold">Collections</span>
                        </a>
                    </div>
                )}
            </nav>

            {/* Footer Tabs */}
            <div className={`p-4 bg-slate-100 space-y-1 mt-auto flex-shrink-0 ${isCollapsed ? 'px-2' : ''}`}>
                <button 
                    onClick={onLogout}
                    title={isCollapsed ? "Sign Out" : ""}
                    className={`w-full flex items-center ${isCollapsed ? 'justify-center p-2' : 'space-x-3 px-3 py-2'} rounded-lg text-slate-600 hover:bg-slate-200/50 transition-colors`}
                >
                    <span className="material-symbols-outlined text-sm" data-icon="logout">logout</span>
                    {!isCollapsed && <span className="text-sm font-medium">Sign Out</span>}
                </button>
            </div>
        </aside>
    )
}
