import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion';
import { Play, CheckCircle, Clock, BookOpen, TrendingUp, LogOut, Loader2, User, Video, Search, X, MessageCircle, Trash2, Users, Trophy, ThumbsUp, Award } from 'lucide-react';
import MentorshipVideo from '../components/MentorshipVideo';
import { useState, useEffect } from 'react';
import TradingTicker from '../components/TradingTicker';
import { useNavigate, Link } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc, onSnapshot, serverTimestamp, collection, query, orderBy, getDocs, addDoc, increment, limit, deleteDoc, where } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';



const CountUp = ({ value, suffix = "" }: { value: number, suffix?: string }) => {
    const count = useSpring(0, { stiffness: 100, damping: 30, restDelta: 0.001 });
    const rounded = useTransform(count, latest => Math.round(latest));
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        count.set(value);
    }, [value, count]);

    useEffect(() => {
        return rounded.on("change", (latest) => setDisplay(latest));
    }, [rounded]);

    return <>{display}{suffix}</>;
};

const Dashboard = () => {
    const [academyModules, setAcademyModules] = useState<any[]>([]);
    const [selectedModule, setSelectedModule] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState<'academy' | 'mentorship' | 'workstation' | 'tools' | 'community' | 'journal'>('academy');
    const [selectedVideo, setSelectedVideo] = useState<any | null>(null);

    const [activeCommunityTab, setActiveCommunityTab] = useState<'forum' | 'stories'>('forum');
    const [forumPosts, setForumPosts] = useState<any[]>([]);
    const [newQuestion, setNewQuestion] = useState("");
    const [newModule, setNewModule] = useState("General");
    const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
    const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
    const [postReplies, setPostReplies] = useState<{ [key: string]: any[] }>({});
    const { currentUser, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [pipelineItems, setPipelineItems] = useState<any[]>([]);
    const [loadingProgress, setLoadingProgress] = useState(true);

    const [mentorshipVault, setMentorshipVault] = useState<any[]>([]);

    // Automatic Admin Redirection - Commented out to allow admins to use dashboard
    /*
    useEffect(() => {
        if (!loadingProgress && isAdmin) {
            navigate('/admin');
        }
    }, [isAdmin, loadingProgress, navigate]);
    */

    // Risk Calculator State
    const [balance, setBalance] = useState('');
    const [risk, setRisk] = useState('');
    const [stopLoss, setStopLoss] = useState('');
    const [lotSize, setLotSize] = useState('0.00');

    // Risk Calculator Logic
    const calculatePositionSize = () => {
        const accBalance = parseFloat(balance);
        const riskPercent = parseFloat(risk);
        const slPips = parseFloat(stopLoss);

        if (isNaN(accBalance) || isNaN(riskPercent) || isNaN(slPips) || slPips === 0) {
            setLotSize('0.00');
            return;
        }

        // Amount to risk in dollars
        const riskAmount = accBalance * (riskPercent / 100);

        // Standard Lot = $10 per pip (approx for USD pairs)
        // Formula: Lot Size = Risk Amount / (Stop Loss * Pip Value)
        // Assuming Pip Value is $10 for Standard Lot
        const lots = riskAmount / (slPips * 10);

        setLotSize(lots.toFixed(2));
    };

    // Wealth Calculator State
    const [wealthInitial, setWealthInitial] = useState('');
    const [monthlyCont, setMonthlyCont] = useState('');
    const [growthRate, setGrowthRate] = useState('');
    const [years, setYears] = useState('');
    const [wealthResult, setWealthResult] = useState<{ total: string, profit: string } | null>(null);

    // Wealth Calculator Logic
    const calculateWealth = () => {
        const principal = parseFloat(wealthInitial) || 0;
        const monthly = parseFloat(monthlyCont) || 0;
        const rate = parseFloat(growthRate) || 0;
        const time = parseFloat(years) || 0;

        if (time === 0) return;

        const months = time * 12;
        const r = rate / 100 / 12; // Monthly rate

        let futureValue = 0;
        if (rate === 0) {
            futureValue = principal + (monthly * months);
        } else {
            const pow = Math.pow(1 + r, months);
            futureValue = principal * pow + (monthly * (pow - 1)) / r;
        }

        const totalInvested = principal + (monthly * months);
        const profit = futureValue - totalInvested;

        setWealthResult({
            total: futureValue.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            profit: profit.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
        });
    };



    // Academy Data State
    useEffect(() => {
        const fetchAcademy = async () => {
            try {
                const modulesSnap = await getDocs(query(collection(db, "academy_modules"), orderBy("order", "asc")));
                const lessonsSnap = await getDocs(query(collection(db, "academy_lessons"), orderBy("order", "asc")));

                const lessons = lessonsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const mods = modulesSnap.docs.map(doc => {
                    const moduleLessons = lessons.filter((l: any) => l.moduleId === doc.id);
                    return {
                        id: doc.id,
                        ...doc.data(),
                        videos: moduleLessons,
                        lessons: moduleLessons.length
                    };
                });

                setAcademyModules(mods);
            } catch (err) {
                console.error("Error fetching academy:", err);
            }
        };
        fetchAcademy();
    }, []);

    // User Progress State
    useEffect(() => {
        const fetchProgress = async () => {
            if (currentUser) {
                try {
                    const userDocRef = doc(db, "users", currentUser.uid);
                    const userDoc = await getDoc(userDocRef);
                    if (userDoc.exists()) {
                        const data = userDoc.data();
                        setCompletedLessons(data.completedLessons || []);
                    }
                } catch (error) {
                    console.error("Error fetching progress:", error);
                } finally {
                    setLoadingProgress(false);
                }
            } else {
                setLoadingProgress(false);
            }
        };
        fetchProgress();
    }, [currentUser]);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    const toggleLessonCompletion = async (e: React.MouseEvent, lessonId: string) => {
        e.stopPropagation();
        if (!currentUser) return;

        let newCompleted = [...completedLessons];
        if (newCompleted.includes(lessonId)) {
            newCompleted = newCompleted.filter(id => id !== lessonId);
        } else {
            newCompleted.push(lessonId);
        }

        setCompletedLessons(newCompleted);

        try {
            const userDocRef = doc(db, "users", currentUser.uid);
            await updateDoc(userDocRef, {
                completedLessons: newCompleted
            });
        } catch (error) {
            console.error("Error updating progress:", error);
        }
    };

    // Forum State (Real-time)
    useEffect(() => {
        if (activeTab !== 'community') return;

        const unsubscribe = onSnapshot(
            query(collection(db, "forum_posts"), orderBy("createdAt", "desc"), limit(30)),
            (snapshot) => {
                const posts = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setForumPosts(posts);
            },
            (err) => {
                console.error("Forum real-time fetch failed:", err);
            }
        );

        return () => unsubscribe();
    }, [activeTab]);

    const handlePostQuestion = async (question: string, module: string) => {
        if (!currentUser || !question.trim()) return;

        try {
            await addDoc(collection(db, "forum_posts"), {
                author: currentUser.displayName || 'Anonymous',
                authorId: currentUser.uid,
                module: module || 'General',
                question: question.trim(),
                upvotes: 0,
                upvoters: [], // Track who upvoted to prevent duplicates
                answers: 0,
                createdAt: serverTimestamp(),
            });
            // onSnapshot will handle the state update
        } catch (err) {
            console.error("Error posting question:", err);
        }
    };

    const handleUpvotePost = async (postId: string) => {
        if (!currentUser) return;
        try {
            const postRef = doc(db, "forum_posts", postId);
            await updateDoc(postRef, {
                upvotes: increment(1)
            });
            // onSnapshot will handle the state update
        } catch (err) {
            console.error("Error upvoting:", err);
        }
    };

    const handleDeleteForumPost = async (post: any) => {
        if (!currentUser) return;
        const isAuthor = post.authorId === currentUser.uid;
        if (!isAdmin && !isAuthor) return;

        try {
            await deleteDoc(doc(db, "forum_posts", post.id));
        } catch (err) {
            console.error("Error deleting post:", err);
        }
    };

    // Forum Replies Listener
    useEffect(() => {
        if (!expandedPostId) return;

        const unsubscribe = onSnapshot(
            query(collection(db, "forum_replies"), where("postId", "==", expandedPostId), orderBy("createdAt", "asc")),
            (snapshot) => {
                const replies = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setPostReplies(prev => ({ ...prev, [expandedPostId]: replies }));
            }
        );

        return () => unsubscribe();
    }, [expandedPostId]);

    const handlePostReply = async (postId: string) => {
        const text = replyText[postId];
        if (!currentUser || !text?.trim()) return;

        try {
            await addDoc(collection(db, "forum_replies"), {
                postId,
                author: currentUser.displayName || 'Anonymous',
                authorId: currentUser.uid,
                text: text.trim(),
                createdAt: serverTimestamp(),
            });

            // Update answer count on post
            const postRef = doc(db, "forum_posts", postId);
            await updateDoc(postRef, {
                answers: increment(1)
            });

            setReplyText(prev => ({ ...prev, [postId]: '' }));
        } catch (err) {
            console.error("Error posting reply:", err);
        }
    };

    const handleDeleteReply = async (reply: any) => {
        if (!currentUser) return;
        const isAuthor = reply.authorId === currentUser.uid;
        if (!isAdmin && !isAuthor) return;

        try {
            await deleteDoc(doc(db, "forum_replies", reply.id));

            // Decrement answer count
            const postRef = doc(db, "forum_posts", reply.postId);
            await updateDoc(postRef, {
                answers: increment(-1)
            });
        } catch (err) {
            console.error("Error deleting reply:", err);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => setLoadingProgress(false), 2000);
        return () => clearTimeout(timer);
    }, []);

    // Academy Stats
    const allLessonIds = academyModules.flatMap(m => (m.videos || []).map((v: any) => v.id));
    const totalLessons = allLessonIds.length;
    const actualCompletedLessons = completedLessons.filter(id => allLessonIds.includes(id));
    const completedCount = actualCompletedLessons.length;
    const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    const currentModule = academyModules.find((m: any) => {
        const completedInModule = (m.videos || []).filter((v: any) => completedLessons.includes(v.id)).length;
        const totalInModule = (m.videos?.length || 0);
        return totalInModule > 0 && completedInModule < totalInModule;
    });
    const currentModuleDisplay = currentModule ? currentModule.title : (academyModules.length > 0 ? "All Complete" : "No Content");

    // Announcement Logic
    const [adminSignal, setAdminSignal] = useState<string>("Initializing secure feed...");
    const [signalTimestamp, setSignalTimestamp] = useState<string>("Feb 7");

    useEffect(() => {
        const unsubscribe = onSnapshot(doc(db, "site_data", "announcement"), (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setAdminSignal(data.message);
                if (data.updatedAt) {
                    const date = data.updatedAt.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt);
                    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
                    setSignalTimestamp(date.toLocaleDateString('en-US', options));
                }
            }
        });
        return () => unsubscribe();
    }, [isAdmin]);

    // Mentorship State

    useEffect(() => {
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
        fetchVideos();
    }, []);

    // Pipeline State
    useEffect(() => {
        const fetchPipeline = async () => {
            try {
                const q = query(collection(db, "content_pipeline"), orderBy("createdAt", "desc"));
                const querySnapshot = await getDocs(q);
                const items: any[] = [];
                querySnapshot.forEach((doc) => {
                    items.push({ id: doc.id, ...doc.data() });
                });
                setPipelineItems(items);
            } catch (err) {
                console.error("Pipeline fetch failed:", err);
            }
        };
        fetchPipeline();
    }, []);

    // Journal State & Logic
    const [journalEntries, setJournalEntries] = useState<any[]>([]);
    const [isJournalLoading, setIsJournalLoading] = useState(false);
    const [newTrade, setNewTrade] = useState({
        pair: 'XAUUSD',
        type: 'buy',
        entry: '',
        sl: '',
        tp: '',
        outcome: 'open',
        notes: ''
    });

    useEffect(() => {
        if (!currentUser || activeTab !== 'journal') return;

        const unsubscribe = onSnapshot(
            query(
                collection(db, "trading_journals"),
                where("userId", "==", currentUser.uid)
            ),
            (snapshot) => {
                const entries = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })).sort((a: any, b: any) => {
                    const timeA = a.createdAt?.seconds || 0;
                    const timeB = b.createdAt?.seconds || 0;
                    return timeB - timeA;
                });
                setJournalEntries(entries);
            },
            (err) => {
                console.error("Journal fetch error:", err);
            }
        );

        return () => unsubscribe();
    }, [currentUser, activeTab]);

    const handleAddTrade = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Submit button clicked", newTrade);
        if (!currentUser) return;
        if (!newTrade.entry || isNaN(parseFloat(newTrade.entry))) return;

        setIsJournalLoading(true);
        try {
            const docRef = await addDoc(collection(db, "trading_journals"), {
                userId: currentUser.uid,
                ...newTrade,
                entry: parseFloat(newTrade.entry),
                sl: parseFloat(newTrade.sl) || 0,
                tp: parseFloat(newTrade.tp) || 0,
                createdAt: serverTimestamp()
            });
            console.log("Trade saved with ID:", docRef.id);
            setNewTrade({
                pair: 'XAUUSD',
                type: 'buy',
                entry: '',
                sl: '',
                tp: '',
                outcome: 'open',
                notes: ''
            });
        } catch (err: any) {
            console.error("Add trade error:", err);
        } finally {
            setIsJournalLoading(false);
        }
    };

    const handleDeleteTrade = async (id: string) => {
        try {
            await deleteDoc(doc(db, "trading_journals", id));
        } catch (err) {
            console.error("Delete trade error:", err);
        }
    };

    const handleUpdateOutcome = async (id: string, outcome: string) => {
        try {
            await updateDoc(doc(db, "trading_journals", id), { outcome });
        } catch (err) {
            console.error("Update outcome error:", err);
        }
    };

    // Calculate Journal Stats
    const totalJournalTrades = journalEntries.filter(t => t.outcome !== 'open' && t.outcome !== 'breakeven').length;
    const winRate = totalJournalTrades > 0
        ? Math.round((journalEntries.filter(t => t.outcome === 'tp').length / totalJournalTrades) * 100)
        : 0;

    const totalJournalProfit = journalEntries.reduce((acc, t) => {
        if (t.outcome === 'tp') return acc + 1;
        if (t.outcome === 'sl') return acc - 1;
        return acc;
    }, 0);

    const displayName = currentUser?.displayName?.split(' ')[0] || 'Trader';

    if (loadingProgress) {
        return (
            <div className="min-h-screen bg-obsidian flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-electric-blue animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white pt-20 relative overflow-hidden">
            {/* Background Atmosphere */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                        x: [0, 50, 0],
                        y: [0, 30, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-electric-blue/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.2, 0.4, 0.2],
                        x: [0, -40, 0],
                        y: [0, -60, 0]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px]"
                />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6"
                >
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                            className="text-4xl md:text-5xl font-black mb-4 uppercase tracking-tight"
                        >
                            Welcome Back, {displayName}
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4, duration: 0.5 }}
                            className="text-muted-silver text-lg"
                        >
                            Continue your journey to institutional mastery
                        </motion.p>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link
                            to="/profile"
                            className="btn-outline flex items-center gap-2 text-[10px] px-5 py-3 border-electric-blue/30 text-electric-blue hover:bg-electric-blue/10 hover:border-electric-blue/50 group/btn transition-all"
                        >
                            <User className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />
                            PROFILE
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="btn-outline flex items-center gap-2 text-[10px] px-5 py-3 border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50 group/btn transition-all"
                        >
                            <LogOut className="w-4 h-4 group-hover/btn:-translate-x-1 transition-transform" />
                            SIGN OUT
                        </button>
                    </div>
                </motion.div>

                {/* Tab Navigation */}
                <div className="flex border-b border-white/10 mb-8 overflow-x-auto no-scrollbar">
                    {[
                        { id: 'academy', label: 'Academy', icon: null, color: 'text-electric-blue', borderColor: 'bg-electric-blue' },
                        { id: 'mentorship', label: 'MENTORSHIP', icon: Video, color: 'text-purple-400', borderColor: 'bg-purple-400' },
                        { id: 'workstation', label: 'Workstation', icon: null, color: 'text-electric-blue', borderColor: 'bg-electric-blue' },
                        { id: 'tools', label: 'Calculator Tools', icon: null, color: 'text-electric-blue', borderColor: 'bg-electric-blue' },
                        { id: 'community', label: 'COMMUNITY', icon: Users, color: 'text-green-400', borderColor: 'bg-green-400' },
                        { id: 'journal', label: 'JOURNAL', icon: BookOpen, color: 'text-blue-400', borderColor: 'bg-blue-400' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            //@ts-ignore
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-8 py-4 text-sm font-bold uppercase tracking-widest transition-all relative flex-shrink-0 group ${activeTab === tab.id ? tab.color : 'text-muted-silver hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2 relative z-10 transition-transform group-active:scale-95">
                                {tab.icon && <tab.icon className="w-4 h-4" />}
                                {tab.label}
                            </span>
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeTab"
                                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab.borderColor} shadow-[0_0_15px_-2px_currentColor]`}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <div className="absolute inset-0 bg-white/0 group-hover:bg-white/[0.02] transition-colors" />
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="min-h-[600px] relative">
                    <AnimatePresence mode="wait">
                        {activeTab === 'academy' && (
                            <motion.div
                                key="academy"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                            >
                                {/* Stats Overview */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                                    {[
                                        { label: "Total Progress", value: progressPercentage, suffix: "%", icon: TrendingUp, color: "text-electric-blue" },
                                        { label: "Completed Lessons", value: completedCount, suffix: `/${totalLessons}`, icon: CheckCircle, color: "text-green-400" },
                                        { label: "Hours Content", value: 5.5, suffix: "h", icon: Clock, color: "text-purple-400" },
                                        { label: "Current Module", value: currentModuleDisplay, icon: BookOpen, color: "text-yellow-400" },
                                    ].map((stat, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
                                            whileHover={{ y: -5, scale: 1.02, backgroundColor: "rgba(255,255,255,0.03)" }}
                                            className="feature-card p-6 cursor-default border border-white/5 relative overflow-hidden group"
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                                <stat.icon className="w-16 h-16" />
                                            </div>
                                            <stat.icon className={`w-8 h-8 ${stat.color} mb-4 relative z-10`} />
                                            <div className="text-3xl font-black mb-2 relative z-10">
                                                {typeof stat.value === 'number' ? (
                                                    <CountUp value={stat.value} suffix={stat.suffix} />
                                                ) : (
                                                    stat.value
                                                )}
                                            </div>
                                            <div className="text-sm text-muted-silver uppercase tracking-wider relative z-10">{stat.label}</div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Course Modules */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-2xl font-bold uppercase tracking-tight">Course Curriculum</h2>

                                        {/* Inline Search */}
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.3 }}
                                            className="relative"
                                        >
                                            <div className="relative w-72">
                                                <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                                                    <Search className={`w-4 h-4 transition-colors ${searchQuery ? 'text-electric-blue' : 'text-muted-silver'}`} />
                                                </div>
                                                <input
                                                    type="text"
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    placeholder="Search lessons, modules..."
                                                    className="w-full pl-9 pr-9 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-muted-silver focus:outline-none focus:border-electric-blue/50 focus:bg-white/[0.05] transition-all duration-300 text-sm font-medium"
                                                />
                                                {searchQuery && (
                                                    <button
                                                        onClick={() => setSearchQuery("")}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-white/10 rounded transition-colors group"
                                                    >
                                                        <X className="w-3 h-3 text-muted-silver group-hover:text-white" />
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    </div>
                                    {academyModules.filter((module: any) => {
                                        if (!searchQuery) return true;
                                        const query = searchQuery.toLowerCase();
                                        const moduleMatch = module.title.toLowerCase().includes(query);
                                        const lessonMatch = (module.videos || []).some((v: any) => v.title.toLowerCase().includes(query));
                                        return moduleMatch || lessonMatch;
                                    }).map((module: any, idx: number) => {
                                        const moduleCompletedCount = (module.videos || []).filter((v: any) => completedLessons.includes(v.id)).length;
                                        const moduleProgress = Math.round((moduleCompletedCount / (module.videos?.length || 1)) * 100) || 0;

                                        return (
                                            <motion.div
                                                key={module.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.3 + (idx * 0.1) }}
                                                className="feature-card overflow-hidden group hover:border-electric-blue/30 transition-all duration-500"
                                            >
                                                <div className="flex flex-col md:flex-row gap-6 p-6">
                                                    <div className="relative w-full md:w-64 h-40 rounded-xl overflow-hidden flex-shrink-0 group-hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all duration-500">
                                                        <img src={module.thumbnail} alt={module.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                                        {moduleProgress === 100 && (
                                                            <div className="absolute top-3 right-3 bg-green-500 rounded-full p-1 shadow-lg shadow-green-500/50">
                                                                <CheckCircle className="w-5 h-5 text-white" />
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                                                    </div>
                                                    <div className="flex-grow">
                                                        <div className="flex items-start justify-between mb-4">
                                                            <div>
                                                                <h3 className="text-2xl font-bold mb-2 group-hover:text-electric-blue transition-colors">{module.title}</h3>
                                                                <div className="flex items-center gap-4 text-sm text-muted-silver">
                                                                    <span className="flex items-center gap-1.5"><Play className="w-3 h-3" /> {module.lessons || 0} Lessons</span>
                                                                    <span>•</span>
                                                                    <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {module.duration}</span>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => setSelectedModule(selectedModule === module.id ? null : module.id)}
                                                                className={`btn-primary text-sm px-6 py-2 transition-all duration-300 ${selectedModule === module.id ? 'bg-white/10 text-white border-white/20' : ''}`}
                                                            >
                                                                {selectedModule === module.id ? 'Hide Lessons' : 'View Lessons'}
                                                            </button>
                                                        </div>
                                                        <div className="mb-4">
                                                            <div className="flex items-center justify-between text-sm mb-2">
                                                                <span className="text-muted-silver uppercase text-[10px] font-bold tracking-widest">Progress Level</span>
                                                                <span className="text-electric-blue font-black tracking-tighter">{moduleProgress}%</span>
                                                            </div>
                                                            <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                                <motion.div
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${moduleProgress}%` }}
                                                                    transition={{ duration: 1.5, ease: "circOut" }}
                                                                    className="h-full bg-gradient-to-r from-electric-blue via-blue-400 to-purple-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                                                />
                                                            </div>
                                                        </div>

                                                        <AnimatePresence>
                                                            {selectedModule === module.id && (
                                                                <motion.div
                                                                    initial={{ height: 0, opacity: 0 }}
                                                                    animate={{ height: "auto", opacity: 1 }}
                                                                    exit={{ height: 0, opacity: 0 }}
                                                                    transition={{ duration: 0.4, ease: "easeInOut" }}
                                                                    className="overflow-hidden"
                                                                >
                                                                    <div className="space-y-2 mt-6 pt-6 border-t border-white/10">
                                                                        {(module.videos || []).filter((video: any) => {
                                                                            if (!searchQuery) return true;
                                                                            return video.title.toLowerCase().includes(searchQuery.toLowerCase());
                                                                        }).map((video: any, vIdx: number) => {
                                                                            const isCompleted = completedLessons.includes(video.id);
                                                                            const isMatch = searchQuery && video.title.toLowerCase().includes(searchQuery.toLowerCase());
                                                                            return (
                                                                                <motion.div
                                                                                    key={video.id}
                                                                                    initial={{ opacity: 0, x: -10 }}
                                                                                    animate={{ opacity: 1, x: 0 }}
                                                                                    transition={{ delay: vIdx * 0.05 }}
                                                                                    onClick={() => setSelectedVideo(video)}
                                                                                    className={`flex items-center justify-between p-4 rounded-lg transition-all cursor-pointer group/lesson active:scale-[0.99] relative overflow-hidden ${isMatch
                                                                                        ? 'bg-electric-blue/10 border border-electric-blue/50'
                                                                                        : 'bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10'
                                                                                        }`}
                                                                                >
                                                                                    {isMatch && (
                                                                                        <div className="absolute top-2 right-2 z-20">
                                                                                            <div className="bg-electric-blue/30 border border-electric-blue/50 px-2 py-0.5 rounded-full">
                                                                                                <span className="text-[8px] font-black uppercase tracking-widest text-electric-blue">Match</span>
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                                    <div className="flex items-center gap-4">
                                                                                        <div className="relative">
                                                                                            {isCompleted ?
                                                                                                <CheckCircle className="w-5 h-5 text-green-400" /> :
                                                                                                <Play className="w-5 h-5 text-electric-blue group-hover/lesson:scale-110 transition-transform" />
                                                                                            }
                                                                                            {!isCompleted && <div className="absolute inset-0 bg-electric-blue blur-md opacity-20 animate-pulse"></div>}
                                                                                        </div>
                                                                                        <div>
                                                                                            <div className={`font-semibold text-sm transition-colors ${isCompleted ? 'text-white/50 line-through decoration-white/30' : 'group-hover/lesson:text-electric-blue'}`}>{video.title}</div>
                                                                                            <div className="text-xs text-muted-silver">{video.duration}</div>
                                                                                        </div>
                                                                                    </div>
                                                                                    <button
                                                                                        onClick={(e) => toggleLessonCompletion(e, video.id)}
                                                                                        className={`text-[10px] font-bold uppercase tracking-widest transition-all px-3 py-1.5 rounded-lg border z-20 ${isCompleted
                                                                                            ? 'bg-green-500/10 border-green-500/20 text-green-400 opacity-100'
                                                                                            : 'bg-white/5 border-white/10 text-muted-silver hover:bg-white/10 hover:border-white/20 group-hover/lesson:opacity-100 opacity-0'}`}
                                                                                    >
                                                                                        {isCompleted ? 'Completed' : 'Mark as Done'}
                                                                                    </button>
                                                                                </motion.div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Content Pipeline / Roadmap */}
                                {pipelineItems.length > 0 && (
                                    <div className="mt-16 bg-white/[0.02] border border-white/5 rounded-2xl p-8 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-electric-blue/5 rounded-full blur-[100px] group-hover:bg-electric-blue/10 transition-all duration-700"></div>
                                        <div className="relative z-10">
                                            <div className="flex items-center justify-between mb-8">
                                                <div>
                                                    <h2 className="text-xl font-black uppercase tracking-widest text-white">Academy Roadmap</h2>
                                                    <p className="text-xs text-muted-silver mt-1 uppercase tracking-widest opacity-60 font-bold">New instructional content entering the pipeline</p>
                                                </div>
                                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-electric-blue/10 border border-electric-blue/20">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-electric-blue animate-pulse"></div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-electric-blue">Syncing Real-time</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {pipelineItems.map((item, i) => (
                                                    <motion.div
                                                        key={item.id}
                                                        initial={{ opacity: 0, y: 20 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: i * 0.1 }}
                                                        className="bg-black/40 border border-white/5 p-5 rounded-xl hover:border-electric-blue/30 transition-all group/item"
                                                    >
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-black text-[10px] text-muted-silver group-hover/item:bg-electric-blue/10 group-hover/item:text-electric-blue transition-colors">
                                                                R{i + 1}
                                                            </div>
                                                            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md border ${item.status === 'Published'
                                                                ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                                                : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                                                                }`}>
                                                                {item.status === 'Published' ? 'RELEASED' : 'COMING SOON'}
                                                            </span>
                                                        </div>
                                                        <h4 className="text-sm font-bold text-white group-hover/item:text-electric-blue transition-colors mb-2 line-clamp-1">{item.title}</h4>
                                                        <p className="text-[9px] text-muted-silver uppercase tracking-widest font-bold opacity-60">Phase: Advanced Curriculum</p>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'mentorship' && (
                            <motion.div
                                key="mentorship"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                            >
                                <MentorshipVideo videos={mentorshipVault} />
                            </motion.div>
                        )}

                        {activeTab === 'workstation' && (
                            <motion.div
                                key="workstation"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.4 }}
                                className="space-y-8"
                            >
                                {/* Trading Ticker - Workstation Core */}
                                <div className="rounded-xl overflow-hidden border border-white/5 bg-black/40">
                                    <TradingTicker />
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Left Column - Trading Chart */}
                                    <div className="lg:col-span-2 space-y-6">
                                        <div className="glass-card rounded-2xl overflow-hidden border border-white/10 h-[700px] relative group container-chart shadow-2xl shadow-black">
                                            <div className="absolute inset-0 bg-gradient-to-br from-electric-blue/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                                            <div className="w-full h-full bg-[#131722] flex items-center justify-center relative z-10">
                                                <iframe
                                                    scrolling="no"
                                                    allowTransparency={true}
                                                    frameBorder="0"
                                                    sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
                                                    src="https://s.tradingview.com/embed-widget/advanced-chart/?locale=en#%7B%22autosize%22%3Atrue%2C%22symbol%22%3A%22OANDA%3AXAUUSD%22%2C%22interval%22%3A%22D%22%2C%22timezone%22%3A%22Etc%2FUTC%22%2C%22theme%22%3A%22dark%22%2C%22style%22%3A%221%22%2C%22locale%22%3A%22en%22%2C%22enable_publishing%22%3Afalse%2C%22hide_side_toolbar%22%3Afalse%2C%22allow_symbol_change%22%3Atrue%2C%22calendar%22%3Afalse%2C%22support_host%3A%22https%3A%2F%2Fwww.tradingview.com%22%7D"
                                                    style={{ width: "100%", height: "100%" }}
                                                ></iframe>
                                                {/* Overlay to block external link clicks on logo */}
                                                <div className="absolute bottom-0 left-0 w-[300px] h-[70px] z-[100] bg-transparent pointer-events-auto cursor-default"></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column - News & Updates */}
                                    <div className="space-y-6 h-[700px] flex flex-col">
                                        {/* Admin Updates (Pinned) */}
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.2 }}
                                            className="bg-purple-500/10 rounded-lg p-4 border border-purple-500/20 relative overflow-hidden group/admin"
                                        >
                                            <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 shadow-[0_0_10px_#A855F7] animate-pulse"></div>
                                            <h3 className="font-bold uppercase tracking-widest mb-2 flex items-center gap-2 text-xs text-purple-400">
                                                <BookOpen className="w-4 h-4" />
                                                Admin Updates
                                            </h3>
                                            <div className="text-sm italic text-white/80 group-hover:text-white transition-colors">"{adminSignal}"</div>
                                            <div className="text-[10px] text-right text-purple-300 mt-1 uppercase font-bold tracking-tighter">{signalTimestamp} - Admin Access</div>
                                        </motion.div>

                                        {/* Economic Calendar (Forex Factory Style) */}
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.98 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.4 }}
                                            className="flex-grow rounded-lg overflow-hidden border border-white/10 relative bg-[#131722] shadow-2xl"
                                        >
                                            <div className="absolute top-0 left-0 right-0 bg-[#131722] z-10 p-2 border-b border-white/5 flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-electric-blue shadow-[0_0_8px_#3B82F6] animate-pulse"></div>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-silver">Live Activity</span>
                                            </div>
                                            <div className="w-full h-full pt-8 relative">
                                                <iframe
                                                    scrolling="no"
                                                    allowTransparency={true}
                                                    frameBorder="0"
                                                    sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
                                                    src="https://s.tradingview.com/embed-widget/events/?locale=en#%7B%22colorTheme%22%3A%22dark%22%2C%22isTransparent%22%3Afalse%2C%22width%22%3A%22100%25%22%2C%22height%22%3A%22100%25%22%2C%22locale%22%3A%22en%22%2C%22importanceFilter%22%3A%22-1%2C0%2C1%22%2C%22currencyFilter%22%3A%22USD%2CEUR%2CGBP%2CJPY%2CAUD%2CCAD%2CCHF%2CNZD%22%7D"
                                                    style={{ width: "100%", height: "100%", backgroundColor: "#131722" }}
                                                ></iframe>
                                                {/* Logo blocker for Calendar */}
                                                <div className="absolute bottom-0 left-0 w-full h-14 bg-transparent z-[100] pointer-events-auto cursor-default"></div>
                                            </div>
                                        </motion.div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'tools' && (
                            <motion.div
                                key="tools"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.4 }}
                                className="grid grid-cols-1 md:grid-cols-2 gap-8"
                            >
                                {/* Position Size Calculator */}
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="glass-card p-8 border border-white/10 relative overflow-hidden group"
                                >
                                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-30 transition-opacity duration-500">
                                        <TrendingUp className="w-24 h-24 text-electric-blue" />
                                    </div>
                                    <h3 className="font-bold uppercase tracking-widest mb-8 flex items-center gap-2 text-xl text-electric-blue">
                                        <div className="w-3 h-3 rounded-full bg-electric-blue animate-pulse shadow-[0_0_10px_#3B82F6]"></div>
                                        Position Size
                                    </h3>

                                    <div className="space-y-6 relative z-10">
                                        <div>
                                            <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">Account Balance ($)</label>
                                            <input
                                                type="number"
                                                value={balance}
                                                onChange={(e) => setBalance(e.target.value)}
                                                placeholder="10000"
                                                className="institutional-input w-full"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">Risk (%)</label>
                                                <input
                                                    type="number"
                                                    value={risk}
                                                    onChange={(e) => setRisk(e.target.value)}
                                                    placeholder="1.0"
                                                    className="institutional-input w-full"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">SL (Pips)</label>
                                                <input
                                                    type="number"
                                                    value={stopLoss}
                                                    onChange={(e) => setStopLoss(e.target.value)}
                                                    placeholder="10"
                                                    className="institutional-input w-full"
                                                />
                                            </div>
                                        </div>
                                        <motion.button
                                            whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(59,130,246,0.3)" }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={calculatePositionSize}
                                            className="btn-primary w-full py-4 text-sm font-black uppercase tracking-widest"
                                        >
                                            Calculate Lot Size
                                        </motion.button>
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="pt-6 mt-4 border-t border-white/5 text-center bg-white/5 rounded-xl p-6 shadow-inner"
                                        >
                                            <div className="text-[10px] text-muted-silver uppercase font-bold tracking-widest mb-2">Recommended Setup</div>
                                            <div className="text-6xl font-black text-electric-blue font-mono tracking-tighter drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]">{lotSize}</div>
                                            <div className="text-[8px] text-muted-silver uppercase mt-2">Volume based on standard pricing</div>
                                        </motion.div>
                                    </div>
                                </motion.div>

                                {/* Wealth Calculator */}
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="glass-card p-8 border border-white/10 relative overflow-hidden group border-green-500/5 group-hover:border-green-500/20"
                                >
                                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-30 transition-opacity duration-500">
                                        <TrendingUp className="w-24 h-24 text-green-400" />
                                    </div>
                                    <h3 className="font-bold uppercase tracking-widest mb-8 flex items-center gap-2 text-xl text-green-400">
                                        <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse shadow-[0_0_10px_#4ADE80]"></div>
                                        Compounding
                                    </h3>

                                    <div className="space-y-6 relative z-10">
                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">Initial ($)</label>
                                                <input
                                                    type="number"
                                                    value={wealthInitial}
                                                    onChange={(e) => setWealthInitial(e.target.value)}
                                                    placeholder="5000"
                                                    className="institutional-input w-full focus:border-green-400"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">Monthly ($)</label>
                                                <input
                                                    type="number"
                                                    value={monthlyCont}
                                                    onChange={(e) => setMonthlyCont(e.target.value)}
                                                    placeholder="500"
                                                    className="institutional-input w-full focus:border-green-400"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">Growth (%)</label>
                                                <input
                                                    type="number"
                                                    value={growthRate}
                                                    onChange={(e) => setGrowthRate(e.target.value)}
                                                    placeholder="8"
                                                    className="institutional-input w-full focus:border-green-400"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-muted-silver uppercase mb-2 block tracking-widest">Years</label>
                                                <input
                                                    type="number"
                                                    value={years}
                                                    onChange={(e) => setYears(e.target.value)}
                                                    placeholder="5"
                                                    className="institutional-input w-full focus:border-green-400"
                                                />
                                            </div>
                                        </div>
                                        <motion.button
                                            whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(74,222,128,0.2)" }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={calculateWealth}
                                            className="w-full py-4 bg-gradient-to-r from-green-400 to-emerald-600 hover:shadow-green-500/20 text-black text-sm font-black uppercase rounded-lg transition-all"
                                        >
                                            Simulate Result
                                        </motion.button>
                                        <AnimatePresence mode="wait">
                                            {wealthResult ? (
                                                <motion.div
                                                    key="result"
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="pt-6 mt-4 border-t border-white/5 text-center bg-white/10 rounded-xl p-6"
                                                >
                                                    <div className="text-[10px] text-muted-silver uppercase font-bold tracking-widest mb-1">Projected Total</div>
                                                    <div className="text-4xl font-black text-white mb-2 font-mono drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{wealthResult.total}</div>
                                                    <div className="text-[10px] text-green-400 uppercase font-black tracking-widest">Profit Potential: {wealthResult.profit}</div>
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    key="empty"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="pt-6 mt-4 border-t border-white/5 text-center p-6 opacity-30 italic text-sm"
                                                >
                                                    Enter data to visualize growth
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}



                        {/* Community Tab */}
                        {activeTab === 'community' && (
                            <motion.div
                                key="community"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                className="space-y-8"
                            >
                                {/* Community Header */}
                                <div className="text-center mb-12">
                                    <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
                                        Community Hub
                                    </h1>
                                    <p className="text-muted-silver text-lg">
                                        Connect, Learn, and Celebrate Wins Together
                                    </p>
                                </div>

                                {/* Community Sub-Tabs */}
                                <div className="flex gap-4 mb-8 border-b border-white/10">
                                    <button
                                        onClick={() => setActiveCommunityTab('forum')}
                                        className={`px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all ${activeCommunityTab === 'forum'
                                            ? 'text-green-400 border-b-2 border-green-400'
                                            : 'text-muted-silver hover:text-white'
                                            }`}
                                    >
                                        <span className="flex items-center gap-2">
                                            <MessageCircle className="w-4 h-4" />
                                            Discussion Forum
                                        </span>
                                    </button>
                                    <button
                                        onClick={() => setActiveCommunityTab('stories')}
                                        className={`px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all ${activeCommunityTab === 'stories'
                                            ? 'text-green-400 border-b-2 border-green-400'
                                            : 'text-muted-silver hover:text-white'
                                            }`}
                                    >
                                        <span className="flex items-center gap-2">
                                            <Trophy className="w-4 h-4" />
                                            Success Stories
                                        </span>
                                    </button>
                                </div>

                                {/* Forum Content */}
                                {activeCommunityTab === 'forum' && (
                                    <div className="space-y-6">
                                        {/* Post Question Form */}
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="glass-card p-6 border border-green-400/30"
                                        >
                                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                                <MessageCircle className="w-5 h-5 text-green-400" />
                                                Ask the Community
                                            </h3>
                                            <div className="space-y-4">
                                                <select
                                                    value={newModule}
                                                    onChange={(e) => setNewModule(e.target.value)}
                                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-400/50 transition-all"
                                                >
                                                    <option value="General">General</option>
                                                    <option value="Order Flow & Liquidity">Order Flow & Liquidity</option>
                                                    <option value="Risk Management">Risk Management</option>
                                                    <option value="ICT Concepts">ICT Concepts</option>
                                                    <option value="Advanced Entry Models">Advanced Entry Models</option>
                                                </select>
                                                <textarea
                                                    value={newQuestion}
                                                    onChange={(e) => setNewQuestion(e.target.value)}
                                                    placeholder="What's your question? Be specific..."
                                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-muted-silver focus:outline-none focus:border-green-400/50 transition-all resize-none h-24"
                                                />
                                                <button
                                                    onClick={() => {
                                                        handlePostQuestion(newQuestion, newModule);
                                                        setNewQuestion("");
                                                    }}
                                                    disabled={!newQuestion.trim()}
                                                    className="btn-primary px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Post Question
                                                </button>
                                            </div>
                                        </motion.div>

                                        {/* Real Forum Posts */}
                                        {forumPosts.length === 0 ? (
                                            <div className="text-center py-12 text-muted-silver">
                                                <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                                <p>No questions yet. Be the first to start a discussion!</p>
                                            </div>
                                        ) : (
                                            forumPosts.map((post) => (
                                                <motion.div
                                                    key={post.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    whileHover={{ scale: 1.01 }}
                                                    onClick={() => setExpandedPostId(expandedPostId === post.id ? null : post.id)}
                                                    className="glass-card p-6 border border-white/10 cursor-pointer hover:border-green-400/30 transition-all group"
                                                >
                                                    <div className="flex items-start justify-between mb-4">
                                                        <div className="flex-grow">
                                                            <div className="flex items-center gap-3 mb-2">
                                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center font-black text-sm">
                                                                    {post.author[0]}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-sm">{post.author}</p>
                                                                    <p className="text-[10px] text-muted-silver uppercase tracking-wider">
                                                                        {post.createdAt ? new Date(post.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="mb-3">
                                                                <span className="inline-block px-3 py-1 rounded-full bg-electric-blue/10 border border-electric-blue/30 text-electric-blue text-[10px] font-bold uppercase tracking-wider mb-3">
                                                                    {post.module}
                                                                </span>
                                                            </div>
                                                            <h3 className="text-lg font-bold mb-2">{post.question}</h3>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm text-muted-silver border-t border-white/5 pt-4">
                                                        <div className="flex items-center gap-6">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleUpvotePost(post.id);
                                                                }}
                                                                className="flex items-center gap-2 hover:text-green-400 transition-colors"
                                                            >
                                                                <ThumbsUp className="w-4 h-4" />
                                                                <span className="font-bold">{post.upvotes || 0}</span>
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setExpandedPostId(expandedPostId === post.id ? null : post.id);
                                                                }}
                                                                className={`flex items-center gap-2 hover:text-green-400 transition-colors ${expandedPostId === post.id ? 'text-green-400' : ''}`}
                                                            >
                                                                <MessageCircle className="w-4 h-4" />
                                                                <span className="font-bold">{post.answers || 0} Answers</span>
                                                            </button>
                                                        </div>
                                                        {(isAdmin || (currentUser && post.authorId === currentUser.uid)) && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteForumPost(post);
                                                                }}
                                                                className="p-2 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Expanded Replies Section */}
                                                    <AnimatePresence>
                                                        {expandedPostId === post.id && (
                                                            <motion.div
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{ height: 'auto', opacity: 1 }}
                                                                exit={{ height: 0, opacity: 0 }}
                                                                className="overflow-hidden"
                                                            >
                                                                <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                                                                    {postReplies[post.id]?.map((reply) => (
                                                                        <div key={reply.id} className="bg-white/5 rounded-xl p-4 border border-white/5 group/reply flex justify-between items-start">
                                                                            <div className="flex-grow">
                                                                                <div className="flex items-center gap-2 mb-2">
                                                                                    <div className="w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center font-black text-[10px] text-green-400">
                                                                                        {reply.author[0]}
                                                                                    </div>
                                                                                    <span className="font-bold text-xs">{reply.author}</span>
                                                                                    <span className="text-[8px] text-muted-silver uppercase">
                                                                                        {reply.createdAt ? new Date(reply.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                                                                                    </span>
                                                                                </div>
                                                                                <p className="text-sm text-silver pl-8">{reply.text}</p>
                                                                            </div>
                                                                            {(isAdmin || (currentUser && reply.authorId === currentUser.uid)) && (
                                                                                <button
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handleDeleteReply(reply);
                                                                                    }}
                                                                                    className="p-1 hover:text-red-500 transition-colors opacity-0 group-hover/reply:opacity-100"
                                                                                >
                                                                                    <Trash2 className="h-3 w-3" />
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                    ))}

                                                                    {/* Add Reply Input */}
                                                                    <div className="mt-4 flex gap-2">
                                                                        <input
                                                                            type="text"
                                                                            value={replyText[post.id] || ''}
                                                                            onChange={(e) => {
                                                                                e.stopPropagation();
                                                                                setReplyText(prev => ({ ...prev, [post.id]: e.target.value }));
                                                                            }}
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            placeholder="Write a reply..."
                                                                            className="flex-grow bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-green-400/50"
                                                                        />
                                                                        <button
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                handlePostReply(post.id);
                                                                            }}
                                                                            disabled={!(replyText[post.id] || '').trim()}
                                                                            className="px-4 py-2 bg-green-500 rounded-lg text-xs font-black uppercase hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                                                        >
                                                                            Reply
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </motion.div>
                                            ))
                                        )}
                                    </div>
                                )}

                                {/* Live Success Stories Section */}
                                {activeCommunityTab === 'stories' && (
                                    <div className="space-y-6">
                                        {/* Real-time Success Stories from Firestore */}
                                        {[
                                            {
                                                id: 1,
                                                author: "EliteFX",
                                                avatar: "E",
                                                achievement: "$2,500 Profit in One Week",
                                                story: "Applied the OTE strategy from Module 2 and caught a perfect GBP/USD trade. Patience and discipline paid off!",
                                                profit: "+$2,500",
                                                upvotes: 45,
                                                time: "3 days ago"
                                            },
                                            {
                                                id: 2,
                                                author: "BullRun2024",
                                                avatar: "B",
                                                achievement: "Passed Prop Firm Challenge",
                                                story: "Thanks to the risk management lessons, I finally passed my $100K prop firm challenge. Dreams do come true!",
                                                profit: "$100K Account",
                                                upvotes: 67,
                                                time: "1 week ago"
                                            },
                                            {
                                                id: 3,
                                                author: "LiquidityHunter",
                                                avatar: "L",
                                                achievement: "10-Win Streak",
                                                story: "Mastered liquidity pools and order blocks. Hit 10 consecutive winning trades using ICT principles!",
                                                profit: "+$3,200",
                                                upvotes: 52,
                                                time: "2 weeks ago"
                                            }
                                        ].map((story) => (
                                            <motion.div
                                                key={story.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                whileHover={{ scale: 1.01 }}
                                                className="glass-card p-8 border border-white/10 relative overflow-hidden group"
                                            >
                                                {/* Glow Effect */}
                                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 via-emerald-500 to-green-600 opacity-75"></div>

                                                <div className="flex items-start gap-6">
                                                    <div className="flex-shrink-0">
                                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center font-black text-2xl shadow-lg shadow-green-500/30">
                                                            {story.avatar}
                                                        </div>
                                                    </div>
                                                    <div className="flex-grow">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div>
                                                                <p className="font-black text-lg">{story.author}</p>
                                                                <p className="text-xs text-muted-silver uppercase tracking-wider">{story.time}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="px-4 py-2 rounded-lg bg-green-500/20 border border-green-500/40">
                                                                    <p className="text-2xl font-black text-green-400">{story.profit}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="mb-4">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Award className="w-5 h-5 text-yellow-400" />
                                                                <h3 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                                                                    {story.achievement}
                                                                </h3>
                                                            </div>
                                                            <p className="text-muted-silver leading-relaxed">{story.story}</p>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-green-500/20 border border-white/10 hover:border-green-500/30 transition-all group">
                                                                <ThumbsUp className="w-4 h-4 group-hover:text-green-400 transition-colors" />
                                                                <span className="font-bold text-sm group-hover:text-green-400 transition-colors">{story.upvotes}</span>
                                                            </button>
                                                            <span className="text-xs text-muted-silver">Inspire others with your success!</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}
                        {activeTab === 'journal' && (
                            <motion.div
                                key="journal"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4 }}
                                className="space-y-8"
                            >
                                {/* Journal Stats */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="feature-card p-6 border border-blue-500/10">
                                        <div className="flex items-center gap-4 mb-2">
                                            <Trophy className="w-5 h-5 text-blue-400" />
                                            <span className="text-muted-silver text-xs uppercase tracking-widest">Win Rate</span>
                                        </div>
                                        <div className="text-4xl font-black text-blue-400">{winRate}%</div>
                                    </div>
                                    <div className="feature-card p-6 border border-green-500/10">
                                        <div className="flex items-center gap-4 mb-2">
                                            <TrendingUp className="w-5 h-5 text-green-400" />
                                            <span className="text-muted-silver text-xs uppercase tracking-widest">Total Outcome</span>
                                        </div>
                                        <div className="text-4xl font-black text-green-400">{totalJournalProfit > 0 ? `+${totalJournalProfit}` : totalJournalProfit} RR</div>
                                    </div>
                                    <div className="feature-card p-6 border border-purple-500/10">
                                        <div className="flex items-center gap-4 mb-2">
                                            <Clock className="w-5 h-5 text-purple-400" />
                                            <span className="text-muted-silver text-xs uppercase tracking-widest">Entries</span>
                                        </div>
                                        <div className="text-4xl font-black text-purple-400">{journalEntries.length}</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Add Trade Form */}
                                    <div className="glass-card p-6 border border-white/5 h-fit">
                                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                            <TrendingUp className="w-5 h-5 text-blue-400" />
                                            LOG NEW TRADE
                                        </h3>
                                        <form onSubmit={handleAddTrade} className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] text-muted-silver uppercase mb-1 block">Pair</label>
                                                    <input
                                                        type="text"
                                                        value={newTrade.pair}
                                                        onChange={e => setNewTrade({ ...newTrade, pair: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none"
                                                        placeholder="XAUUSD"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] text-muted-silver uppercase mb-1 block">Type</label>
                                                    <select
                                                        value={newTrade.type}
                                                        onChange={e => setNewTrade({ ...newTrade, type: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none"
                                                    >
                                                        <option value="buy">BUY</option>
                                                        <option value="sell">SELL</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] text-muted-silver uppercase mb-1 block">Entry Price</label>
                                                <input
                                                    type="number" step="any"
                                                    value={newTrade.entry}
                                                    onChange={e => setNewTrade({ ...newTrade, entry: e.target.value })}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none"
                                                    placeholder="0.0000"
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] text-muted-silver uppercase mb-1 block">Stop Loss</label>
                                                    <input
                                                        type="number" step="any"
                                                        value={newTrade.sl}
                                                        onChange={e => setNewTrade({ ...newTrade, sl: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none"
                                                        placeholder="0.0000"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] text-muted-silver uppercase mb-1 block">Take Profit</label>
                                                    <input
                                                        type="number" step="any"
                                                        value={newTrade.tp}
                                                        onChange={e => setNewTrade({ ...newTrade, tp: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none"
                                                        placeholder="0.0000"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] text-muted-silver uppercase mb-1 block">Outcome</label>
                                                <select
                                                    value={newTrade.outcome}
                                                    onChange={e => setNewTrade({ ...newTrade, outcome: e.target.value })}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none"
                                                >
                                                    <option value="open">OPEN</option>
                                                    <option value="tp">TAKE PROFIT</option>
                                                    <option value="sl">STOP LOSS</option>
                                                    <option value="breakeven">BE</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="text-[10px] text-muted-silver uppercase mb-1 block">Notes</label>
                                                <textarea
                                                    value={newTrade.notes}
                                                    onChange={e => setNewTrade({ ...newTrade, notes: e.target.value })}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm focus:border-blue-500/50 outline-none h-24 resize-none"
                                                    placeholder="Confluence, Psychology, etc..."
                                                ></textarea>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isJournalLoading}
                                                className="w-full btn-primary py-4 flex items-center justify-center gap-2"
                                            >
                                                {isJournalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SAVE ENTRY'}
                                            </button>
                                        </form>
                                    </div>

                                    {/* Trade History */}
                                    <div className="lg:col-span-2 space-y-4">
                                        <h3 className="text-xl font-bold flex items-center gap-2">
                                            <Clock className="w-5 h-5 text-purple-400" />
                                            TRADE HISTORY
                                        </h3>

                                        <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
                                            {journalEntries.length === 0 ? (
                                                <div className="text-center py-20 bg-white/[0.02] rounded-2xl border border-dashed border-white/10">
                                                    <p className="text-muted-silver">No journal entries yet. Start logging your journey.</p>
                                                </div>
                                            ) : (
                                                journalEntries.map((trade) => (
                                                    <div key={trade.id} className="feature-card p-5 border border-white/5 hover:border-white/10 transition-all">
                                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                            <div className="flex items-center gap-4">
                                                                <div className={`p-3 rounded-xl ${trade.type === 'buy' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                                                    <TrendingUp className={`w-5 h-5 ${trade.type === 'sell' ? 'rotate-180' : ''}`} />
                                                                </div>
                                                                <div>
                                                                    <div className="font-black text-lg">{trade.pair} <span className="text-[10px] font-normal uppercase ml-2 text-muted-silver">{trade.type}</span></div>
                                                                    <div className="text-xs text-muted-silver">Entry: {trade.entry} | SL: {trade.sl} | TP: {trade.tp}</div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-6">
                                                                <div className="text-right">
                                                                    <div className="text-[10px] text-muted-silver uppercase mb-1">Status</div>
                                                                    <select
                                                                        value={trade.outcome}
                                                                        onChange={(e) => handleUpdateOutcome(trade.id, e.target.value)}
                                                                        className={`text-xs font-bold uppercase p-1 px-2 rounded border border-white/10 bg-black/40 outline-none ${trade.outcome === 'tp' ? 'text-green-400' :
                                                                            trade.outcome === 'sl' ? 'text-red-400' :
                                                                                'text-yellow-400'
                                                                            }`}
                                                                    >
                                                                        <option value="open">OPEN</option>
                                                                        <option value="tp">TP</option>
                                                                        <option value="sl">SL</option>
                                                                        <option value="breakeven">BE</option>
                                                                    </select>
                                                                </div>

                                                                <button
                                                                    onClick={() => handleDeleteTrade(trade.id)}
                                                                    className="p-2 hover:bg-red-500/10 text-muted-silver hover:text-red-400 rounded-lg transition-colors"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        {trade.notes && (
                                                            <div className="mt-4 pt-4 border-t border-white/5 text-sm text-muted-silver italic">
                                                                "{trade.notes}"
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Academy Video Modal */}
            <AnimatePresence>
                {selectedVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/95 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-6xl aspect-video bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-electric-blue/10"
                        >
                            <button
                                onClick={() => setSelectedVideo(null)}
                                className="absolute top-6 right-6 z-50 p-2 rounded-full bg-black/50 border border-white/10 text-white hover:bg-white/10 transition-all group"
                            >
                                <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                            </button>

                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube-nocookie.com/embed/${selectedVideo.videoId}?rel=0&modestbranding=1&showinfo=0&controls=1&autoplay=1&color=white&iv_load_policy=3`}
                                title={selectedVideo.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full"
                            ></iframe>

                            {/* Logo Hide Overlay */}
                            <div className="absolute top-0 left-0 w-full h-20 bg-transparent z-[20] pointer-events-auto cursor-default"></div>
                            <div className="absolute bottom-0 right-0 w-32 h-20 bg-transparent z-[50] pointer-events-auto cursor-default"></div>

                            {/* <div className="absolute bottom-6 left-6 z-50 pointer-events-none">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-electric-blue mb-1">Academy Player</p>
                                <h3 className="text-xl font-bold uppercase tracking-tight">{selectedVideo.title}</h3>
                            </div> */}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
