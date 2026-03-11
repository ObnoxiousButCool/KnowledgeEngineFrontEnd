import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(() => {
        try {
            const stored = localStorage.getItem('ke_auth')
            return stored ? JSON.parse(stored) : null
        } catch {
            return null
        }
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Validate token on mount
        if (auth?.token) {
            api.getMe(auth.token)
                .then((user) => {
                    // Refresh user info from server
                    const updated = { ...auth, email: user.email, role: user.role }
                    setAuth(updated)
                    localStorage.setItem('ke_auth', JSON.stringify(updated))
                })
                .catch(() => {
                    // Token invalid, clear auth
                    setAuth(null)
                    localStorage.removeItem('ke_auth')
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const login = async (email, password) => {
        const data = await api.login(email, password)
        // Backend is expected to return: { access_token, token_type, role, email }
        const authData = {
            token: data.access_token,
            role: data.role,
            email: data.email || email,
        }
        setAuth(authData)
        localStorage.setItem('ke_auth', JSON.stringify(authData))
        return authData
    }

    const logout = () => {
        setAuth(null)
        localStorage.removeItem('ke_auth')
    }

    return (
        <AuthContext.Provider value={{ auth, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
    return ctx
}
