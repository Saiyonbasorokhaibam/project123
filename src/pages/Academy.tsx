import { motion } from 'framer-motion';
import { Lock, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

const Academy = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [academyModules, setAcademyModules] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentUser) {
            navigate('/dashboard');
        }
    }, [currentUser, navigate]);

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
                        lessonsCount: moduleLessons.length
                    };
                });

                setAcademyModules(mods);
            } catch (err) {
                console.error("Error fetching academy:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAcademy();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 text-electric-blue animate-spin mb-4" />
                <p className="text-muted-silver animate-pulse font-bold tracking-widest text-xs uppercase">Loading Curriculum...</p>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-12">
                {/* Course Progress & Content */}
                <div className="flex-grow">
                    <div className="mb-12">
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-blue/10 border border-electric-blue/20 mb-6"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-electric-blue animate-pulse"></span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-electric-blue">Academy Overview</span>
                        </motion.div>
                        <h1 className="text-4xl md:text-5xl font-black mb-6 uppercase tracking-tight">Institutional <span className="text-electric-blue">Curriculum</span></h1>
                        <p className="text-muted-silver max-w-2xl text-lg leading-relaxed">
                            Explore our comprehensive syllabus designed to transform retail traders into institutional market participants. Complete the modules sequentially to unlock advanced execution rules.
                        </p>
                    </div>

                    <div className="space-y-8">
                        {academyModules.length > 0 ? academyModules.map((module, mIndex) => (
                            <motion.div
                                key={mIndex}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: mIndex * 0.1 }}
                                className="glass-card p-8 group hover:border-electric-blue/20 transition-all duration-500"
                            >
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xl font-bold text-white/90 group-hover:text-electric-blue transition-colors uppercase tracking-wide">{module.title}</h3>
                                    <span className="text-[10px] font-bold text-muted-silver/40 uppercase tracking-[0.2em]">{module.videos?.length || 0} Lessons</span>
                                </div>
                                <div className="space-y-3">
                                    {(module.videos || []).map((lesson: any, lIndex: number) => (
                                        <div
                                            key={lIndex}
                                            className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/[0.01] transition-all cursor-not-allowed opacity-60 group/lesson"
                                        >
                                            <div className="flex items-center gap-4">
                                                <Lock className="h-4 w-4 text-white/20 group-hover/lesson:text-electric-blue transition-colors" />
                                                <span className="text-sm font-medium text-white/80">
                                                    {lesson.title || lesson.name}
                                                </span>
                                            </div>
                                            <span className="text-[10px] text-muted-silver/60 font-mono tracking-tighter uppercase">{lesson.duration || "15:00"} MIN</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )) : (
                            <div className="text-center py-20 glass-card border-dashed border-white/10">
                                <p className="text-muted-silver italic">Curriculum update in progress...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar / CTA */}
                <div className="w-full lg:w-96 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 border-electric-blue/30 bg-electric-blue/5 sticky top-32"
                    >
                        <h4 className="font-black mb-6 text-sm uppercase tracking-[0.3em] text-electric-blue">Unlock Full Access</h4>
                        <p className="text-sm text-muted-silver mb-8 leading-relaxed">
                            To watch these lessons and access the live Mentorship Vault, ICT concept sessions, and our Institutional EA tools, you need an active membership.
                        </p>

                        <div className="space-y-4 mb-8">
                            {[
                                "25+ Institutional Modules",
                                "SMC/ICT Implementation",
                                "Live Execution Sessions",
                                "Elite Community Access"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <CheckCircle className="w-4 h-4 text-electric-blue" />
                                    <span className="text-xs font-bold text-white/90 uppercase tracking-widest">{feature}</span>
                                </div>
                            ))}
                        </div>

                        <Link to="/login?mode=signup" className="block">
                            <button className="btn-primary w-full py-4 text-xs font-black tracking-[0.2em] uppercase shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                                Start Your Journey
                            </button>
                        </Link>

                        <Link to="/login" className="block mt-4 text-center">
                            <span className="text-[10px] font-bold text-muted-silver hover:text-white transition-colors uppercase tracking-widest">
                                Already a student? Sign In
                            </span>
                        </Link>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Academy;
