import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Message types: 'user', 'assistant', 'system'
export default function MessageBubble({ message }) {
    if (message.role === 'system') {
        return (
            <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-outline-variant/20" />
                <span className="text-on-surface-variant text-xs font-medium uppercase tracking-widest whitespace-nowrap px-4">
                    {message.content}
                </span>
                <div className="flex-1 h-px bg-outline-variant/20" />
            </div>
        )
    }

    if (message.role === 'user') {
        return (
            <div className="flex gap-4 flex-row-reverse mb-6">
                <div className="w-8 h-8 rounded-full bg-tertiary-container flex items-center justify-center shadow-sm shrink-0">
                    <span className="material-symbols-outlined text-on-tertiary-container text-[18px]" data-icon="person">person</span>
                </div>
                <div className="flex-1 flex justify-end pt-1">
                    <div className="bg-surface-container px-5 py-3 rounded-2xl rounded-tr-sm text-sm text-on-surface shadow-sm max-w-[85%] break-words">
                        {message.content}
                        {message.timestamp && (
                            <p className="text-[10px] text-on-surface-variant mt-2 text-right opacity-70">
                                {formatTime(message.timestamp)}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    // assistant
    return (
        <div className="flex gap-4 mb-8">
            <div className="w-8 h-8 rounded-lg primary-gradient flex items-center justify-center shadow-sm shrink-0">
                <span className="material-symbols-outlined text-white text-[18px]" data-icon="smart_toy">smart_toy</span>
            </div>
            <div className="flex-1 space-y-4 pt-1 max-w-[90%]">
                <div className="prose prose-sm max-w-none text-on-surface prose-p:leading-relaxed prose-headings:font-bold prose-headings:text-on-surface prose-a:text-primary prose-a:font-semibold hover:prose-a:underline prose-code:font-mono prose-code:text-[#D32F2F] prose-code:bg-surface-container prose-code:px-1 prose-code:py-0.5 prose-code:rounded">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            // Style code blocks
                            code: ({ node, inline, className, children, ...props }) => {
                                if (inline) {
                                    return (
                                        <code
                                            className="font-mono text-xs bg-surface-container px-1.5 py-0.5 rounded text-accent"
                                            {...props}
                                        >
                                            {children}
                                        </code>
                                    )
                                }
                                return (
                                    <pre className="bg-surface-container-high rounded-xl p-4 overflow-x-auto border border-outline-variant/20 shadow-inner">
                                        <code className="font-mono text-xs text-on-surface" {...props}>
                                            {children}
                                        </code>
                                    </pre>
                                )
                            },
                            // Style blockquotes
                            blockquote: ({ children }) => (
                                <blockquote className="border-l-4 border-primary pl-4 py-1 text-on-surface-variant italic bg-surface-container/30 rounded-r-lg">
                                    {children}
                                </blockquote>
                            ),
                            // Headings
                            h1: ({ children }) => <h1 className="text-on-surface font-bold text-lg mt-4 mb-2">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-on-surface font-bold text-base mt-4 mb-2">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-on-surface font-medium text-sm mt-3 mb-2">{children}</h3>,
                            // Lists
                            ul: ({ children }) => <ul className="list-disc list-inside space-y-1 text-on-surface ml-2">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 text-on-surface ml-2">{children}</ol>,
                            li: ({ children }) => <li className="text-on-surface text-sm">{children}</li>,
                            // Paragraphs
                            p: ({ children }) => <p className="text-on-surface leading-loose mb-3 last:mb-0">{children}</p>,
                        }}
                    >
                        {message.content}
                    </ReactMarkdown>
                    
                    {message.streaming && (
                        <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse rounded-sm align-middle" />
                    )}
                </div>
                {message.timestamp && !message.streaming && (
                    <p className="text-[10px] text-on-surface-variant font-medium mt-1">
                        {formatTime(message.timestamp)}
                    </p>
                )}
            </div>
        </div>
    )
}

function formatTime(ts) {
    if (!ts) return ''
    try {
        return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
        return ''
    }
}
