import { motion } from 'framer-motion';
import { UserPlus, BookOpen, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps = [
    {
        id: "01",
        title: "Sign Up",
        description: "Create your account and get access to your personal student dashboard.",
        icon: <UserPlus className="w-6 h-6" />,
        buttonText: "Create Account",
        link: "/login?mode=signup"
    },
    {
        id: "02",
        title: "Learn – Advanced Mentorship",
        description: "Access structured mentorship covering ICT, CRT, and SMC concepts. Learn market logic, risk management, and execution rules.",
        icon: <BookOpen className="w-6 h-6" />,
        buttonText: "Start Learning",
        link: "/academy"
    },
    {
        id: "03",
        title: "Earn – Trade With EA Support",
        description: "Apply what you learn using our MetaTrader Expert Advisor (EA) to assist with execution and risk control.",
        icon: <TrendingUp className="w-6 h-6" />,
        buttonText: "Use the EA",
        link: "/dashboard"
    }
];

const HowItWorks = () => {
    return (
        <section className="py-24 relative overflow-hidden bg-black/90">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-electric-blue/5 rounded-full blur-[120px] -translate-y-1/2"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-deep-indigo/10 rounded-full blur-[100px]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="pill-badge mb-6"
                    >
                        <span className="text-[10px] font-bold text-electric-blue uppercase tracking-[0.2em]">Process</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-5xl font-black mb-6 uppercase tracking-tight"
                    >
                        How It Works
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-muted-silver text-lg"
                    >
                        Join Perfect FX Ego Bull Academy & Trade Smarter
                    </motion.p>
                </div>

                <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-transparent via-electric-blue/30 to-transparent z-0"></div>

                    {steps.map((step, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2, duration: 0.7 }}
                            className="relative z-10 flex flex-col items-center text-center group"
                        >
                            {/* Number Circle */}
                            <div className="w-24 h-24 rounded-full bg-obsidian border border-electric-blue/20 flex items-center justify-center mb-8 relative group-hover:border-electric-blue/50 transition-colors duration-500 shadow-[0_0_30px_-5px_rgba(59,130,246,0.15)] group-hover:shadow-[0_0_40px_-5px_rgba(59,130,246,0.3)]">
                                <span className="text-3xl font-black text-white/90 font-heading">{step.id}</span>
                                <div className="absolute inset-0 rounded-full border border-white/5 scale-110"></div>
                            </div>

                            {/* Content Card */}
                            <div className="glass-card p-8 w-full h-full flex flex-col items-center hover:bg-white/[0.02] transition-colors duration-300">
                                <h3 className="text-xl font-bold mb-4 uppercase text-white group-hover:text-electric-blue transition-colors duration-300">
                                    {step.title}
                                </h3>

                                <p className="text-muted-silver text-sm leading-relaxed mb-8 flex-grow max-w-[280px]">
                                    {step.description}
                                </p>

                                <Link to={step.link}>
                                    <button className="flex items-center gap-2 text-sm font-bold text-white hover:text-electric-blue transition-all duration-300 group/btn border border-white/10 hover:border-electric-blue/30 px-6 py-3 rounded-full bg-white/5 hover:bg-electric-blue/10">
                                        {step.buttonText}
                                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
