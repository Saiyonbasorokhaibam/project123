import { motion } from 'framer-motion';
import { Shield, Zap, Target, BookOpen, Cpu, BarChart3 } from 'lucide-react';

const features = [
    {
        icon: <Shield className="h-5 w-5 text-electric-blue" />,
        title: "Institutional Alpha",
        description: "Our framework is based on years of live market exposure — not recycled theory or social media strategies."
    },
    {
        icon: <Zap className="h-5 w-5 text-electric-blue" />,
        title: "Structured Learning Path",
        description: "No random lessons. No confusion.You follow a clear roadmap from fundamentals to advanced execution models like ICT, CRT, and SMC."
    },
    {
        icon: <Target className="h-5 w-5 text-electric-blue" />,
        title: "Precision Execution",
        description: "Develop the discipline to execute without emotion using our proprietary risk management framework."
    },
    {
        icon: <BookOpen className="h-5 w-5 text-electric-blue" />,
        title: "Private Member Dashboard",
        description: "All lessons are organized inside a secure student portal. Learn at your own pace and revisit anytime."
    },
    {
        icon: <Cpu className="h-5 w-5 text-electric-blue" />,
        title: "Expert Advisors (EA)",
        description: "Deploy institutional-grade algorithmic systems. Learn to build and manage automated EAs for 24/7 exposure."
    },
    {
        icon: <BarChart3 className="h-5 w-5 text-electric-blue" />,
        title: "TradingView Terminal",
        description: "Advanced charting power. Access real-time data and institutional indicators directly within our terminal."
    }
];


const Features = () => {
    return (
        <section id="features" className="py-32 relative overflow-hidden">
            {/* Visual background effects from reference */}
            <div className="light-rays"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="pill-badge"
                    >
                        <span className="text-[10px] font-bold text-electric-blue uppercase tracking-[0.2em]">Benefits</span>
                    </motion.div>


                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-5xl font-black mb-6 uppercase tracking-tight"
                    >
                        WHY CHOOSE OUR ACADEMY?
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-muted-silver max-w-2xl mx-auto text-base"
                    >
                        Innovative tools and powerful insights designed to elevate <br className="hidden md:block" /> your trading performance.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 40, scale: 0.95 }}
                            whileInView={{ opacity: 1, y: 0, scale: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                                delay: index * 0.15,
                                duration: 0.8,
                                ease: [0.21, 1.02, 0.47, 0.98]
                            }}
                            className="feature-card p-10 flex flex-col items-start hover:feature-card-hover group"
                        >
                            <div className="feature-icon-box group-hover:scale-110 group-hover:bg-electric-blue/20 transition-all duration-300">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-4 group-hover:text-white transition-colors uppercase tracking-tight">{feature.title}</h3>
                            <p className="text-muted-silver/70 leading-relaxed text-sm">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
