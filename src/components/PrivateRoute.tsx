import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const PrivateRoute = ({ children }: { children: any }) => {
    const { currentUser, role, isAdmin, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-electric-blue animate-spin" />
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/login" />;
    }

    // Role-based protection
    if (location.pathname.startsWith('/admin') && !isAdmin) {
        return <Navigate to="/dashboard" />;
    }

    if (location.pathname.startsWith('/dashboard')) {
        if (!isAdmin && role !== 'premium') {
            // Redirect free users to home/pricing instead of dashboard
            return <Navigate to="/#pricing" />;
        }
    }

    return children;
};

export default PrivateRoute;
