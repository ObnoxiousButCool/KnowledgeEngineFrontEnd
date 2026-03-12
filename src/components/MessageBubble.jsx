import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Message types: 'user', 'assistant', 'system'
export default function MessageBubble({ message }) {
    if (message.role === 'system') {
        return (
            <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-text-secondary text-xs font-sans whitespace-nowrap px-2">
                    {message.content}
                </span>
                <div className="flex-1 h-px bg-border" />
            </div>
        )
    }

    if (message.role === 'user') {
        return (
            <div className="flex justify-end mb-2">
                <div className="max-w-[75%]">
                    <div className="chat-bubble-user">
                        {message.content}
                    </div>
                    {message.timestamp && (
                        <p className="text-[11px] text-text-secondary mt-1 text-right font-sans">
                            {formatTime(message.timestamp)}
                        </p>
                    )}
                </div>
            </div>
        )
    }

    // assistant
    return (
        <div className="flex justify-start mb-2">
            <div className="max-w-[85%]">
                <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-5 h-5 rounded bg-primary-blue/15 border border-primary-blue/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-blue text-[9px] font-bold font-sans">DS</span>
                    </div>
                    <span className="text-text-secondary text-[10px] font-sans font-medium uppercase tracking-wider">Knowledge Engine</span>
                </div>
                <div className="chat-bubble-ai">
                    <div className="prose prose-sm max-w-none text-text-primary">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                // Style code blocks with mono font
                                code: ({ node, inline, className, children, ...props }) => {
                                    if (inline) {
                                        return (
                                            <code
                                                className="font-sans text-xs bg-background px-1.5 py-0.5 rounded text-primary-blue"
                                                {...props}
                                            >
                                                {children}
                                            </code>
                                        )
                                    }
                                    return (
                                        <pre className="bg-background rounded-lg p-3 overflow-x-auto border border-border">
                                            <code className="font-sans text-xs text-text-primary" {...props}>
                                                {children}
                                            </code>
                                        </pre>
                                    )
                                },
                                // Style blockquotes (useful for citations)
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-2 border-primary-blue pl-3 text-text-secondary italic">
                                        {children}
                                    </blockquote>
                                ),
                                // Headings
                                h1: ({ children }) => <h1 className="text-text-primary font-semibold text-base mt-3 mb-1">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-text-primary font-semibold text-sm mt-3 mb-1">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-text-primary font-medium text-sm mt-2 mb-1">{children}</h3>,
                                // Lists
                                ul: ({ children }) => <ul className="list-disc list-inside space-y-0.5 text-text-primary">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal list-inside space-y-0.5 text-text-primary">{children}</ol>,
                                li: ({ children }) => <li className="text-text-primary text-sm">{children}</li>,
                                // Paragraphs
                                p: ({ children }) => <p className="text-text-primary leading-relaxed mb-2 last:mb-0">{children}</p>,
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>
                    {message.streaming && (
                        <span className="inline-block w-2 h-4 bg-primary-blue ml-0.5 animate-pulse rounded-sm" />
                    )}
                </div>
                {message.timestamp && !message.streaming && (
                    <p className="text-[11px] text-text-secondary mt-1 ml-1 font-sans">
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
