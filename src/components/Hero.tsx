import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import LogoMarquee from './LogoMarquee';

const Hero = () => {
    return (
        <section className="relative min-h-screen flex items-center justify-center pt-32 pb-20 overflow-hidden bg-black">
            {/* Cinematic Background Elements */}
            <div className="grid-background"></div>
            <div className="light-rays-hero"></div>

            {/* Spotlight Accent */}
            <div className="spotlight top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-60"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    {/* Social Proof Section */}
                    <div className="flex items-center justify-center gap-4 mb-8">
                        <div className="flex -space-x-3">
                            {[
                                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100",
                                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100",
                                "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100",
                                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100"
                            ].map((url, i) => (
                                <img
                                    key={i}
                                    src={url}
                                    className="w-10 h-10 rounded-full border-2 border-black object-cover shadow-lg"
                                    alt={`Member ${i + 1}`}
                                />
                            ))}
                        </div>
                        <div className="text-left">
                            <div className="text-sm font-bold text-white tracking-tight">Join <span className="text-electric-blue">500+ other loving customers</span></div>
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-7xl font-black mb-6 tracking-tight leading-tight bg-clip-text text-transparent bg-gradient-to-r from-electric-blue via-white to-electric-blue text-gradient-animate">
                        MASTER THE <br />
                        INSTITUTIONAL EDGE
                    </h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 1 }}
                        className="text-sm md:text-base text-muted-silver/80 max-w-xl mx-auto mb-10 leading-relaxed font-medium tracking-wide"
                    >
                        Built for traders who value precision, discipline, and long-term mastery. <br />
                        PERFECTFX EGO BULL ACADEMY
                        is where disciplined traders are made.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <Link to="/login?mode=signup">
                            <button className="btn-primary text-lg px-10 py-4 cursor-pointer">Join the Academy</button>
                        </Link>
                    </motion.div>
                </motion.div>

                {/* Infinite Logo Marquee */}
                <LogoMarquee />
            </div>
        </section>
    );
};

export default Hero;
