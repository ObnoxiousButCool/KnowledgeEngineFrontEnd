import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = location.state?.from?.pathname || '/chat'

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!email.trim() || !password.trim()) return
        setError('')
        setLoading(true)
        try {
            const authData = await login(email.trim(), password)
            // Redirect admin to /admin, regular users to /chat (or back to where they came from)
            if (authData.role === 'admin') {
                navigate('/admin', { replace: true })
            } else {
                navigate(from, { replace: true })
            }
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-bg flex items-center justify-center px-4">
            <div className="w-full max-w-sm animate-fade-in">
                {/* Brand */}
                <div className="flex flex-col items-center mb-10">
                    <div className="w-12 h-12 rounded-none bg-accent/10 border border-accent/30 flex items-center justify-center mb-4">
                        <span className="text-accent text-lg font-bold font-mono">KE</span>
                    </div>
                    <h1 className="text-primary text-xl font-semibold font-sora">Knowledge Engine</h1>
                    <p className="text-muted text-sm mt-1">Legal Compliance AI</p>
                </div>

                {/* Card */}
                <div className="bg-surface border border-border rounded-none p-8 shadow-none">
                    <h2 className="text-primary text-base font-semibold mb-6">Sign in to your account</h2>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                        <div>
                            <label htmlFor="email" className="block text-xs text-muted font-mono uppercase tracking-wide mb-1.5">
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                autoComplete="email"
                                required
                                className="w-full bg-bg border border-border rounded-none px-3 py-2.5 text-sm text-primary placeholder-muted focus:outline-none focus:border-accent transition-colors"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs text-muted font-mono uppercase tracking-wide mb-1.5">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                required
                                className="w-full bg-bg border border-border rounded-none px-3 py-2.5 text-sm text-primary placeholder-muted focus:outline-none focus:border-accent transition-colors"
                            />
                        </div>

                        {error && (
                            <div className="px-3 py-2.5 rounded-none bg-danger/10 border border-danger/30 text-danger text-sm">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            id="login-button"
                            disabled={loading}
                            className="w-full py-2.5 mt-1 rounded-none bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Signing in…
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-muted text-xs text-center mt-6">
                    Contact your administrator for access credentials.
                </p>
            </div>
        </div>
    )
}
