import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import MessageBubble from './MessageBubble'

const SKELETON_ROWS = [80, 55, 70]

function MessageSkeleton() {
    return (
        <div className="space-y-8 py-2 w-full max-w-4xl mx-auto">
            {SKELETON_ROWS.map((w, i) => (
                <div key={i} className={`flex ${i % 2 === 0 ? 'gap-4 mb-8' : 'gap-4 flex-row-reverse mb-6'}`}>
                    {i % 2 === 0 ? (
                        <div className="w-8 h-8 rounded-lg bg-surface-container animate-pulse shrink-0" />
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-surface-container animate-pulse shrink-0" />
                    )}
                    <div className={`space-y-3 ${i % 2 === 0 ? 'flex-1 max-w-[80%]' : 'max-w-[70%]'}`}>
                        <div className="h-4 bg-surface-container rounded animate-pulse" style={{ width: `${w}%` }} />
                        <div className="h-4 bg-surface-container rounded animate-pulse" style={{ width: '90%' }} />
                        <div className="h-4 bg-surface-container rounded animate-pulse" style={{ width: `${Math.max(30, w - 15)}%` }} />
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

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Auto-resize textarea
    useEffect(() => {
        const ta = textareaRef.current
        if (!ta) return
        ta.style.height = 'auto'
        ta.style.height = Math.min(ta.scrollHeight, 150) + 'px'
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
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
        }
        onSend(trimmed)
    }

    return (
        <div className="flex flex-col h-full bg-surface relative">
            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-8 py-10 custom-scrollbar mx-auto w-full scroll-smooth">
                <div className="max-w-4xl mx-auto">
                    {isLoadingHistory ? (
                        <MessageSkeleton />
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center animate-fade-in">
                            <div className="w-16 h-16 mx-auto rounded-xl bg-primary-container text-primary flex items-center justify-center mb-6 shadow-sm">
                                <span className="material-symbols-outlined text-[32px]">inventory_2</span>
                            </div>
                            <h2 className="text-xl font-bold text-on-surface mb-2 tracking-tight">Archive Ready</h2>
                            <p className="text-on-surface-variant text-sm max-w-md">The context has been initialized. Ask your legal or compliance questions and I will query the selected jurisdictions.</p>
                        </div>
                    ) : (
                        messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
                    )}
                    <div ref={bottomRef} className="h-4 text-transparent" />
                </div>
            </div>

            {/* Input bar */}
            <div className="px-4 md:px-8 py-4 md:py-6 bg-surface-container-lowest/90 backdrop-blur-md border-t border-outline-variant/10 shrink-0 sticky bottom-0 z-10 w-full flex justify-center shadow-[0_-4px_24px_rgba(0,0,0,0.02)]">
                <div className="max-w-4xl w-full">
                    
                    {/* Uploaded doc chip (if any) */}
                    {uploadedDoc && (
                        <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center gap-2 bg-surface shadow-sm border border-outline-variant/30 rounded-lg px-3 py-2 text-xs text-on-surface transition-all">
                                <span className="material-symbols-outlined text-[16px] text-primary">description</span>
                                <span className="font-medium truncate max-w-[200px]">{uploadedDoc.filename}</span>
                                <button
                                    onClick={onRemoveDoc}
                                    className="text-on-surface-variant hover:text-error transition-colors ml-1 p-0.5 rounded-full hover:bg-error/10 flex items-center justify-center flex-shrink-0"
                                    aria-label="Remove document"
                                >
                                    <span className="material-symbols-outlined text-[14px]">close</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Input Area Container */}
                    <div className={`relative bg-surface rounded-2xl border ${disabled ? 'border-outline-variant/10 opacity-70' : 'border-outline-variant/30 shadow-sm focus-within:ring-2 focus-within:ring-primary/20'} transition-all duration-200 flex flex-col`}>
                        {/* Textarea */}
                        <textarea
                            ref={textareaRef}
                            id="chat-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={isStreaming || disabled}
                            placeholder={disabled ? 'Select a context to begin...' : 'Ask a question about your knowledge engine...'}
                            rows={1}
                            className="w-full bg-transparent resize-none outline-none text-on-surface placeholder:text-on-surface-variant min-h-[56px] py-4 px-6 text-sm disabled:cursor-not-allowed custom-scrollbar"
                        />
                        
                        {/* Bottom Tool Bar */}
                        <div className="flex items-center justify-between px-4 pb-3 pt-1">
                            <div className="flex items-center space-x-2 text-on-surface-variant">
                                {/* Keeping attach_file icon visually present to match design, but Upload functionality is actually in UploadButton on TopNav or we can wire it here if desired. */}
                                <button className="p-2 hover:bg-surface-container rounded-full transition-colors material-symbols-outlined text-[20px] opacity-60 cursor-not-allowed" title="Document upload is in the top bar">
                                    attach_file
                                </button>
                                <span className="text-[10px] uppercase font-bold tracking-widest text-outline">Shift + Enter for newline</span>
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={isStreaming || disabled || !input.trim()}
                                className="p-2 w-10 h-10 rounded-xl primary-gradient text-white shadow-sm hover:opacity-90 disabled:opacity-50 disabled:hover:opacity-50 disabled:transform-none transition-all flex items-center justify-center shrink-0 disabled:cursor-not-allowed active:scale-95"
                            >
                                {isStreaming ? (
                                    <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                                ) : (
                                    <span className="material-symbols-outlined text-[20px]" data-icon="send">send</span>
                                )}
                            </button>
                        </div>
                    </div>
                    
                    <p className="text-center text-[10px] text-on-surface-variant mt-3 uppercase tracking-wider font-bold">
                        LexisArchitect AI can make mistakes. Consider verifying important information.
                    </p>
                </div>
            </div>
        </div>
    )
}
