import { useRef } from 'react'

// Paperclip icon upload button — used in the chat top bar
export default function UploadButton({ onUpload, disabled = false, sessionId }) {
    const inputRef = useRef(null)

    const handleChange = (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        onUpload(file)
        // Reset so same file can be re-selected
        e.target.value = ''
    }

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleChange}
                className="hidden"
                id={`doc-upload-${sessionId}`}
                aria-label="Upload document"
            />
            <button
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
                id="upload-document-button"
                title="Upload document"
                className="w-9 h-9 rounded-lg border border-border text-muted hover:text-primary hover:border-accent/50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Upload document"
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
                        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                    />
                </svg>
            </button>
        </>
    )
}
