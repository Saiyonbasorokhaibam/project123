import { motion } from 'framer-motion';
import { User, Mail, Shield, Award, Clock, ArrowLeft, Loader2, Key, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { sendPasswordResetEmail, signOut } from 'firebase/auth';
import { auth, db } from '../firebase';

const Profile = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [resetSent, setResetSent] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchUserData = async () => {
            if (currentUser) {
                try {
                    const userDocRef = doc(db, "users", currentUser.uid);
                    const userDoc = await getDoc(userDocRef);
                    if (userDoc.exists()) {
                        setUserData(userDoc.data());
                    }
                } catch (error) {
                    console.error("Error fetching user data:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                // Should be protected by PrivateRoute anyway
                navigate('/login');
            }
        };
        fetchUserData();
    }, [currentUser, navigate]);

    const handleDeleteAccount = async () => {
        if (!currentUser) return;
        setLoading(true);
        try {
            await deleteDoc(doc(db, "users", currentUser.uid));
            await signOut(auth);
            navigate('/');
        } catch (err: any) {
            console.error("Account deletion error:", err);
            setError("Failed to delete account. You might need to re-authenticate first.");
            setLoading(false);
        }
    };

    const handlePasswordReset = async () => {
        if (!currentUser?.email) return;
        setError('');
        setResetSent(false);
        try {
            await sendPasswordResetEmail(auth, currentUser.email);
            setResetSent(true);
        } catch (err: any) {
            console.error("Password reset error:", err);
            setError('Failed to send reset email. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-obsidian flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-electric-blue animate-spin" />
            </div>
        );
    }

    const completedCount = userData?.completedLessons?.length || 0;
    const joinDate = userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'N/A';
    const isPremium = userData?.role === 'premium';

    return (
        <div className="min-h-screen bg-obsidian pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back Link */}
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-silver hover:text-white mb-8 transition-colors group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-8 rounded-2xl border border-white/10"
                >
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 pb-8 border-b border-white/10">
                        <div>
                            <h1 className="text-3xl font-black uppercase tracking-tight mb-2">My Profile</h1>
                            <p className="text-muted-silver">Manage your account settings and subscription</p>
                        </div>
                        <div className={`px-4 py-2 rounded-full border ${isPremium ? 'border-electric-blue/30 bg-electric-blue/10 text-electric-blue' : 'border-white/10 bg-white/5 text-muted-silver'} flex items-center gap-2`}>
                            <Shield className="w-4 h-4" />
                            <span className="text-sm font-bold uppercase tracking-wider">{isPremium ? 'Premium Member' : 'Free Account'}</span>
                        </div>
                    </div>

                    {/* User Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                        <div className="space-y-6">
                            <div>
                                <label className="text-xs font-bold text-muted-silver uppercase tracking-widest block mb-2">Full Name</label>
                                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/5">
                                    <User className="w-5 h-5 text-electric-blue" />
                                    <span className="font-medium">{userData?.displayName || currentUser?.displayName || 'Trader'}</span>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-muted-silver uppercase tracking-widest block mb-2">Email Address</label>
                                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/5">
                                    <Mail className="w-5 h-5 text-electric-blue" />
                                    <span className="font-medium">{userData?.email || currentUser?.email}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-xs font-bold text-muted-silver uppercase tracking-widest block mb-2">Account Statistics</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-white/5 rounded-lg border border-white/5 text-center">
                                        <Clock className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                                        <div className="text-xl font-bold">{joinDate}</div>
                                        <div className="text-[10px] text-muted-silver uppercase">Joined</div>
                                    </div>
                                    <div className="p-4 bg-white/5 rounded-lg border border-white/5 text-center">
                                        <Award className="w-6 h-6 text-green-400 mx-auto mb-2" />
                                        <div className="text-xl font-bold">{completedCount}</div>
                                        <div className="text-[10px] text-muted-silver uppercase">Lessons Done</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Security Section */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold border-b border-white/10 pb-4">Security & Access</h2>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white/5 rounded-lg border border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-electric-blue/10 rounded-lg">
                                    <Key className="w-6 h-6 text-electric-blue" />
                                </div>
                                <div>
                                    <div className="font-bold">Password</div>
                                    <div className="text-sm text-muted-silver">Update your account password securely</div>
                                </div>
                            </div>
                            <button
                                onClick={handlePasswordReset}
                                disabled={resetSent}
                                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${resetSent ? 'bg-green-500/10 text-green-400 cursor-default' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                            >
                                {resetSent ? 'Reset Link Sent' : 'Reset Password'}
                            </button>
                        </div>
                        {error && (
                            <div className="text-red-400 text-sm mt-2">{error}</div>
                        )}
                        {resetSent && (
                            <div className="text-green-400 text-sm mt-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" />
                                Check your email (including spam) for password reset instructions.
                            </div>
                        )}
                        {/* Danger Zone */}
                        <div className="mt-12 pt-8 border-t border-red-500/20">
                            <h3 className="text-red-500 font-bold uppercase tracking-[0.2em] text-[10px] mb-6 flex items-center gap-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]"></div>
                                System Override: Danger Zone
                            </h3>

                            <div className="relative group/danger">
                                <div className="absolute -inset-0.5 bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl blur opacity-0 group-hover/danger:opacity-10 transition duration-500"></div>
                                <div className="relative p-6 rounded-2xl bg-black/40 border border-red-500/10 group-hover/danger:border-red-500/30 transition-all flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover/danger:opacity-[0.05 transition-opacity pointer-events-none">
                                        <Shield className="w-24 h-24 text-red-500" />
                                    </div>

                                    <div className="relative z-10 text-center md:text-left">
                                        <div className="font-black text-red-500 uppercase tracking-tight text-lg mb-1">Purge Account</div>
                                        <div className="text-sm text-muted-silver/80 max-w-sm">This action will permanently destroy your membership, access keys, and academic progress. Operation is irreversible.</div>
                                    </div>

                                    <button
                                        onClick={handleDeleteAccount}
                                        className="relative z-10 px-8 py-3 bg-red-500/5 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-lg shadow-red-500/0 hover:shadow-red-500/20"
                                    >
                                        DELETE IDENTITY
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
