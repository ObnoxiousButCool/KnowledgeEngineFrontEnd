import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requireAdmin = false }) {
    const { auth, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return (
            <div className="min-h-screen bg-bg flex items-center justify-center">
                <div className="text-muted text-sm font-mono">Loading...</div>
            </div>
        )
    }

    if (!auth) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (requireAdmin && auth.role !== 'admin') {
        return <Navigate to="/chat" replace />
    }

    return children
}
