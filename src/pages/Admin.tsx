import { Users, BookOpen, Settings, Plus, Save, Loader2, CheckCircle, LogOut, Activity, ShieldCheck, Zap, Video, Trash2, Play, CreditCard, XCircle, MessageCircle, User, Mail, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, getDoc, serverTimestamp, collection, query, getDocs, orderBy, limit, addDoc, deleteDoc, where } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

const Admin = () => {
    const navigate = useNavigate();
    const { isAdmin, loading: authLoading } = useAuth();
    const [signalMessage, setSignalMessage] = useState("");
    const [isUpdating, setIsUpdating] = useState(false);

    // Redirect if not admin
    useEffect(() => {
        if (!authLoading && !isAdmin) {
            navigate('/dashboard');
        }
    }, [isAdmin, authLoading, navigate]);

    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
    const [notification, setNotification] = useState<{ message: string, type: 'info' | 'success' } | null>(null);

    // Real Data State
    const [stats, setStats] = useState({
        total: 0,
        premium: 0,
        lessons: 0,
        health: 'Optimal'
    });
    const [recentStudents, setRecentStudents] = useState<any[]>([]);
    const [pipelineItems, setPipelineItems] = useState<any[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    // Mentorship Video Management State
    const [mentorshipVault, setMentorshipVault] = useState<any[]>([]);
    const [newVideoId, setNewVideoId] = useState("");
    const [newVideoTitle, setNewVideoTitle] = useState("");
    const [newVideoDesc, setNewVideoDesc] = useState("");
    const [newVideoCategory, setNewVideoCategory] = useState("Foundations");
    const [newVideoMentor, setNewVideoMentor] = useState("Senior Analyst");
    const [newVideoDuration, setNewVideoDuration] = useState("45:00");

    // Academy Management State
    const [academyModules, setAcademyModules] = useState<any[]>([]);
    const [newModuleTitle, setNewModuleTitle] = useState("");
    const [newModuleThumbnail, setNewModuleThumbnail] = useState("");
    const [newLessonModuleId, setNewLessonModuleId] = useState("");
    const [newLessonTitle, setNewLessonTitle] = useState("");
    const [newLessonVideoId, setNewLessonVideoId] = useState("");
    const [newLessonDuration, setNewLessonDuration] = useState("");
    const [academyLessons, setAcademyLessons] = useState<any[]>([]);
    const [paymentRequests, setPaymentRequests] = useState<any[]>([]);

    // Dynamic total lessons count based on fetched data
    const totalLessonsCount = academyModules.reduce((acc, curr) => acc + (curr.lessonCount || 0), 0);

    // Mentorship Request Inbox
    const [mentorshipRequests, setMentorshipRequests] = useState<any[]>([]);

    // Fetch real dashboard data
    const fetchDashboardData = async () => {
        setLoadingData(true);
        try {
            // Fetch Students
            const usersRef = collection(db, "users");
            const q = query(usersRef, orderBy("createdAt", "desc"), limit(50));
            const querySnapshot = await getDocs(q);

            const studentsList: any[] = [];
            let premiumCount = 0;

            const allUsersSnapshot = await getDocs(usersRef);
            const totalCount = allUsersSnapshot.size;

            allUsersSnapshot.forEach((doc) => {
                if (doc.data().role === 'premium') premiumCount++;
            });

            querySnapshot.forEach((doc) => {
                studentsList.push({ id: doc.id, ...doc.data() });
            });

            // Fetch Pipeline Items
            const pipelineRef = collection(db, "content_pipeline");
            const pipeSnap = await getDocs(query(pipelineRef, orderBy("createdAt", "desc")));
            const pipeItems: any[] = [];
            pipeSnap.forEach(doc => pipeItems.push({ id: doc.id, ...doc.data() }));

            setStats(prev => ({
                ...prev,
                total: totalCount,
                premium: premiumCount,
                lessons: totalLessonsCount
            }));
            setRecentStudents(studentsList);
            setPipelineItems(pipeItems);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoadingData(false);
        }
    };

    // Fetch Mentorship Videos
    const fetchVideos = async () => {
        try {
            const q = query(collection(db, "mentorship_videos"), orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            const videos: any[] = [];
            querySnapshot.forEach((doc) => {
                videos.push({ id: doc.id, ...doc.data() });
            });
            setMentorshipVault(videos);
        } catch (err) {
            console.error("Mentorship videos fetch failed:", err);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        fetchVideos();
        fetchAcademyData();
        fetchPaymentRequests();
        fetchMentorshipRequests();
    }, []);

    const fetchMentorshipRequests = async () => {
        try {
            const q = query(collection(db, "mentorship_requests"), orderBy("createdAt", "desc"), limit(50));
            const querySnapshot = await getDocs(q);
            const requests: any[] = [];
            querySnapshot.forEach((doc) => {
                requests.push({ id: doc.id, ...doc.data() });
            });
            setMentorshipRequests(requests);
        } catch (error) {
            console.error("Error fetching mentorship requests:", error);
        }
    };

    const fetchPaymentRequests = async () => {
        try {
            const q = query(collection(db, "payment_requests"), orderBy("createdAt", "desc"), limit(20));
            const querySnapshot = await getDocs(q);
            const requests: any[] = [];
            querySnapshot.forEach((doc) => {
                requests.push({ id: doc.id, ...doc.data() });
            });
            setPaymentRequests(requests);
        } catch (err) {
            console.error("Error fetching payment requests:", err);
        }
    };

    const fetchAcademyData = async () => {
        try {
            const modulesSnap = await getDocs(query(collection(db, "academy_modules"), orderBy("order", "asc")));
            const lessonsSnap = await getDocs(query(collection(db, "academy_lessons"), orderBy("order", "asc")));

            const less: any[] = [];
            lessonsSnap.forEach(doc => less.push({ id: doc.id, ...doc.data() }));
            setAcademyLessons(less);

            const mods: any[] = [];
            modulesSnap.forEach(doc => {
                const lessonCount = less.filter(l => l.moduleId === doc.id).length;
                mods.push({ id: doc.id, lessonCount, ...doc.data() });
            });
            setAcademyModules(mods);
        } catch (err) {
            console.error("Error fetching academy data:", err);
        }
    };

    // Fetch current signal on mount
    useEffect(() => {
        const fetchSignal = async () => {
            try {
                const signalDoc = await getDoc(doc(db, "site_data", "announcement"));
                if (signalDoc.exists()) {
                    setSignalMessage(signalDoc.data().message);
                }
            } catch (error) {
                console.error("Error fetching signal:", error);
            }
        };
        fetchSignal();
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const showNotification = (message: string, type: 'info' | 'success' = 'info') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleAddPipelineItem = async () => {
        const title = prompt("Enter new content title:");
        if (!title) return;

        try {
            const newItem = {
                title,
                status: 'Draft',
                date: 'Pending',
                createdAt: serverTimestamp()
            };
            await addDoc(collection(db, "content_pipeline"), newItem);
            showNotification("Content added to pipeline", "success");
            fetchDashboardData();
        } catch (err) {
            showNotification("Error adding content", "info");
        }
    };

    const handlePostVideo = async () => {
        if (!isAdmin || !newVideoId.trim() || !newVideoTitle.trim()) return;

        // Extract ID from URL if it's a full link
        let finalId = newVideoId.trim();
        try {
            if (finalId.includes("youtube.com") || finalId.includes("youtu.be")) {
                const url = new URL(finalId);
                if (finalId.includes("youtu.be")) {
                    finalId = url.pathname.substring(1);
                } else {
                    finalId = url.searchParams.get("v") || "";
                }
            }
        } catch (e) {
            // If URL parsing fails, assume it was just the ID
        }

        if (!finalId) {
            showNotification("Invalid YouTube ID or Link", "info");
            return;
        }

        setIsUpdating(true);
        try {
            await addDoc(collection(db, "mentorship_videos"), {
                videoId: finalId,
                title: newVideoTitle.trim(),
                description: newVideoDesc.trim(),
                category: newVideoCategory,
                mentor: newVideoMentor,
                duration: newVideoDuration,
                createdAt: serverTimestamp(),
                thumbnail: `https://img.youtube.com/vi/${finalId}/maxresdefault.jpg`
            });

            // Reset form
            setNewVideoId("");
            setNewVideoTitle("");
            setNewVideoDesc("");
            showNotification("Session published to vault", "success");
            fetchVideos();
        } catch (err) {
            console.error("Error adding video:", err);
            showNotification("Error publishing session", "info");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteVideo = async (docId: string) => {
        if (!isAdmin || !window.confirm("Delete this session record?")) return;
        try {
            await deleteDoc(doc(db, "mentorship_videos", docId));
            setMentorshipVault(prev => prev.filter(v => v.id !== docId));
            showNotification("Session record destroyed", "success");
        } catch (err) {
            console.error("Error deleting video:", err);
        }
    };

    const handleDeletePipelineItem = async (itemId: string) => {
        if (!isAdmin || !window.confirm("Delete this pipeline item?")) return;
        try {
            await deleteDoc(doc(db, "content_pipeline", itemId));
            setPipelineItems(prev => prev.filter(item => item.id !== itemId));
            showNotification("Pipeline item removed", "success");
        } catch (err) {
            console.error("Error deleting pipeline item:", err);
        }
    };

    const handleUpdateSignal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!signalMessage.trim()) return;

        setSaveStatus('saving');
        setIsUpdating(true);
        try {
            await setDoc(doc(db, "site_data", "announcement"), {
                message: signalMessage,
                updatedAt: serverTimestamp(),
                author: "Admin"
            });
            setSaveStatus('success');
            showNotification("Live signal transmitted successfully", 'success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error) {
            console.error("Error updating signal:", error);
            setSaveStatus('error');
            showNotification("Transmission failed: Check connectivity", 'info');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteMentorshipRequest = async (requestId: string) => {
        if (!window.confirm("Archive this mentorship request?")) return;
        try {
            await deleteDoc(doc(db, "mentorship_requests", requestId));
            setMentorshipRequests(prev => prev.filter(r => r.id !== requestId));
            showNotification("Request archived", "success");
        } catch (err) {
            console.error("Error deleting request:", err);
            showNotification("Error archiving request", "info");
        }
    };

    const handleAddModule = async () => {
        if (!newModuleTitle.trim()) return;
        try {
            await addDoc(collection(db, "academy_modules"), {
                title: newModuleTitle.trim(),
                thumbnail: newModuleThumbnail.trim() || "https://images.unsplash.com/photo-1611974717482-58-48-26617-df9-d?auto=format&fit=crop&q=80&w=800",
                order: academyModules.length + 1,
                createdAt: serverTimestamp()
            });
            setNewModuleTitle("");
            setNewModuleThumbnail("");
            showNotification("Module created successfully", "success");
            fetchAcademyData();
        } catch (err) {
            showNotification("Error creating module", "info");
        }
    };

    const handleDeleteModule = async (id: string) => {
        if (!window.confirm("Delete this module? All lessons within will also be deleted.")) return;
        try {
            // Delete associated lessons
            const lessonsQ = query(collection(db, "academy_lessons"), where("moduleId", "==", id));
            const lessonsSnap = await getDocs(lessonsQ);
            const deletePromises = lessonsSnap.docs.map(lessonDoc => deleteDoc(doc(db, "academy_lessons", lessonDoc.id)));
            await Promise.all(deletePromises);

            await deleteDoc(doc(db, "academy_modules", id));
            showNotification("Module and lessons deleted", "success");
            fetchAcademyData();
        } catch (err) {
            console.error(err);
            showNotification("Error deleting module", "info");
        }
    };

    const handleAddLesson = async () => {
        if (!newLessonModuleId || !newLessonTitle.trim() || !newLessonVideoId.trim()) return;

        let finalId = newLessonVideoId.trim();
        if (finalId.includes("youtube.com") || finalId.includes("youtu.be")) {
            try {
                if (finalId.includes("watch?v=")) {
                    finalId = finalId.split("v=")[1]?.split("&")[0] || finalId;
                } else if (finalId.includes("youtu.be/")) {
                    finalId = finalId.split("youtu.be/")[1]?.split("?")[0] || finalId;
                } else if (finalId.includes("shorts/")) {
                    finalId = finalId.split("shorts/")[1]?.split("?")[0] || finalId;
                } else if (finalId.includes("live/")) {
                    finalId = finalId.split("live/")[1]?.split("?")[0] || finalId;
                }
            } catch (e) { }
        }

        try {
            await addDoc(collection(db, "academy_lessons"), {
                moduleId: newLessonModuleId,
                title: newLessonTitle.trim(),
                videoId: finalId,
                duration: newLessonDuration.trim() || "15:00",
                order: Date.now(),
                createdAt: serverTimestamp()
            });
            setNewLessonTitle("");
            setNewLessonVideoId("");
            setNewLessonDuration("");
            showNotification("Lesson uploaded to academy", "success");
            fetchAcademyData();
        } catch (err) {
            showNotification("Error uploading lesson", "info");
        }
    };

    const handleDeleteLesson = async (id: string) => {
        if (!window.confirm("Delete this lesson?")) return;
        try {
            await deleteDoc(doc(db, "academy_lessons", id));
            showNotification("Lesson removed", "success");
            fetchAcademyData();
        } catch (err) {
            showNotification("Error removing lesson", "info");
        }
    };

    const handleUpdateUserRole = async (userId: string, currentRole: string) => {
        const newRole = currentRole === 'premium' ? 'free' : 'premium';
        if (!window.confirm(`Change user access to ${newRole.toUpperCase()}?`)) return;

        try {
            await setDoc(doc(db, "users", userId), { role: newRole }, { merge: true });
            showNotification(`User access updated to ${newRole.toUpperCase()}`, "success");
            fetchDashboardData();
        } catch (err) {
            console.error("Error updating role:", err);
            showNotification("Error updating access", "info");
        }
    };

    const handleApprovePayment = async (request: any) => {
        if (!window.confirm(`Approve payment for ${request.userEmail}? This will grant ${request.tier} access.`)) return;

        setIsUpdating(true);
        try {
            await setDoc(doc(db, "users", request.userId), {
                role: 'premium',
                tier: request.tier,
                updatedAt: serverTimestamp()
            }, { merge: true });

            await setDoc(doc(db, "payment_requests", request.id), {
                status: 'approved',
                processedAt: serverTimestamp()
            }, { merge: true });

            showNotification(`Payment approved for ${request.userEmail}`, "success");
            fetchPaymentRequests();
            fetchDashboardData();
        } catch (err) {
            console.error("Error approving payment:", err);
            showNotification("Error approving payment", "info");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteUser = async (userId: string, userName: string) => {
        if (!window.confirm(`PERMANENTLY DELETE USER: ${userName}?\nThis action cannot be undone.`)) return;

        try {
            await deleteDoc(doc(db, "users", userId));
            showNotification(`User data for ${userName} purged`, "success");
            fetchDashboardData();
        } catch (err) {
            console.error("Error deleting user:", err);
            showNotification("Error deleting user record", "info");
        }
    };

    const handleRejectPayment = async (requestId: string) => {
        if (!window.confirm("Reject this payment request?")) return;

        try {
            await setDoc(doc(db, "payment_requests", requestId), {
                status: 'rejected',
                processedAt: serverTimestamp()
            }, { merge: true });
            showNotification("Payment request rejected", "info");
            fetchPaymentRequests();
        } catch (err) {
            console.error("Error rejecting payment:", err);
            showNotification("Error rejecting payment", "info");
        }
    };

    return (
        <div className="pt-20 min-h-screen bg-black text-white">
            <div className="pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative pt-12">
                {/* Real-time Notification Banner */}
                <AnimatePresence>
                    {notification && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                        >
                            <div className={`px-6 py-3 rounded-full border shadow-2xl backdrop-blur-xl flex items-center gap-3 ${notification.type === 'success'
                                ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                : 'bg-electric-blue/10 border-electric-blue/20 text-electric-blue'
                                }`}>
                                <Activity className="h-4 w-4 animate-pulse" />
                                <span className="text-xs font-black uppercase tracking-widest">{notification.message}</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div className="absolute inset-0 bg-purple-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
                            <Activity className="h-10 w-10 text-purple-500 relative z-10" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black uppercase tracking-tighter">Admin Terminal</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]"></span>
                                <p className="text-muted-silver text-[10px] uppercase tracking-widest font-bold opacity-60">System Override Active • Local Node: SF-V4</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <button
                            onClick={() => showNotification("Accessing core system configuration...")}
                            className="btn-outline flex items-center gap-2 text-[10px] font-black tracking-widest border-white/10 hover:bg-white/5"
                        >
                            <Settings className="h-4 w-4" />
                            SYSTEM CONFIG
                        </button>
                        <button
                            onClick={handleAddPipelineItem}
                            className="btn-primary flex items-center gap-2 text-[10px] font-black tracking-widest bg-white text-black hover:bg-white/90"
                        >
                            <Plus className="h-4 w-4" />
                            ADD CONTENT
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 text-[10px] font-black tracking-widest border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all uppercase rounded-lg"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    </div>
                </div>

                {/* Stats Header */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {[
                        { icon: <Users />, label: "Total Students", value: loadingData ? "..." : stats.total, color: "text-blue-500" },
                        { icon: <Zap />, label: "Paid Students", value: loadingData ? "..." : stats.premium, color: "text-purple-500" },
                        { icon: <BookOpen />, label: "Academy Lessons", value: stats.lessons, color: "text-emerald-500" },
                        { icon: <ShieldCheck />, label: "System Health", value: stats.health, color: "text-green-500" }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5 }}
                            className="glass-card p-6 border border-white/5 hover:border-white/10 transition-all relative group cursor-default"
                        >
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity className="h-12 w-12" />
                            </div>
                            <div className={`mb-4 ${stat.color}`}>{stat.icon}</div>
                            <p className="text-[10px] font-bold text-muted-silver uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                            <p className="text-2xl font-black">{stat.value}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Payment Requests Section */}
                <div className="glass-card p-8 border border-white/10 mb-12 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <CreditCard className="h-20 w-20" />
                    </div>

                    <div className="flex items-center justify-between mb-8">
                        <h3 className="font-bold flex items-center gap-3 uppercase tracking-widest text-sm text-yellow-500">
                            <CreditCard className="h-5 w-5" />
                            Pending Payment Requests
                        </h3>
                        <button onClick={fetchPaymentRequests} className="text-[10px] font-bold text-muted-silver hover:text-white transition-colors">
                            REFRESH REQUESTS
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {paymentRequests.length > 0 ? paymentRequests.map((request) => (
                            <motion.div
                                key={request.id}
                                whileHover={{ scale: 1.01 }}
                                className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all flex flex-col gap-4 relative overflow-hidden group"
                            >
                                <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500/20 group-hover:bg-yellow-500/40 transition-all"></div>

                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-yellow-500 mb-1">
                                            {request.tier} Tier Request
                                        </p>
                                        <p className="text-sm font-bold text-white group-hover:text-yellow-500 transition-colors">
                                            {request.userEmail}
                                        </p>
                                    </div>
                                    <div className={`px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest border ${request.status === 'pending' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500 animate-pulse' :
                                        request.status === 'approved' ? 'bg-green-500/10 border-green-500/20 text-green-500' :
                                            'bg-red-500/10 border-red-500/20 text-red-500'
                                        }`}>
                                        {request.status}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 py-3 border-y border-white/5">
                                    <div>
                                        <p className="text-[8px] font-bold text-muted-silver uppercase mb-1">Method</p>
                                        <p className="text-[10px] font-bold text-white uppercase">{request.method === 'crypto' ? request.asset : 'Bank Transfer'}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[8px] font-bold text-muted-silver uppercase mb-1">Submitted</p>
                                        <p className="text-[10px] font-medium text-white">
                                            {request.createdAt ? new Date(request.createdAt.seconds * 1000).toLocaleString() : 'Just now'}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[8px] font-bold text-muted-silver uppercase mb-2">Transaction Reference</p>
                                    <div className="flex items-center gap-2 p-2 rounded-lg bg-black/40 border border-white/5 group/ref">
                                        <code className="text-[10px] font-mono text-muted-silver truncate flex-1">
                                            {request.txHash}
                                        </code>
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(request.txHash);
                                                showNotification("Reference ID copied to clipboard", "success");
                                            }}
                                            className="p-1.5 hover:bg-white/10 rounded transition-all text-muted-silver hover:text-white"
                                            title="Copy Hash"
                                        >
                                            <Plus className="w-3 h-3 rotate-45" />
                                        </button>
                                    </div>
                                </div>

                                {request.status === 'pending' && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleRejectPayment(request.id)}
                                            className="p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                                            title="Reject Request"
                                        >
                                            <XCircle className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleApprovePayment(request)}
                                            className="flex-1 py-2.5 bg-yellow-600 hover:bg-yellow-500 text-black text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-yellow-600/10 hover:shadow-yellow-500/30"
                                        >
                                            VERIFY & APPROVE
                                        </button>
                                    </div>
                                )}
                            </motion.div>
                        )) : (
                            <div className="col-span-full py-12 text-center opacity-30 italic text-sm border-2 border-dashed border-white/5 rounded-2xl">
                                No pending payment requests detected in node.
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Announcement Manager */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Mentorship Requests Section */}
                        {/* Mentorship Request Inbox */}
                        <div className="glass-card p-8 border border-white/10 relative group overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-electric-blue shadow-[0_0_20px_#00E0FF] animate-pulse"></div>
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Users className="h-20 w-20" />
                            </div>

                            <div className="flex items-center justify-between mb-8">
                                <h3 className="font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-electric-blue">
                                    <MessageCircle className="h-5 w-5" />
                                    Mentorship Request Inbox
                                </h3>
                                <button onClick={fetchMentorshipRequests} className="text-[10px] font-bold text-muted-silver hover:text-white transition-colors">
                                    REFRESH INBOX
                                </button>
                            </div>

                            <div className="space-y-4">
                                {mentorshipRequests.length > 0 ? mentorshipRequests.map((request) => (
                                    <div key={request.id} className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group/req">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-electric-blue/10 border border-electric-blue/20 flex items-center justify-center">
                                                <User className="w-5 h-5 text-electric-blue" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white mb-0.5">{request.userEmail}</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9px] font-bold text-muted-silver/60 uppercase tracking-widest">
                                                        {request.createdAt ? new Date(request.createdAt.seconds * 1000).toLocaleString() : 'Just now'}
                                                    </span>
                                                    <span className="w-1 h-1 rounded-full bg-white/20"></span>
                                                    <span className="text-[9px] font-black text-electric-blue uppercase">
                                                        {request.tier || 'Institutional'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => {
                                                    window.location.href = `mailto:${request.userEmail}?subject=Mentorship Session Request - Perfect FX`;
                                                }}
                                                className="p-2 text-electric-blue hover:text-white transition-all opacity-0 group-hover/req:opacity-100"
                                                title="Send Direct Email"
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    navigator.clipboard.writeText(request.userEmail);
                                                    showNotification("Email copied to clipboard", "success");
                                                }}
                                                className="p-2 text-muted-silver hover:text-white transition-all opacity-0 group-hover/req:opacity-100"
                                                title="Copy Email"
                                            >
                                                <Mail className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteMentorshipRequest(request.id)}
                                                className="p-2 text-muted-silver hover:text-red-500 transition-all opacity-0 group-hover/req:opacity-100"
                                                title="Archive Request"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-2xl opacity-40">
                                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 mb-4">
                                            <MessageCircle className="w-6 h-6" />
                                        </div>
                                        <p className="text-sm italic">No mentorship requests pending.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Announcement Manager */}
                        <div className="glass-card p-8 border border-white/10 relative group overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 shadow-[0_0_20px_#A855F7] animate-pulse"></div>
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Zap className="h-20 w-20" />
                            </div>

                            <div className="flex items-center justify-between mb-8">
                                <h3 className="font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-purple-400">
                                    <Zap className="h-5 w-5" />
                                    Live Admin Update (Signals)
                                </h3>
                                {saveStatus === 'success' && (
                                    <div className="flex items-center gap-2 text-green-400 text-xs font-bold animate-fade-in">
                                        <CheckCircle className="h-4 w-4" />
                                        SYNCED TO NETWORK
                                    </div>
                                )}
                            </div>

                            <form onSubmit={handleUpdateSignal} className="space-y-6">
                                <div className="relative">
                                    <textarea
                                        value={signalMessage}
                                        onChange={(e) => setSignalMessage(e.target.value)}
                                        placeholder="Enter market signal or administrative announcement..."
                                        className="institutional-input w-full min-h-[150px] resize-none p-5 text-lg leading-relaxed bg-black/40 border-purple-500/20 focus:border-purple-500/50"
                                    />
                                    <div className="absolute bottom-4 right-4 text-[10px] font-bold text-muted-silver opacity-40 uppercase tracking-widest">
                                        {signalMessage.length} Characters
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isUpdating}
                                    className="btn-primary w-full md:w-auto px-10 py-4 flex items-center justify-center gap-3 bg-gradient-to-r from-purple-600 to-indigo-700 hover:scale-[1.02] shadow-purple-500/20"
                                >
                                    {isUpdating ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            TRANSMITTING...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-5 w-5" />
                                            UPDATE LIVE FEED
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        <div className="glass-card p-8 border border-white/10">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="font-bold flex items-center gap-2 uppercase tracking-widest text-sm">
                                    <BookOpen className="h-4 w-4 text-electric-blue" />
                                    Content Pipeline
                                </h3>
                                <button onClick={handleAddPipelineItem} className="text-[10px] font-bold text-electric-blue hover:text-white transition-colors">
                                    + NEW DRAFT
                                </button>
                            </div>
                            <div className="space-y-4">
                                {pipelineItems.length > 0 ? pipelineItems.map((content) => (
                                    <div key={content.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                                        <div>
                                            <p className="text-sm font-bold mb-1">{content.title}</p>
                                            <p className="text-[10px] text-muted-silver uppercase">
                                                {content.createdAt ? new Date(content.createdAt.seconds * 1000).toLocaleDateString() : content.date}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-full ${content.status === 'Published' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                content.status === 'Draft' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                                                    'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                                }`}>
                                                {content.status}
                                            </span>
                                            <button
                                                onClick={() => handleDeletePipelineItem(content.id)}
                                                className="p-2 text-muted-silver hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-6 opacity-40 italic text-xs">
                                        No content in pipeline
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mentorship Vault Manager */}
                        <div className="glass-card p-8 border border-white/10 relative group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Video className="h-20 w-20" />
                            </div>

                            <div className="flex items-center justify-between mb-8">
                                <h3 className="font-bold flex items-center gap-3 uppercase tracking-widest text-sm text-purple-400">
                                    <Video className="h-5 w-5" />
                                    Mentorship Vault Manager
                                </h3>
                            </div>

                            {/* Add Video Form */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                <div className="md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-2 block">YouTube URL or Video ID</label>
                                    <input
                                        type="text"
                                        value={newVideoId}
                                        onChange={(e) => setNewVideoId(e.target.value)}
                                        placeholder="https://www.youtube.com/watch?v=..."
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-2 block">Session Title</label>
                                    <input
                                        type="text"
                                        value={newVideoTitle}
                                        onChange={(e) => setNewVideoTitle(e.target.value)}
                                        placeholder="Order Flow Mastery..."
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-2 block">Category</label>
                                    <select
                                        value={newVideoCategory}
                                        onChange={(e) => setNewVideoCategory(e.target.value)}
                                        className="institutional-input w-full !py-3 !text-sm"
                                    >
                                        <option value="Foundations">Foundations</option>
                                        <option value="Advanced">Advanced</option>
                                        <option value="Psychology">Psychology</option>
                                        <option value="Live Sessions">Live Sessions</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-2 block">Description</label>
                                    <textarea
                                        value={newVideoDesc}
                                        onChange={(e) => setNewVideoDesc(e.target.value)}
                                        placeholder="Technical breakdown of market structure..."
                                        className="institutional-input w-full !py-3 !text-sm min-h-[80px] resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-2 block">Mentor</label>
                                    <input
                                        type="text"
                                        value={newVideoMentor}
                                        onChange={(e) => setNewVideoMentor(e.target.value)}
                                        placeholder="Senior Analyst..."
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-2 block">Duration</label>
                                    <input
                                        type="text"
                                        value={newVideoDuration}
                                        onChange={(e) => setNewVideoDuration(e.target.value)}
                                        placeholder="45:00"
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <button
                                        onClick={handlePostVideo}
                                        disabled={isUpdating || !newVideoId || !newVideoTitle}
                                        className="btn-primary w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white font-black uppercase tracking-widest text-xs hover:scale-[1.01] transition-all"
                                    >
                                        {isUpdating ? 'PROCESSING...' : 'PUBLISH SESSION TO VAULT'}
                                    </button>
                                </div>
                            </div>

                            {/* Recent Videos List */}
                            <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                                {mentorshipVault.length > 0 ? mentorshipVault.map((video) => (
                                    <div key={video.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 group hover:border-purple-500/30 transition-all">
                                        <div className="flex items-center gap-4 min-w-0">
                                            <div className="w-16 aspect-video rounded-lg overflow-hidden flex-shrink-0 relative">
                                                <img src={video.thumbnail} className="w-full h-full object-cover" alt="" />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                    <Play className="w-4 h-4 text-white fill-white" />
                                                </div>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold truncate">{video.title}</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[8px] font-black uppercase tracking-widest text-purple-400">{video.category}</span>
                                                    <span className="text-[8px] text-muted-silver opacity-50">•</span>
                                                    <span className="text-[8px] font-bold text-muted-silver uppercase">{video.duration}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteVideo(video.id)}
                                            className="p-3 text-muted-silver hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                )) : (
                                    <div className="text-center py-10 opacity-30 italic text-xs">
                                        Vault is currently empty
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Academy Curriculum Manager */}
                        <div className="glass-card p-8 border border-white/10 relative group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <BookOpen className="h-20 w-20" />
                            </div>

                            <h3 className="font-bold flex items-center gap-3 uppercase tracking-widest text-sm text-electric-blue mb-8">
                                <BookOpen className="h-5 w-5" />
                                Academy Curriculum Manager
                            </h3>

                            {/* Module Management */}
                            <div className="mb-10 p-4 bg-white/5 rounded-xl border border-white/5">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-4">Create New Module</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="text"
                                        value={newModuleTitle}
                                        onChange={(e) => setNewModuleTitle(e.target.value)}
                                        placeholder="Module Title (e.g., Foundations)"
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newModuleThumbnail}
                                            onChange={(e) => setNewModuleThumbnail(e.target.value)}
                                            placeholder="Thumbnail URL (Optional)"
                                            className="institutional-input w-full !py-3 !text-sm"
                                        />
                                        <button
                                            onClick={handleAddModule}
                                            className="px-6 bg-electric-blue text-white font-black rounded-lg hover:bg-white hover:text-electric-blue transition-all"
                                        >
                                            CREATE
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Lesson Management */}
                            <div className="mb-10 p-4 bg-white/5 rounded-xl border border-white/5">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-silver mb-4">Upload Lesson to Module</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <select
                                        value={newLessonModuleId}
                                        onChange={(e) => setNewLessonModuleId(e.target.value)}
                                        className="institutional-input w-full !py-3 !text-sm"
                                    >
                                        <option value="">Select Module...</option>
                                        {academyModules.map(mod => (
                                            <option key={mod.id} value={mod.id}>{mod.title}</option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        value={newLessonTitle}
                                        onChange={(e) => setNewLessonTitle(e.target.value)}
                                        placeholder="Lesson Title"
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={newLessonVideoId}
                                        onChange={(e) => setNewLessonVideoId(e.target.value)}
                                        placeholder="YouTube ID or URL"
                                        className="institutional-input w-full !py-3 !text-sm"
                                    />
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newLessonDuration}
                                            onChange={(e) => setNewLessonDuration(e.target.value)}
                                            placeholder="Duration (e.g., 20:00)"
                                            className="institutional-input w-full !py-3 !text-sm"
                                        />
                                        <button
                                            onClick={handleAddLesson}
                                            className="px-6 bg-purple-600 text-white font-black rounded-lg hover:bg-white hover:text-purple-600 transition-all"
                                        >
                                            UPLOAD
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Existing Curriculum List */}
                            <div className="space-y-6">
                                {academyModules.length > 0 ? academyModules.map(mod => {
                                    return (
                                        <div key={mod.id} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                                        <img src={mod.thumbnail} className="w-full h-full object-cover" alt="" />
                                                    </div>
                                                    <div>
                                                        <h5 className="font-bold text-white">{mod.title}</h5>
                                                        <p className="text-[8px] text-muted-silver uppercase tracking-widest">Module ID: {mod.id}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteModule(mod.id)}
                                                    className="p-2 text-muted-silver hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            {/* List Lessons for this Module */}
                                            <div className="space-y-2 ml-4 border-l border-white/10 pl-4">
                                                <p className="text-[10px] font-bold text-muted-silver uppercase mb-2">Lessons in this Module</p>
                                                {academyLessons.filter(l => l.moduleId === mod.id).map(lesson => (
                                                    <div key={lesson.id} className="flex items-center justify-between py-2 px-3 bg-white/5 rounded-lg border border-white/5 group/lesson">
                                                        <div className="flex items-center gap-2">
                                                            <Play className="w-3 h-3 text-purple-400" />
                                                            <span className="text-xs font-medium text-white/80">{lesson.title}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteLesson(lesson.id)}
                                                            className="p-1 opacity-0 group-hover/lesson:opacity-100 text-muted-silver hover:text-red-500 transition-all"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                ))}
                                                {academyLessons.filter(l => l.moduleId === mod.id).length === 0 && (
                                                    <div className="text-[10px] text-muted-silver opacity-50 italic">
                                                        No lessons in this module. Use the uploader above.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                }) : (
                                    <div className="text-center py-10 opacity-30 italic text-xs">
                                        No modules created yet
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Users Secondary Column */}
                    <div className="space-y-8">
                        <div className="glass-card p-8 border border-white/10 h-full relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-electric-blue/10 rounded-full blur-[80px] group-hover:bg-electric-blue/20 transition-all duration-700"></div>

                            <h3 className="font-bold mb-8 flex items-center justify-between uppercase tracking-widest text-sm text-electric-blue">
                                <span className="flex items-center gap-3">
                                    <Users className="h-5 w-5" />
                                    Elite Roster
                                </span>
                                <button onClick={fetchDashboardData} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                                    <Activity className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} />
                                </button>
                            </h3>
                            <div className="space-y-6">
                                {recentStudents.length > 0 ? recentStudents.map((student) => {
                                    const formatDate = (date: any) => {
                                        if (!date) return 'New';
                                        try {
                                            // Handle Firestore Timestamp
                                            if (typeof date === 'object' && date.seconds) {
                                                return new Date(date.seconds * 1000).toLocaleDateString();
                                            }
                                            // Handle JS Date object or ISO string
                                            const d = new Date(date);
                                            if (isNaN(d.getTime())) return 'New';
                                            return d.toLocaleDateString();
                                        } catch (e) {
                                            return 'New';
                                        }
                                    };

                                    return (
                                        <motion.div
                                            key={student.id}
                                            className="flex flex-col p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all gap-4 group"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center font-black text-xs ${student.role === 'premium'
                                                        ? 'bg-purple-500/20 border-purple-500/30 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.1)]'
                                                        : 'bg-white/5 border-white/10 text-white'
                                                        }`}>
                                                        {(student.displayName || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold group-hover:text-electric-blue transition-colors">
                                                            {student.displayName || 'Anonymous Trader'}
                                                        </p>
                                                        <p className="text-[10px] text-muted-silver/60 uppercase tracking-tighter">
                                                            Joined {formatDate(student.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-full border ${student.role === 'premium'
                                                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                                                        : 'bg-white/5 border-white/10 text-muted-silver'
                                                        }`}>
                                                        {student.role === 'premium' ? 'Premium' : 'Free'}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 pt-2 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                                                {student.role !== 'admin' && (
                                                    <button
                                                        onClick={() => handleUpdateUserRole(student.id, student.role)}
                                                        className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${student.role === 'premium'
                                                            ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20'
                                                            : 'bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white border border-green-500/20'
                                                            }`}
                                                    >
                                                        {student.role === 'premium' ? 'Revoke Access' : 'Grant Premium'}
                                                    </button>
                                                )}
                                                {student.role !== 'admin' && (
                                                    <button
                                                        onClick={() => handleDeleteUser(student.id, student.displayName || 'Anonymous')}
                                                        className="p-2 text-muted-silver hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all border border-transparent hover:border-red-500/20"
                                                        title="Delete User"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                }) : (
                                    <div className="text-center py-10 opacity-40">
                                        <Users className="h-10 w-10 mx-auto mb-3 opacity-20" />
                                        <p className="text-xs uppercase tracking-widest">No students detected in node</p>
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={fetchDashboardData}
                                className="w-full mt-10 py-3 text-[10px] font-black uppercase tracking-[0.3em] text-muted-silver hover:text-white border border-white/5 rounded-lg hover:bg-white/5 transition-all group-hover:border-electric-blue/30"
                            >
                                {loadingData ? 'Synchronizing...' : 'Refresh Remote Feed'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
