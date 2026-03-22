const BASE = "http://localhost:8000"
// const BASE = "https://moscow-chargers-wars-del.trycloudflare.com"

function authHeaders(token) {
    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
    }
}

export const api = {
    // Auth
    login: async (email, password) => {
        const res = await fetch(`${BASE}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Login failed" }))
            throw new Error(err.detail || "Login failed")
        }
        return res.json()
    },

    getMe: async (token) => {
        const res = await fetch(`${BASE}/auth/me`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Session expired")
        return res.json()
    },

    // Contexts
    getContexts: async (token) => {
        const res = await fetch(`${BASE}/context/list`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to load contexts")
        return res.json()
    },

    // Chat sessions
    createSession: async (token, title, contexts) => {
        const res = await fetch(`${BASE}/chat/session`, {
            method: "POST",
            headers: authHeaders(token),
            body: JSON.stringify({ title, active_contexts: contexts }),
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Failed to create session" }))
            throw new Error(err.detail || "Failed to create session")
        }
        return res.json()
    },

    getSessions: async (token) => {
        const res = await fetch(`${BASE}/chat/sessions`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to load sessions")
        return res.json()
    },

    getSession: async (token, sessionId) => {
        const res = await fetch(`${BASE}/chat/session/${sessionId}`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to load session")
        return res.json()
    },

    switchContext: async (token, sessionId, contexts) => {
        const res = await fetch(`${BASE}/chat/session/${sessionId}/context`, {
            method: "PATCH",
            headers: authHeaders(token),
            body: JSON.stringify({ active_contexts: contexts }),
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Failed to switch context" }))
            throw new Error(err.detail || "Failed to switch context")
        }
        return res.json()
    },

    // User document upload
    uploadDoc: async (token, sessionId, file) => {
        const formData = new FormData()
        formData.append("file", file)
        const res = await fetch(`${BASE}/upload/${sessionId}`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: formData,
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Upload failed" }))
            throw new Error(err.detail || "Upload failed")
        }
        return res.json()
    },

    clearUpload: async (token, sessionId) => {
        const res = await fetch(`${BASE}/upload/${sessionId}`, {
            method: "DELETE",
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to clear document")
        return res.json()
    },

    // Admin endpoints
    adminGetContexts: async (token) => {
        const res = await fetch(`${BASE}/admin/contexts`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to load admin contexts")
        return res.json()
    },

    adminIngest: async (token, state, file) => {
        const formData = new FormData()
        formData.append("file", file)
        const res = await fetch(`${BASE}/admin/context/${encodeURIComponent(state)}/ingest`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: formData,
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Ingestion failed" }))
            throw new Error(err.detail || "Ingestion failed")
        }
        return res.json()
    },

    adminDeleteDoc: async (token, state, filename) => {
        const res = await fetch(
            `${BASE}/admin/context/${encodeURIComponent(state)}/doc/${encodeURIComponent(filename)}`,
            {
                method: "DELETE",
                headers: authHeaders(token),
            }
        )
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Delete failed" }))
            throw new Error(err.detail || "Delete failed")
        }
        return res.json()
    },

    adminGetIngestionStatus: async (token) => {
        const res = await fetch(`${BASE}/admin/ingestion/status`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to load ingestion status")
        return res.json()
    },

    // Document management (new endpoints)
    adminGetContextDocuments: async (token, contextId) => {
        const res = await fetch(`${BASE}/admin/context/${contextId}/documents`, {
            headers: authHeaders(token),
        })
        if (!res.ok) throw new Error("Failed to load documents")
        return res.json()
    },

    adminPauseDocument: async (token, docId) => {
        const res = await fetch(`${BASE}/admin/document/${docId}/pause`, {
            method: "PATCH",
            headers: authHeaders(token),
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Pause failed" }))
            throw new Error(err.detail || "Pause failed")
        }
        return res.json()
    },

    adminResumeDocument: async (token, docId) => {
        const res = await fetch(`${BASE}/admin/document/${docId}/resume`, {
            method: "PATCH",
            headers: authHeaders(token),
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Resume failed" }))
            throw new Error(err.detail || "Resume failed")
        }
        return res.json()
    },

    adminDeleteDocument: async (token, docId) => {
        const res = await fetch(`${BASE}/admin/document/${docId}`, {
            method: "DELETE",
            headers: authHeaders(token),
        })
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Delete failed" }))
            throw new Error(err.detail || "Delete failed")
        }
        return res.json()
    },
}
export const BASE_URL = BASE
