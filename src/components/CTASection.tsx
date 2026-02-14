import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const CTASection = () => {
    return (
        <section className="py-24 relative px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="relative rounded-[2.5rem] overflow-hidden border border-white/10 bg-gradient-to-br from-obsidian via-[#0f0f0f] to-deep-indigo/20 shadow-2xl shadow-electric-blue/10 group">

                    {/* Background TradingView Chart Pattern (Low Opacity) */}
                    <div className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-700 pointer-events-none">
                        <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                            {/* Animated Chart Line */}
                            <motion.path
                                d="M0,80 L10,75 L20,78 L30,70 L40,72 L50,60 L60,65 L70,50 L80,55 L90,40 L100,30"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="0.5"
                                className="text-white"
                                initial={{ pathLength: 0 }}
                                whileInView={{ pathLength: 1 }}
                                transition={{ duration: 2, ease: "easeInOut" }}
                            />
                            {/* Candlesticks Pattern */}
                            {[...Array(20)].map((_, i) => (
                                <rect key={i} x={i * 5 + 2} y={30 + Math.random() * 40} width="1" height={Math.random() * 20} fill="currentColor" className="text-white" />
                            ))}
                        </svg>
                    </div>

                    {/* Radial Glow */}
                    <div className="absolute top-[-50%] right-[-10%] w-[800px] h-[800px] bg-electric-blue/10 rounded-full blur-[120px] pointer-events-none"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between p-12 md:p-20 gap-12">

                        {/* Text Content */}
                        <div className="max-w-2xl text-center md:text-left">
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                className="text-4xl md:text-6xl font-black uppercase mb-6 leading-tight tracking-tight"
                            >
                                Begin Your <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-blue to-white animate-pulse">Trading Journey</span>
                            </motion.h2>

                            <motion.p
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                transition={{ delay: 0.2, duration: 0.6 }}
                                className="text-muted-silver text-lg md:text-xl mb-10 leading-relaxed font-light"
                            >
                                Join the Perfect FX Ego Bull Academy dashboard and start learning structured market execution today.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4, duration: 0.6 }}
                            >
                                <Link to="/login?mode=signup">
                                    <button className="relative group/btn overflow-hidden rounded-full bg-electric-blue px-10 py-5 font-bold text-white shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)] transition-all hover:scale-105 hover:shadow-[0_0_60px_-15px_rgba(59,130,246,0.6)]">
                                        <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover/btn:translate-y-0 transition-transform duration-300"></div>
                                        <span className="relative flex items-center gap-3 text-lg tracking-wide uppercase">
                                            Start Learning
                                            <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                                        </span>
                                    </button>
                                </Link>
                            </motion.div>
                        </div>

                        {/* Right Side Design Element - 3D Perspective Card */}
                        <div className="relative w-full max-w-sm md:max-w-md perspective-600 hidden md:block">
                            <motion.div
                                initial={{ opacity: 0, rotateX: 20, rotateY: -20, scale: 0.8 }}
                                whileInView={{ opacity: 1, rotateX: 10, rotateY: -10, scale: 1 }}
                                transition={{ duration: 0.8, ease: "easeOut" }}
                                className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl transform transition-transform hover:rotate-0 hover:scale-105 duration-500"
                            >
                                {/* Floating Badge */}
                                <div className="absolute -top-6 -right-6 bg-electric-blue text-white p-4 rounded-xl shadow-lg animate-bounce duration-[3000ms]">
                                    <TrendingUp className="w-8 h-8" />
                                </div>

                                {/* Mock Interface */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                                                <CheckCircle2 className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <div className="text-xs text-muted-silver uppercase tracking-wider">Status</div>
                                                <div className="font-bold text-white">Funded Trader</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs text-muted-silver uppercase tracking-wider">Profit Split</div>
                                            <div className="font-bold text-green-400">90%</div>
                                        </div>
                                    </div>

                                    {/* Mini Graph */}
                                    <div className="h-32 bg-white/5 rounded-lg relative overflow-hidden flex items-end px-2 pb-2 gap-1 border border-white/5">
                                        {[40, 65, 55, 80, 70, 95, 85, 100].map((h, i) => (
                                            <div
                                                key={i}
                                                className="flex-1 bg-electric-blue/40 hover:bg-electric-blue transition-colors rounded-t-sm"
                                                style={{ height: `${h}%` }}
                                            ></div>
                                        ))}
                                        {/* Overlay Line */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-electric-blue/10 to-transparent"></div>
                                    </div>

                                    <div className="flex justify-between items-center pt-2">
                                        <div className="bg-white/5 px-3 py-1 rounded-full text-xs text-muted-silver">XAUUSD</div>
                                        <div className="bg-white/5 px-3 py-1 rounded-full text-xs text-green-400 font-bold">+245 Pips</div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Decorative Elements behind card */}
                            <div className="absolute top-10 -right-10 w-full h-full border border-electric-blue/20 rounded-2xl -z-10 translate-x-4 translate-y-4"></div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
