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
        <div className="bg-surface font-body text-on-surface min-h-screen flex flex-col selection:bg-primary-container selection:text-on-primary-fixed">
            <main className="flex-grow flex items-center justify-center px-6 py-12 relative z-10">
                <div className="w-full max-w-[440px] flex flex-col gap-8 animate-fade-in">
                    <div className="flex flex-col items-center text-center space-y-3">
                        <div className="inline-flex items-center justify-center p-3 rounded-xl bg-surface-container-highest mb-2">
                            <span className="material-symbols-outlined text-primary text-3xl">lock_open</span>
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tighter text-on-background headline-lg">LexisArchitect</h1>
                        <p className="text-on-surface-variant body-md max-w-[320px]">Enter your credentials to access the legal intelligence dashboard.</p>
                    </div>
                    
                    <div className="bg-surface-container-lowest rounded-xl p-10 ghost-border shadow-[0_24px_48px_-12px_rgba(42,52,57,0.08)]">
                        <div className="mb-8 flex items-center justify-center gap-2">
                            <div className="px-4 py-1.5 rounded-full bg-primary-container text-on-primary-fixed text-[10px] font-bold tracking-widest uppercase">
                                Unified Portal
                            </div>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                            <div className="space-y-2">
                                <label className="block text-[11px] font-bold tracking-[0.05em] uppercase text-on-surface-variant px-1" htmlFor="email">Email Address</label>
                                <div className="relative group">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-lg group-focus-within:text-primary transition-colors">mail</span>
                                    <input 
                                        className="w-full pl-11 pr-4 py-3.5 bg-surface-container-lowest rounded-lg border border-outline-variant/10 focus:border-primary focus:ring-0 focus:outline-none text-sm transition-all placeholder:text-outline/50" 
                                        id="email" 
                                        name="email" 
                                        placeholder="name@firm.com" 
                                        required 
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-[11px] font-bold tracking-[0.05em] uppercase text-on-surface-variant" htmlFor="password">Password</label>
                                    <a className="text-[11px] font-bold tracking-[0.05em] uppercase text-primary hover:text-primary-dim transition-colors" href="#">Forgot Password?</a>
                                </div>
                                <div className="relative group">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-lg group-focus-within:text-primary transition-colors">key</span>
                                    <input 
                                        className="w-full pl-11 pr-4 py-3.5 bg-surface-container-lowest rounded-lg border border-outline-variant/10 focus:border-primary focus:ring-0 focus:outline-none text-sm transition-all placeholder:text-outline/50" 
                                        id="password" 
                                        name="password" 
                                        placeholder="••••••••" 
                                        required 
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                            
                            {error && (
                                <div className="px-3 py-2.5 rounded bg-error-container/20 border border-error-container text-error text-sm">
                                    {error}
                                </div>
                            )}
                            
                            <div className="flex items-center space-x-3 px-1">
                                <div className="relative flex items-center">
                                    <input className="w-5 h-5 rounded border-outline-variant/30 text-primary focus:ring-primary-fixed-dim bg-surface transition-all" id="remember" type="checkbox" />
                                </div>
                                <label className="text-sm font-medium text-on-surface-variant cursor-pointer select-none" htmlFor="remember">Remember this device</label>
                            </div>
                            
                            <button 
                                className="w-full primary-gradient text-on-primary font-semibold py-4 rounded-lg shadow-sm hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group" 
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <svg className="w-5 h-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        <span>Signing In...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Sign In</span>
                                        <span className="material-symbols-outlined text-lg group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
                                    </>
                                )}
                            </button>
                        </form>
                        
                        <div className="mt-8 pt-6 border-t border-outline-variant/5">
                            <div className="flex items-center gap-4 p-4 rounded-lg bg-surface-container-low">
                                <div className="bg-surface-container-lowest p-2 rounded-lg">
                                    <span className="material-symbols-outlined text-secondary">shield_person</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-bold tracking-wider uppercase text-on-surface-variant">Role Detection</span>
                                    <span className="text-xs text-outline">System will automatically route to Admin or User workspace.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-center gap-6">
                        <div className="flex items-center gap-6 text-[10px] font-bold tracking-[0.1em] uppercase text-outline/70">
                            <a className="hover:text-primary transition-colors" href="#">Terms of Service</a>
                            <span className="w-1 h-1 rounded-full bg-outline-variant/30"></span>
                            <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
                            <span className="w-1 h-1 rounded-full bg-outline-variant/30"></span>
                            <a className="hover:text-primary transition-colors" href="#">Security</a>
                        </div>
                        <p className="text-[10px] text-outline/50 font-medium">© 2024 LexisArchitect Intelligence Systems. All rights reserved.</p>
                    </div>
                </div>
            </main>
            
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]"></div>
                <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-tertiary/5 blur-[120px]"></div>
            </div>
        </div>
    )
}
