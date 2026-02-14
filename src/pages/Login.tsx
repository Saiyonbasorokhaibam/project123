import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase'; // Import db

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [isReset, setIsReset] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState(''); // State for success message
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Check for mode=signup in URL
    useEffect(() => {
        const mode = searchParams.get('mode');
        if (mode === 'signup') {
            setIsLogin(false);
        }
    }, [searchParams]);

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            if (isReset) {
                // Handle Password Reset
                await sendPasswordResetEmail(auth, email);
                setSuccessMsg('Password reset link sent! Please check your email (including spam/junk folder).');
                setLoading(false);
                return;
            }

            if (isLogin) {
                // Sign In
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                // Check User Role in Firestore
                const userDocRef = doc(db, "users", user.uid);
                const userDoc = await getDoc(userDocRef);

                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    // Priority check for the primary admin email
                    if (user.email === '2026EGOBULL@gmail.com' || userData.role === 'admin') {
                        navigate('/admin');
                    } else if (userData.role === 'premium') {
                        navigate('/dashboard');
                    } else {
                        // User is free/student -> Redirect to Pricing
                        navigate('/');
                        setTimeout(() => {
                            const pricingElement = document.getElementById('pricing');
                            if (pricingElement) {
                                pricingElement.scrollIntoView({ behavior: 'smooth' });
                            }
                        }, 100);
                    }
                } else {
                    // Fallback if no doc exists (e.g. old user), treat as free
                    navigate('/');
                    setTimeout(() => {
                        const pricingElement = document.getElementById('pricing');
                        if (pricingElement) {
                            pricingElement.scrollIntoView({ behavior: 'smooth' });
                        }
                    }, 100);
                }

            } else {
                // Sign Up
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                if (name) {
                    await updateProfile(user, {
                        displayName: name
                    });
                }

                // Create User Document in Firestore with 'free' role
                await setDoc(doc(db, "users", user.uid), {
                    uid: user.uid,
                    displayName: name,
                    email: email,
                    role: email === '2026EGOBULL@gmail.com' ? 'admin' : 'free', // Auto-promote primary admin email
                    createdAt: new Date().toISOString(),
                    completedLessons: [] // Initialize progress tracking
                });

                // Redirect new users to Pricing to upgrade
                navigate('/');
                setTimeout(() => {
                    const pricingElement = document.getElementById('pricing');
                    if (pricingElement) {
                        pricingElement.scrollIntoView({ behavior: 'smooth' });
                    }
                }, 100);
            }
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/email-already-in-use') {
                setError('Email is already in use.');
            } else if (err.code === 'auth/invalid-credential') {
                setError('Invalid email or password.');
            } else if (err.code === 'auth/weak-password') {
                setError('Password should be at least 6 characters.');
            } else if (err.code === 'auth/user-not-found') {
                setError('No user found with this email.');
            } else {
                setError('Authentication failed. Please check your details.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black pt-40 pb-20 flex flex-col items-center justify-center px-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[30%] left-[-10%] w-[500px] h-[500px] bg-electric-blue/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] bg-deep-indigo/10 rounded-full blur-[120px]"></div>
            </div>

            <motion.div
                layout
                className="glass-card w-full max-w-[400px] shadow-2xl shadow-electric-blue/10 overflow-hidden relative z-10 border border-white/10"
            >
                {/* Header Toggle */}
                {!isReset && (
                    <div className="flex border-b border-white/5">
                        <button
                            onClick={() => { setIsLogin(false); setError(''); }}
                            className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-colors relative ${!isLogin ? 'text-white' : 'text-muted-silver hover:text-white/80'}`}
                        >
                            Create Account
                            {!isLogin && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-electric-blue shadow-[0_0_10px_var(--color-electric-blue)]"
                                />
                            )}
                        </button>
                        <button
                            onClick={() => { setIsLogin(true); setError(''); }}
                            className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-colors relative ${isLogin ? 'text-white' : 'text-muted-silver hover:text-white/80'}`}
                        >
                            Sign In
                            {isLogin && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-electric-blue shadow-[0_0_10px_var(--color-electric-blue)]"
                                />
                            )}
                        </button>
                    </div>
                )}

                <div className="p-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={isReset ? 'reset' : isLogin ? 'login' : 'signup'}
                            initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                        >
                            <div className="text-center mb-6">
                                <motion.h2
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className={`text-2xl font-black mb-1.5 uppercase tracking-tight ${isAdminMode ? 'text-purple-400' : 'text-white'}`}
                                >
                                    {isReset ? 'Reset Password' : isAdminMode ? 'Admin Terminal' : isLogin ? 'Welcome Back' : 'Join the Elite'}
                                </motion.h2>
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-muted-silver text-xs"
                                >
                                    {isReset ? 'Enter your email to receive a reset link (check spam too).' : isAdminMode
                                        ? 'Administrator Authorization Required.'
                                        : isLogin
                                            ? 'Access your institutional dashboard.'
                                            : 'Begin your journey to professional trading.'}
                                </motion.p>
                            </div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-400 text-xs"
                                >
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </motion.div>
                            )}

                            {successMsg && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-green-400 text-xs"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    {successMsg}
                                </motion.div>
                            )}

                            <form onSubmit={handleAuth} className="space-y-4">
                                {!isLogin && !isReset && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="space-y-1.5"
                                    >
                                        <label className="text-[10px] font-bold text-muted-silver uppercase tracking-widest ml-1">Full Name</label>
                                        <div className="relative group">
                                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-silver group-focus-within:text-electric-blue transition-colors duration-300" />
                                            <input
                                                type="text"
                                                placeholder="John Doe"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                required={!isLogin}
                                                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm text-white placeholder:text-muted-silver/30 focus:outline-none focus:border-electric-blue/50 focus:bg-white/10 focus:shadow-[0_0_15px_-3px_rgba(59,130,246,0.3)] transition-all duration-300"
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: isLogin ? 0.3 : 0.4 }}
                                    className="space-y-1.5"
                                >
                                    <label className="text-[10px] font-bold text-muted-silver uppercase tracking-widest ml-1">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-silver group-focus-within:text-electric-blue transition-colors duration-300" />
                                        <input
                                            type="email"
                                            placeholder={isReset ? "Enter email (check spam for link)" : "trader@perfectfx.com"}
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm text-white placeholder:text-muted-silver/30 focus:outline-none focus:border-electric-blue/50 focus:bg-white/10 focus:shadow-[0_0_15px_-5px_rgba(59,130,246,0.3)] transition-all duration-300"
                                        />
                                        <div className="absolute inset-0 rounded-lg border border-electric-blue/0 group-focus-within:border-electric-blue/50 group-focus-within:scale-[1.02] transition-all duration-500 pointer-events-none"></div>
                                    </div>
                                </motion.div>

                                {!isReset && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: isLogin ? 0.4 : 0.5 }}
                                        className="space-y-1.5"
                                    >
                                        <label className="text-[10px] font-bold text-muted-silver uppercase tracking-widest ml-1">Password</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-silver group-focus-within:text-electric-blue transition-colors duration-300" />
                                            <input
                                                type="password"
                                                placeholder="••••••••••••"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm text-white placeholder:text-muted-silver/30 focus:outline-none focus:border-electric-blue/50 focus:bg-white/10 focus:shadow-[0_0_15px_-5px_rgba(59,130,246,0.3)] transition-all duration-300"
                                            />
                                            <div className="absolute inset-0 rounded-lg border border-electric-blue/0 group-focus-within:border-electric-blue/50 group-focus-within:scale-[1.02] transition-all duration-500 pointer-events-none"></div>
                                        </div>
                                    </motion.div>
                                )}

                                {isLogin && !isReset && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                        className="flex justify-end"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => { setIsReset(true); setError(''); setSuccessMsg(''); }}
                                            className="text-[10px] text-electric-blue hover:text-white transition-colors font-medium hover:glow-text-blue"
                                        >
                                            Forgot Password?
                                        </button>
                                    </motion.div>
                                )}

                                {!isLogin && !isReset && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.6 }}
                                        className="flex items-start gap-2 mt-3"
                                    >
                                        <input type="checkbox" className="mt-0.5 accent-electric-blue w-3 h-3" required />
                                        <p className="text-[10px] text-muted-silver leading-relaxed">
                                            I agree to the <Link to="/terms" className="text-white hover:underline decoration-electric-blue/50 underline-offset-2">Terms of Service</Link> & <Link to="/privacy" className="text-white hover:underline decoration-electric-blue/50 underline-offset-2">Privacy Policy</Link> inside the academy.
                                        </p>
                                    </motion.div>
                                )}

                                <motion.button
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: isLogin ? 0.6 : 0.7 }}
                                    whileHover={{ scale: 1.02, boxShadow: "0 0 30px -5px rgba(59, 130, 246, 0.4)" }}
                                    whileTap={{ scale: 0.98 }}
                                    disabled={loading}
                                    className={`w-full py-3.5 rounded-lg ${isAdminMode ? 'bg-purple-600 shadow-purple-500/20' : 'bg-electric-blue shadow-electric-blue/20'} text-white text-sm font-bold tracking-wide uppercase shadow-lg shadow-electric-blue/20 hover:bg-white hover:${isAdminMode ? 'text-purple-600' : 'text-electric-blue'} disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 group mt-5 relative overflow-hidden`}
                                >
                                    <span className="relative z-10 flex items-center gap-2">
                                        {loading ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                {isReset ? 'Send Reset Link' : isAdminMode ? 'Authorize Admin Portal' : isLogin ? 'Establish Connection' : 'Create Account'}
                                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </span>
                                    {!loading && <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>}
                                </motion.button>

                                {isReset && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-center mt-4"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => { setIsReset(false); setError(''); setSuccessMsg(''); }}
                                            className="text-xs text-muted-silver hover:text-white transition-colors"
                                        >
                                            Back to Sign In
                                        </button>
                                    </motion.div>
                                )}
                            </form>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="p-4 bg-white/[0.02] border-t border-white/5 text-center">
                    <p className={`text-[10px] uppercase tracking-[0.2em] mb-2 ${isAdminMode ? 'text-purple-400 font-black' : 'text-muted-silver font-bold opacity-40'}`}>
                        {isAdminMode ? 'ADMIN OVERRIDE ACTIVE' : 'System Administration'}
                    </p>
                    <button
                        onClick={() => {
                            setIsAdminMode(!isAdminMode);
                            setIsLogin(true);
                            setError('');
                        }}
                        className={`text-[10px] font-black transition-all uppercase tracking-[0.3em] ${isAdminMode ? 'text-white hover:text-purple-400' : 'text-electric-blue hover:text-white hover:glow-text-blue'}`}
                    >
                        {isAdminMode ? 'Return to Student Login' : 'Enter Administrator Portal'}
                    </button>
                </div>
            </motion.div>

            <p className="mt-6 text-[10px] text-muted-silver text-center max-w-xs leading-relaxed opacity-60">
                By accessing the Perfect FX Ego Bull Academy portal, you agree to our strict non-disclosure agreement regarding proprietary trading strategies.
            </p>
        </div>
    );
};

export default Login;
