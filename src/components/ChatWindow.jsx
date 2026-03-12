import { useEffect, useRef, useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import MessageBubble from './MessageBubble'
import { BASE_URL } from '../api'

const SKELETON_ROWS = [80, 55, 70]

function MessageSkeleton() {
    return (
        <div className="space-y-6 py-2">
            {SKELETON_ROWS.map((w, i) => (
                <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'} mb-4`}>
                    <div className={`space-y-2 ${i % 2 === 0 ? 'max-w-[70%]' : 'max-w-[50%]'}`}>
                        <div
                            className="h-4 bg-surface rounded-none animate-pulse"
                            style={{ width: `${w}%` }}
                        />
                        <div className="h-4 bg-surface rounded-none animate-pulse" style={{ width: '90%' }} />
                        <div
                            className="h-4 bg-surface rounded-none animate-pulse"
                            style={{ width: `${w - 15}%` }}
                        />
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function ChatWindow({
    messages,
    isStreaming,
    isLoadingHistory,
    sessionId,
    uploadedDoc,
    onSend,
    onRemoveDoc,
    disabled = false,
}) {
    const { auth } = useAuth()
    const [input, setInput] = useState('')
    const bottomRef = useRef(null)
    const textareaRef = useRef(null)
    const abortRef = useRef(null)

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Auto-resize textarea
    useEffect(() => {
        const ta = textareaRef.current
        if (!ta) return
        ta.style.height = 'auto'
        ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
    }, [input])

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const handleSend = () => {
        const trimmed = input.trim()
        if (!trimmed || isStreaming || disabled) return
        setInput('')
        onSend(trimmed)
    }

    return (
        <div className="flex flex-col h-full">
            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
                {isLoadingHistory ? (
                    <MessageSkeleton />
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className="w-12 h-12 rounded-none bg-surface border border-border flex items-center justify-center mb-4">
                            <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-primary text-sm font-medium">Ready for your query</p>
                        <p className="text-muted text-xs mt-1">Ask a compliance question for the selected state context</p>
                    </div>
                ) : (
                    messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div className="border-t border-border px-6 py-4 bg-bg flex-shrink-0">
                {/* Uploaded doc chip */}
                {uploadedDoc && (
                    <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-2 bg-surface border border-border rounded-none px-3 py-1 text-xs text-primary">
                            <span className="text-base">📄</span>
                            <span className="font-mono truncate max-w-[200px]">{uploadedDoc.filename}</span>
                            <button
                                onClick={onRemoveDoc}
                                className="text-muted hover:text-danger transition-colors ml-1"
                                aria-label="Remove document"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex items-end gap-3">
                    <textarea
                        ref={textareaRef}
                        id="chat-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isStreaming || disabled}
                        placeholder={disabled ? 'Select a context to start…' : 'Ask a compliance question…'}
                        rows={1}
                        className="flex-1 bg-surface border border-border rounded-none px-4 py-3 text-sm text-primary placeholder-muted focus:outline-none focus:border-accent resize-none min-h-[46px] max-h-[120px] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    />
                    <button
                        onClick={handleSend}
                        disabled={isStreaming || disabled || !input.trim()}
                        id="chat-send-button"
                        className="flex-shrink-0 w-11 h-11 rounded-none bg-accent text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors"
                        aria-label="Send message"
                    >
                        {isStreaming ? (
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        )}
                    </button>
                </div>
                <p className="text-[11px] text-muted mt-2">
                    Press <kbd className="font-mono bg-surface border border-border px-1 py-0.5 rounded-none text-[10px]">Enter</kbd> to send, <kbd className="font-mono bg-surface border border-border px-1 py-0.5 rounded-none text-[10px]">Shift+Enter</kbd> for newline
                </p>
            </div>
        </div>
    )
}
