import { useState, useCallback, useRef } from 'react'

let toastIdCounter = 0

export function useToast() {
    const [toasts, setToasts] = useState([])
    const timersRef = useRef({})

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
        if (timersRef.current[id]) {
            clearTimeout(timersRef.current[id])
            delete timersRef.current[id]
        }
    }, [])

    const toast = useCallback(
        (message, type = 'error', duration = 4000) => {
            const id = ++toastIdCounter
            setToasts((prev) => [...prev, { id, message, type }])
            timersRef.current[id] = setTimeout(() => dismiss(id), duration)
            return id
        },
        [dismiss]
    )

    const toastSuccess = useCallback(
        (message) => toast(message, 'success'),
        [toast]
    )

    const toastError = useCallback(
        (message) => toast(message, 'error'),
        [toast]
    )

    const toastInfo = useCallback(
        (message) => toast(message, 'info'),
        [toast]
    )

    return { toasts, toast, toastSuccess, toastError, toastInfo, dismiss }
}

// Toast container component — render at the root level
export function ToastContainer({ toasts, dismiss }) {
    if (!toasts.length) return null

    return (
        <div
            className="fixed bottom-6 right-6 z-50 flex flex-col gap-2"
            role="region"
            aria-label="Notifications"
        >
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={`
            flex items-start gap-3 px-4 py-3 rounded-lg border shadow-xl
            text-sm font-sans max-w-sm animate-fade-in
            ${t.type === 'error'
                            ? 'bg-[#1a1d27] border-red-500/40 text-red-300'
                            : t.type === 'success'
                                ? 'bg-[#1a1d27] border-success/40 text-success'
                                : 'bg-[#1a1d27] border-accent/40 text-accent'
                        }
          `}
                    role="alert"
                >
                    <span className="flex-1 leading-snug">{t.message}</span>
                    <button
                        onClick={() => dismiss(t.id)}
                        className="text-muted hover:text-primary transition-colors ml-2 mt-0.5 flex-shrink-0"
                        aria-label="Dismiss notification"
                    >
                        ✕
                    </button>
                </div>
            ))}
        </div>
    )
}
