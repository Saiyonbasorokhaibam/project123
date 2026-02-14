import { motion } from 'framer-motion';
import { Menu, X, LayoutDashboard } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { currentUser, role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    // Handle scrolling to section when hash changes
    useEffect(() => {
        if (location.hash) {
            const id = location.hash.replace('#', '');
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
        }
    }, [location]);

    // Handler for section links
    const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        e.preventDefault();

        // If we're on the home page, just scroll
        if (location.pathname === '/') {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            // Navigate to home with hash, useEffect will handle scrolling
            navigate(`/#${sectionId}`);
        }
    };

    // special handler for Logo and Home to ensure scroll to top
    const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (location.pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-nav">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo - Left */}
                    <div className="flex-shrink-0">
                        <Link to="/" onClick={handleHomeClick} className="flex flex-col leading-none group cursor-pointer z-50 relative">
                            <span className="text-2xl md:text-3xl font-heading font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/40 group-hover:from-electric-blue group-hover:to-purple-500 transition-all duration-500">
                                PERFECTFX
                            </span>
                            <span className="text-[10px] md:text-xs font-semibold tracking-[0.3em] text-muted-silver/60 uppercase mt-1 transition-colors duration-300 group-hover:text-white">
                                EGO BULL ACADEMY
                            </span>
                        </Link>
                    </div>

                    {/* Navigation Links - Center */}
                    <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2">
                        <div className="flex items-center gap-2 bg-white/5 backdrop-blur-xl rounded-full p-1.5 border border-white/10">
                            <Link to="/" onClick={handleHomeClick} className="px-5 py-2.5 text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300">
                                Home
                            </Link>
                            {!currentUser && (
                                <Link to="/academy" className="px-5 py-2.5 text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300">
                                    Academy
                                </Link>
                            )}
                            <a href="#features" onClick={(e) => handleSectionClick(e, 'features')} className="px-5 py-2.5 text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 cursor-pointer">
                                Features
                            </a>
                            <a href="#testimonials" onClick={(e) => handleSectionClick(e, 'testimonials')} className="px-5 py-2.5 text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 cursor-pointer">
                                Reviews
                            </a>
                            <a href="#pricing" onClick={(e) => handleSectionClick(e, 'pricing')} className="px-5 py-2.5 text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 cursor-pointer">
                                Pricing
                            </a>
                        </div>
                    </div>

                    {/* Auth Buttons - Right */}
                    <div className="hidden lg:flex items-center gap-6">
                        {!currentUser && (
                            <Link
                                to="/login?mode=signup"
                                className="text-sm font-bold text-white/70 hover:text-white transition-colors duration-300"
                            >
                                CREATE ACCOUNT
                            </Link>
                        )}
                        <Link
                            to={currentUser ? (role === 'premium' || role === 'admin' ? "/dashboard" : "/#pricing") : "/login?mode=signup"}
                            className="relative px-8 py-3 text-sm font-bold text-white rounded-full overflow-hidden group shadow-lg shadow-electric-blue/20"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-electric-blue to-purple-600 group-hover:scale-105 transition-transform duration-300"></div>
                            <div className="absolute inset-0 bg-gradient-to-r from-electric-blue to-purple-600 blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
                            <span className="relative z-10 flex items-center gap-2">
                                {currentUser && (role === 'premium' || role === 'admin') && <LayoutDashboard className="w-4 h-4" />}
                                {!currentUser ? 'JOIN ACADEMY' : (role === 'premium' || role === 'admin' ? 'ACCESS PORTAL' : 'UPGRADE ACCESS')}
                            </span>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="lg:hidden bg-black/95 backdrop-blur-2xl border-t border-white/10 shadow-2xl"
                >
                    <div className="max-w-7xl mx-auto px-4 py-6 space-y-1">
                        <Link to="/" onClick={(e) => { handleHomeClick(e); setIsOpen(false); }} className="block px-4 py-3 text-base font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all">Home</Link>
                        {!currentUser && (
                            <Link to="/academy" onClick={() => setIsOpen(false)} className="block px-4 py-3 text-base font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all">Academy</Link>
                        )}
                        <a href="#features" onClick={(e) => { handleSectionClick(e, 'features'); setIsOpen(false); }} className="block px-4 py-3 text-base font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer">Features</a>
                        <a href="#testimonials" onClick={(e) => { handleSectionClick(e, 'testimonials'); setIsOpen(false); }} className="block px-4 py-3 text-base font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer">Reviews</a>
                        <a href="#pricing" onClick={(e) => { handleSectionClick(e, 'pricing'); setIsOpen(false); }} className="block px-4 py-3 text-base font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer">Pricing</a>
                        <div className="pt-4 mt-4 border-t border-white/10 space-y-2">
                            {!currentUser ? (
                                <Link
                                    to="/login?mode=signup"
                                    onClick={() => setIsOpen(false)}
                                    className="block px-4 py-3 text-base font-bold text-center text-white/70 hover:text-white border border-white/10 rounded-xl transition-all"
                                >
                                    CREATE ACCOUNT
                                </Link>
                            ) : (
                                <button
                                    onClick={() => { handleLogout(); setIsOpen(false); }}
                                    className="w-full px-4 py-3 text-base font-bold text-center text-white/70 hover:text-white border border-white/10 rounded-xl transition-all cursor-pointer"
                                >
                                    SIGN OUT
                                </button>
                            )}
                            <Link
                                to={currentUser ? (role === 'premium' || role === 'admin' ? "/dashboard" : "/#pricing") : "/login?mode=signup"}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center justify-center gap-2 px-4 py-3 text-base font-bold text-center text-white bg-gradient-to-r from-electric-blue to-purple-600 hover:scale-[1.02] rounded-xl transition-all shadow-lg shadow-electric-blue/20"
                            >
                                {currentUser && (role === 'premium' || role === 'admin') && <LayoutDashboard className="w-5 h-5" />}
                                {!currentUser ? 'JOIN ACADEMY' : (role === 'premium' || role === 'admin' ? 'ACCESS PORTAL' : 'UPGRADE ACCESS')}
                            </Link>
                        </div>
                    </div>
                </motion.div>
            )}
        </nav>
    );
};

export default Navbar;
