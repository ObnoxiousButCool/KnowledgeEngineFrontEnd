import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Message types: 'user', 'assistant', 'system'
export default function MessageBubble({ message }) {
    if (message.role === 'system') {
        return (
            <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-muted text-xs font-mono whitespace-nowrap px-2">
                    {message.content}
                </span>
                <div className="flex-1 h-px bg-border" />
            </div>
        )
    }

    if (message.role === 'user') {
        return (
            <div className="flex justify-end mb-4">
                <div className="max-w-[70%]">
                    <div className="bg-accent/15 border border-accent/25 text-primary rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed">
                        {message.content}
                    </div>
                    {message.timestamp && (
                        <p className="text-[11px] text-muted mt-1 text-right font-mono">
                            {formatTime(message.timestamp)}
                        </p>
                    )}
                </div>
            </div>
        )
    }

    // assistant
    return (
        <div className="flex justify-start mb-4">
            <div className="max-w-[80%]">
                <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-5 h-5 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center flex-shrink-0">
                        <span className="text-accent text-[9px] font-bold">KE</span>
                    </div>
                    <span className="text-muted text-[11px] font-mono">Knowledge Engine</span>
                </div>
                <div className="bg-surface border border-border rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-primary">
                    <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                // Style code blocks with mono font
                                code: ({ node, inline, className, children, ...props }) => {
                                    if (inline) {
                                        return (
                                            <code
                                                className="font-mono text-xs bg-bg px-1.5 py-0.5 rounded text-accent"
                                                {...props}
                                            >
                                                {children}
                                            </code>
                                        )
                                    }
                                    return (
                                        <pre className="bg-bg rounded-lg p-3 overflow-x-auto border border-border">
                                            <code className="font-mono text-xs text-primary" {...props}>
                                                {children}
                                            </code>
                                        </pre>
                                    )
                                },
                                // Style blockquotes (useful for citations)
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-2 border-accent pl-3 text-muted italic">
                                        {children}
                                    </blockquote>
                                ),
                                // Headings
                                h1: ({ children }) => <h1 className="text-primary font-semibold text-base mt-3 mb-1">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-primary font-semibold text-sm mt-3 mb-1">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-primary font-medium text-sm mt-2 mb-1">{children}</h3>,
                                // Lists
                                ul: ({ children }) => <ul className="list-disc list-inside space-y-0.5 text-primary">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal list-inside space-y-0.5 text-primary">{children}</ol>,
                                li: ({ children }) => <li className="text-primary text-sm">{children}</li>,
                                // Paragraphs
                                p: ({ children }) => <p className="text-primary leading-relaxed mb-2 last:mb-0">{children}</p>,
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>
                    {message.streaming && (
                        <span className="inline-block w-2 h-4 bg-accent ml-0.5 animate-pulse rounded-sm" />
                    )}
                </div>
                {message.timestamp && !message.streaming && (
                    <p className="text-[11px] text-muted mt-1 ml-1 font-mono">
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
