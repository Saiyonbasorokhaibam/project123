import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { MessageSquare, Check, Loader2, Play, Shield, Star, Video, Clock, Calendar } from 'lucide-react';

interface VideoData {
    id: string; // Document ID
    videoId: string; // YouTube ID
    title: string;
    description: string;
    date?: string;
    duration: string;
    mentor: string;
    thumbnail: string;
    category: string;
    createdAt?: any;
}

interface MentorshipVideoProps {
    videos: VideoData[];
}

const MentorshipVideo = ({ videos }: MentorshipVideoProps) => {
    const { currentUser, role, isAdmin } = useAuth();
    const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);
    const [isRequesting, setIsRequesting] = useState(false);
    const [requestStatus, setRequestStatus] = useState<'idle' | 'success'>('idle');
    const [isTheaterMode, setIsTheaterMode] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string>('All');

    const handleRequestMentorship = async () => {
        if (!currentUser) return;
        setIsRequesting(true);
        try {
            await addDoc(collection(db, "mentorship_requests"), {
                userId: currentUser.uid,
                userEmail: currentUser.email,
                userName: currentUser.displayName || "Institutional Member",
                tier: role?.toUpperCase() || "INSTITUTIONAL",
                status: "pending",
                createdAt: serverTimestamp()
            });
            setRequestStatus('success');
            setTimeout(() => setRequestStatus('idle'), 5000);
        } catch (error) {
            console.error("Error requesting mentorship:", error);
            alert("Failed to send request. Please try again or contact support.");
        } finally {
            setIsRequesting(false);
        }
    };

    // Get unique categories
    const categories = ['All', ...Array.from(new Set(videos.map(v => v.category)))];

    // Filter videos based on category
    const filteredVideos = activeCategory === 'All'
        ? videos
        : videos.filter(v => v.category === activeCategory);

    // Set initial video when videos are loaded or category changes
    useEffect(() => {
        if (filteredVideos && filteredVideos.length > 0) {
            // Only auto-select if no video is selected OR if the current selected video isn't in the filtered list
            const isCurrentInFiltered = filteredVideos.some(v => v.id === selectedVideo?.id);
            if (!selectedVideo || !isCurrentInFiltered) {
                setSelectedVideo(filteredVideos[0]);
            }
        }
    }, [filteredVideos, selectedVideo]);

    if (!selectedVideo && (!videos || videos.length === 0)) {
        return (
            <div className="flex flex-col items-center justify-center py-20 opacity-50">
                <Video className="w-16 h-16 mb-4" />
                <p className="font-bold uppercase tracking-widest text-sm text-center">No mentorship sessions available.<br />Admin will upload content soon.</p>
            </div>
        );
    }

    // Fallback if selectedVideo is null but videos exist
    const currentVideo = selectedVideo || (filteredVideos && filteredVideos.length > 0 ? filteredVideos[0] : null);

    if (!currentVideo) return null;

    return (
        <div className="space-y-8 pb-20">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black uppercase tracking-tight flex items-center gap-3">
                        <Video className="w-8 h-8 text-electric-blue" />
                        Mentorship Vault
                    </h2>
                    <p className="text-muted-silver mt-1 uppercase tracking-widest text-[10px] font-bold opacity-70">
                        Institutional Grade Education • Recorded Live
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {(role === 'institutional' || role === 'premium' || isAdmin) && (
                        <button
                            onClick={handleRequestMentorship}
                            disabled={isRequesting || requestStatus === 'success'}
                            className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${requestStatus === 'success'
                                ? 'bg-green-500/20 text-green-500 border border-green-500/30'
                                : 'bg-electric-blue text-black hover:glow-blue shadow-lg shadow-electric-blue/20'
                                }`}
                        >
                            {isRequesting ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                            ) : requestStatus === 'success' ? (
                                <Check className="w-3 h-3" />
                            ) : (
                                <MessageSquare className="w-3 h-3" />
                            )}
                            {requestStatus === 'success' ? 'Request Sent' : 'Request 1-on-1 Session'}
                        </button>
                    )}
                    <button
                        onClick={() => setIsTheaterMode(!isTheaterMode)}
                        className={`p-3 rounded-xl border transition-all ${isTheaterMode ? 'bg-electric-blue border-electric-blue text-black' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                        title="Theater Mode"
                    >
                        <Star className="w-5 h-5" />
                    </button>
                    <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-electric-blue" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Mastery Access</span>
                    </div>
                </div>
            </div>

            {/* Main Player Area */}
            <div className={`grid grid-cols-1 ${isTheaterMode ? '' : 'lg:grid-cols-3'} gap-8 transition-all duration-500`}>
                <div className={`${isTheaterMode ? 'col-span-full' : 'lg:col-span-2'} space-y-6`}>
                    {/* The Player Frame */}
                    <div className="relative group ring-1 ring-white/10 rounded-2xl overflow-hidden bg-black shadow-2xl shadow-black/80">
                        <div className="aspect-video relative z-10 font-mono">
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube-nocookie.com/embed/${currentVideo.videoId}?rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&controls=1&autoplay=0&loading=lazy&color=white&autohide=1`}
                                title={currentVideo.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full"
                            ></iframe>

                            {/* Visual Overlays to deter leaving site */}
                            <div className="absolute top-0 left-0 w-full h-16 bg-transparent z-[20] pointer-events-auto cursor-default"></div>
                            <div className="absolute bottom-0 right-0 w-32 h-16 bg-transparent z-[50] pointer-events-auto cursor-default"></div>

                            {/* Logo Hide Overlay */}
                            <div className="absolute bottom-2 right-2 w-[70px] h-[30px] bg-black/80 rounded z-[40] pointer-events-none opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center border border-white/10">
                                <span className="text-[6px] font-black uppercase tracking-tighter text-electric-blue">ACADEMY PLAYER</span>
                            </div>
                        </div>

                        {/* Custom Control Bar Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/40 to-transparent z-30 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-electric-blue/20 border border-electric-blue/40 flex items-center justify-center">
                                    <Play className="w-4 h-4 text-electric-blue fill-electric-blue" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-electric-blue">Session Feed</p>
                                    <p className="text-sm font-bold truncate max-w-[300px]">{currentVideo.title}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-tighter">
                                <span className="px-2 py-1 rounded bg-white/10 border border-white/20">4K MASTER</span>
                                <span className="px-2 py-1 rounded bg-white/10 border border-white/20">PROTECTED CONTENT</span>
                            </div>
                        </div>
                    </div>

                    {/* Video Info Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={currentVideo.videoId}
                        className="glass-card p-8 border border-white/5"
                    >
                        <div className="flex flex-wrap items-center gap-6 mb-6 pb-6 border-b border-white/5">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-electric-blue" />
                                <span className="text-xs font-bold text-muted-silver uppercase">{currentVideo.date || 'Live Session'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-electric-blue" />
                                <span className="text-xs font-bold text-muted-silver uppercase">{currentVideo.duration}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Video className="w-4 h-4 text-electric-blue" />
                                <span className="text-xs font-bold text-muted-silver uppercase">{currentVideo.category}</span>
                            </div>
                        </div>

                        <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{currentVideo.title}</h3>
                        <p className="text-muted-silver leading-relaxed max-w-3xl">
                            {currentVideo.description}
                        </p>
                    </motion.div>
                </div>

                {/* Playlist Sidebar */}
                {!isTheaterMode && (
                    <div className="space-y-6">
                        {/* Category Selector */}
                        <div className="space-y-3">
                            <h4 className="font-black uppercase tracking-widest text-[10px] text-muted-silver opacity-50">Filter by Category</h4>
                            <div className="flex flex-wrap gap-2">
                                {categories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setActiveCategory(cat)}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border ${activeCategory === cat
                                            ? 'bg-electric-blue border-electric-blue text-black shadow-[0_0_15px_rgba(0,183,255,0.3)]'
                                            : 'bg-white/5 border-white/10 text-muted-silver hover:border-white/20 hover:text-white'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="font-black uppercase tracking-widest text-xs">Session Playlist</h4>
                                <span className="text-[10px] font-bold text-muted-silver">{filteredVideos?.length || 0} Records</span>
                            </div>

                            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                                {filteredVideos?.length > 0 ? filteredVideos.map((video) => (
                                    <motion.div
                                        key={video.id}
                                        whileHover={{ x: 4 }}
                                        onClick={() => setSelectedVideo(video)}
                                        className={`p-3 rounded-xl border transition-all cursor-pointer group flex items-start gap-4 ${currentVideo?.videoId === video.videoId
                                            ? 'bg-electric-blue/5 border-electric-blue/30'
                                            : 'bg-white/[0.02] border-white/5 hover:border-white/20'
                                            }`}
                                    >
                                        <div className="w-24 aspect-video rounded-lg overflow-hidden flex-shrink-0 relative">
                                            <img
                                                src={video.thumbnail}
                                                alt={video.title}
                                                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                                                <Play className="w-6 h-6 text-white fill-white" />
                                            </div>
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <p className={`text-xs font-bold mb-1 line-clamp-2 ${currentVideo?.videoId === video.videoId ? 'text-electric-blue' : 'text-white'}`}>
                                                {video.title}
                                            </p>
                                            <div className="flex items-center gap-2 opacity-50">
                                                <span className="text-[8px] font-black uppercase tracking-widest">{video.duration}</span>
                                                <span className="w-1 h-1 rounded-full bg-white/30"></span>
                                                <span className="text-[8px] font-black uppercase tracking-widest">{video.category}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                )) : (
                                    <div className="text-center py-10 opacity-30 italic text-[10px] uppercase tracking-widest">
                                        No sessions in this category
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MentorshipVideo;
