import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef } from 'react';

const stats = [
    { label: "Active Traders", value: 250, suffix: "+" },
    { label: "Success Rate", value: 84, suffix: "%" },
    { label: "Prop Firms Funded", value: 500, prefix: "$", suffix: "K+" },
    { label: "States Served", value: 10, suffix: "+" }
];

const Counter = ({ value, prefix = "", suffix = "" }: { value: number, prefix?: string, suffix?: string }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-50px" });
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, { stiffness: 45, damping: 25 });

    useEffect(() => {
        if (inView) {
            motionValue.set(value);
        }
    }, [inView, value, motionValue]);

    const [displayValue, setDisplayValue] = React.useState(0);

    useEffect(() => {
        const unsubscribe = springValue.on("change", (latest) => {
            setDisplayValue(Math.floor(latest));
        });
        return () => unsubscribe();
    }, [springValue]);

    return (
        <span ref={ref} className="tabular-nums">
            {prefix}{displayValue}{suffix}
        </span>
    );
};

import React from 'react';

const TrustMetrics = () => {
    return (
        <section className="py-20 bg-obsidian/30 overflow-hidden relative">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-electric-blue/5 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] bg-deep-indigo/10 rounded-full blur-[100px]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{
                                delay: index * 0.15,
                                duration: 0.8,
                                ease: [0.21, 1.02, 0.47, 0.98]
                            }}
                            className="text-center group relative"
                        >
                            <div className="absolute inset-0 bg-electric-blue/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full scale-75"></div>

                            <motion.div
                                className="text-4xl md:text-5xl font-black text-white mb-2 transition-all duration-500 group-hover:text-electric-blue relative z-10"
                            >
                                <Counter
                                    value={stat.value}
                                    prefix={stat.prefix}
                                    suffix={stat.suffix}
                                />
                            </motion.div>
                            <div className="text-xs md:text-sm font-bold text-electric-blue/70 uppercase tracking-widest transition-colors duration-300 group-hover:text-electric-blue relative z-10">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TrustMetrics;
