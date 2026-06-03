import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast, ToastContainer } from '../hooks/useToast.jsx'
import { api, BASE_URL } from '../api'
import SessionSidebar from '../components/SessionSidebar'
import ChatWindow from '../components/ChatWindow'
import ContextSelector from '../components/ContextSelector'
import UploadButton from '../components/UploadButton'

let msgIdCounter = 0
function mkId() { return ++msgIdCounter }

export default function ChatPage() {
    const { auth, logout } = useAuth()
    const { toasts, toastError, toastSuccess, toastInfo, dismiss } = useToast()

    // Sessions
    const [sessions, setSessions] = useState([])
    const [activeSessionId, setActiveSessionId] = useState(null)
    const [activeContexts, setActiveContexts] = useState([])

    // Messages for the active session
    const [messages, setMessages] = useState([])
    const [isLoadingHistory, setIsLoadingHistory] = useState(false)
    const [isStreaming, setIsStreaming] = useState(false)

    // New session flow
    const [showNewSession, setShowNewSession] = useState(false)

    // Uploaded document
    const [uploadedDoc, setUploadedDoc] = useState(null)

    // Sidebar
    const [sidebarWidth, setSidebarWidth] = useState(288) // 72 * 4 = 288px matching w-72
    const [isCollapsed, setIsCollapsed] = useState(false)
    const isResizing = useRef(false)

    // Abort controller for SSE
    const abortRef = useRef(null)

    // ── Sidebar Resize ───────────────────────────────────────────────────────
    const handleMouseMove = useCallback((e) => {
        if (!isResizing.current) return
        const newWidth = Math.max(200, Math.min(e.clientX, 420))
        setSidebarWidth(newWidth)
        setIsCollapsed(prev => prev && newWidth > 200 ? false : prev)
    }, [])

    const handleMouseUp = useCallback(() => {
        isResizing.current = false
        document.body.style.cursor = 'default'
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
    }, [handleMouseMove])

    const handleMouseDown = useCallback(() => {
        isResizing.current = true
        document.body.style.cursor = 'col-resize'
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
    }, [handleMouseMove, handleMouseUp])

    const toggleCollapse = () => setIsCollapsed(!isCollapsed)

    // ── Load sessions on mount ─────────────────────────────────────────────
    useEffect(() => {
        api.getSessions(auth.token)
            .then((data) => {
                const list = Array.isArray(data) ? data : (data.sessions || [])
                setSessions(list)
                if (list.length === 0) {
                    setShowNewSession(true)
                } else {
                    loadSession(list[0].id, list[0].active_contexts || [])
                }
            })
            .catch(() => toastError('Failed to load sessions'))
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    // ── Load a specific session ────────────────────────────────────────────
    const loadSession = useCallback(async (sessionId, contexts) => {
        abortRef.current?.abort()
        setActiveSessionId(sessionId)
        setActiveContexts(contexts || [])
        setUploadedDoc(null)
        setIsLoadingHistory(true)
        setMessages([])
        setShowNewSession(false)
        try {
            const data = await api.getSession(auth.token, sessionId)
            const history = Array.isArray(data.messages) ? data.messages : []
            setMessages(
                history.map((m) => ({
                    id: mkId(),
                    role: m.role,
                    content: m.content,
                    timestamp: m.created_at || m.timestamp,
                }))
            )
            setActiveContexts(data.active_contexts || contexts || [])
        } catch {
            toastError('Failed to load session history')
        } finally {
            setIsLoadingHistory(false)
        }
    }, [auth.token, toastError])

    // ── Select session ─────────────────────────────────────────────────────
    const handleSelectSession = (id) => {
        const session = sessions.find((s) => s.id === id)
        if (session) loadSession(id, session.active_contexts || [])
    }

    // ── New session flow ───────────────────────────────────────────────────
    const handleNewChat = () => {
        abortRef.current?.abort()
        setActiveSessionId(null)
        setActiveContexts([])
        setMessages([])
        setUploadedDoc(null)
        setShowNewSession(true)
    }

    const handleContextApply = async (selectedContexts) => {
        try {
            const title = "New Chat"
            const session = await api.createSession(auth.token, title, selectedContexts)
            setSessions((prev) => [session, ...prev])
            setShowNewSession(false)
            await loadSession(session.id, session.active_contexts || selectedContexts)
            toastSuccess('Session created')
        } catch (err) {
            toastError(err.message || 'Failed to create session')
        }
    }

    // ── Mid-chat context switch ────────────────────────────────────────────
    const handleSwitchContext = async (newContexts) => {
        if (!activeSessionId) return
        try {
            await api.switchContext(auth.token, activeSessionId, newContexts)
            setActiveContexts(newContexts)
            setSessions((prev) =>
                prev.map((s) => s.id === activeSessionId ? { ...s, active_contexts: newContexts } : s)
            )
            setMessages((prev) => [
                ...prev,
                { id: mkId(), role: 'system', content: `Context switched to: ${newContexts.join(', ')}` },
            ])
            toastInfo('Context updated')
        } catch (err) {
            toastError(err.message || 'Failed to switch context')
        }
    }

    // ── Upload ─────────────────────────────────────────────────────────────
    const handleUpload = async (file) => {
        if (!activeSessionId) return
        try {
            const res = await api.uploadDoc(auth.token, activeSessionId, file)
            setUploadedDoc({ filename: file.name, docId: res.doc_id || res.id })
            toastSuccess(`"${file.name}" uploaded`)
        } catch (err) {
            toastError(err.message || 'Upload failed')
        }
    }

    const handleRemoveDoc = async () => {
        if (!activeSessionId) return
        try {
            await api.clearUpload(auth.token, activeSessionId)
            setUploadedDoc(null)
            toastInfo('Document removed')
        } catch {
            toastError('Failed to remove document')
        }
    }

    // ── Send (SSE streaming) ───────────────────────────────────────────────
    const renameChatTitle = (text) => {
        const words = text.trim().split(/\s+/)
        let newTitle = words.slice(0, 6).join(' ')
        if (newTitle.length > 40) {
            newTitle = newTitle.substring(0, 37) + '...'
        }
        return newTitle || 'New Chat'
    }

    const handleSend = useCallback(async (text) => {
        if (!activeSessionId || !text.trim() || isStreaming) return

        const isFirstMessage = messages.filter(m => m.role === 'user').length === 0
        if (isFirstMessage) {
            const newTitle = renameChatTitle(text)
            setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, title: newTitle } : s))
        }

        const userMsg = { id: mkId(), role: 'user', content: text, timestamp: new Date().toISOString() }
        setMessages((prev) => [...prev, userMsg])
        setIsStreaming(true)

        const assistantMsgId = mkId()
        setMessages((prev) => [
            ...prev,
            { id: assistantMsgId, role: 'assistant', content: '', streaming: true, timestamp: new Date().toISOString() },
        ])

        const controller = new AbortController()
        abortRef.current = controller

        try {
            const res = await fetch(`${BASE_URL}/chat/session/${activeSessionId}/message`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${auth.token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content: text }),
                signal: controller.signal,
            })

            if (!res.ok) {
                const errData = await res.json().catch(() => ({ detail: 'Server error' }))
                throw new Error(errData.detail || 'Request failed')
            }

            const reader = res.body.getReader()
            const decoder = new TextDecoder()
            let buffer = ''

            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                buffer += decoder.decode(value, { stream: true })

                const lines = buffer.split('\n')
                buffer = lines.pop() // keep incomplete line

                for (const line of lines) {
                    if (!line.startsWith('data:')) continue
                    const raw = line.slice(5).trim()
                    if (!raw) continue
                    try {
                        const event = JSON.parse(raw)
                        if (event.type === 'token' && event.content) {
                            setMessages((prev) =>
                                prev.map((m) =>
                                    m.id === assistantMsgId
                                        ? { ...m, content: m.content + event.content }
                                        : m
                                )
                            )
                        } else if (event.type === 'done') {
                            break
                        } else if (event.type === 'error') {
                            throw new Error(event.content || 'Stream error')
                        }
                    } catch (parseErr) {
                        if (parseErr instanceof SyntaxError) continue
                        throw parseErr
                    }
                }
            }
        } catch (err) {
            if (err.name === 'AbortError') return
            toastError(err.message || 'Failed to get response')
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === assistantMsgId
                        ? { ...m, content: '[Error: ' + (err.message || 'Request failed') + ']', streaming: false }
                        : m
                )
            )
        } finally {
            setIsStreaming(false)
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, streaming: false } : m
                )
            )
        }
    }, [activeSessionId, isStreaming, auth.token, toastError, messages])

    // ── Logout ─────────────────────────────────────────────────────────────
    const handleLogout = () => {
        abortRef.current?.abort()
        logout()
    }

    // ─────────────────────────────────────────────────────────────────────
    return (
        <div className="flex h-screen bg-surface overflow-hidden">
            {/* Sidebar */}
            <div className={`relative flex-shrink-0 z-40 hidden md:flex ${isResizing.current ? '' : 'transition-all duration-300'}`} style={{ width: isCollapsed ? 80 : sidebarWidth }}>
                <SessionSidebar
                    sessions={sessions}
                    activeSessionId={activeSessionId}
                    onSelectSession={handleSelectSession}
                    onNewChat={handleNewChat}
                    onLogout={handleLogout}
                    width="100%"
                    isCollapsed={isCollapsed}
                    onToggleCollapse={toggleCollapse}
                />
                {!isCollapsed && (
                    <div
                        className="sidebar-resizer"
                        onMouseDown={handleMouseDown}
                    />
                )}
            </div>

            {/* Main */}
            <main className="flex flex-col flex-1 h-full min-w-0 relative">
                {/* TopNav */}
                <header className="flex justify-between items-center px-8 w-full h-16 sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-outline-variant/10">
                    <div className="flex items-center space-x-6">
                        <span className="text-lg font-black text-primary tracking-tight">LexisArchitect</span>
                        {auth?.is_admin && (
                            <div className="hidden lg:flex items-center space-x-6">
                                <a className="text-on-surface hover:text-primary font-inter text-sm tracking-wide uppercase font-semibold transition-all" href="/admin">Dashboard</a>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center space-x-4">
                        {activeSessionId && !showNewSession && (
                            <UploadButton
                                sessionId={activeSessionId}
                                onUpload={handleUpload}
                                disabled={isStreaming}
                            />
                        )}
                        <span className="text-on-surface-variant text-sm font-semibold hidden sm:block">{auth.email}</span>
                        <button className="material-symbols-outlined text-outline hover:text-primary transition-colors">account_circle</button>
                    </div>
                </header>

                {/* Context Indicator Banner */}
                {!showNewSession && activeSessionId && (
                    <div className="bg-surface-container-low px-8 py-2 flex items-center justify-center space-x-4 border-b border-outline-variant/10 flex-wrap gap-y-2">
                        <div className="flex items-center space-x-2">
                            <span className="material-symbols-outlined text-[16px] text-primary">language</span>
                            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">Active Context:</span>
                        </div>
                        <ContextSelector
                            activeContexts={activeContexts}
                            onApply={handleSwitchContext}
                            sessionId={activeSessionId}
                            isNewSession={false}
                        />
                    </div>
                )}

                {/* Body */}
                <div className="flex-1 min-h-0 flex flex-col relative w-full">
                    {showNewSession ? (
                        /* New session context picker */
                        <div className="flex-1 overflow-y-auto px-8 py-10 flex flex-col items-center justify-center bg-surface">
                            <div className="w-full max-w-2xl bg-surface-container-lowest p-8 rounded-2xl shadow-sm border border-outline-variant/10 animate-fade-in text-center">
                                <div className="w-16 h-16 mx-auto rounded-xl bg-primary-container text-primary flex items-center justify-center mb-6">
                                    <span className="material-symbols-outlined text-[32px]">account_balance</span>
                                </div>
                                <h1 className="text-2xl font-bold tracking-tight text-on-surface mb-2">LexisArchitect Digital Curator</h1>
                                <p className="text-on-surface-variant mb-8 text-sm">Select the jurisdictional context(s) for your legal inquiry to begin exploring the archive.</p>
                                
                                <ContextSelector
                                    activeContexts={[]}
                                    onApply={handleContextApply}
                                    isNewSession={true}
                                />
                            </div>
                        </div>
                    ) : (
                        <ChatWindow
                            messages={messages}
                            isStreaming={isStreaming}
                            isLoadingHistory={isLoadingHistory}
                            sessionId={activeSessionId}
                            uploadedDoc={uploadedDoc}
                            onSend={handleSend}
                            onRemoveDoc={handleRemoveDoc}
                            disabled={!activeSessionId || activeContexts.length === 0}
                        />
                    )}
                </div>
            </main>

            {/* Toasts */}
            <ToastContainer toasts={toasts} dismiss={dismiss} />
        </div>
    )
}
