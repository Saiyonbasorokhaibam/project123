import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { useState } from 'react';

const faqs = [
    {
        question: "What makes this academy different from other trading courses?",
        answer: "We focus on institutional-grade strategies used by professional traders, not retail gimmicks. Our curriculum covers Smart Money Concepts, order flow analysis, and psychological mastery—backed by real market structure, not signals or hype."
    },
    {
        question: "Do I need prior trading experience to join?",
        answer: "No. Our structured curriculum starts from foundational concepts and progressively builds to advanced institutional strategies. Whether you're a complete beginner or an experienced trader looking to refine your edge, the academy is designed to meet you where you are."
    },
    {
        question: "How long does it take to complete the course?",
        answer: "The core curriculum includes 50+ hours of content. Most students complete it in 8-12 weeks at their own pace. However, all tiers include lifetime access, so you can revisit lessons and updates anytime."
    },
    {
        question: "Is there a refund policy?",
        answer: "Yes. We offer a 14-day money-back guarantee. If you're not satisfied with the quality of the content within the first two weeks, we'll issue a full refund—no questions asked."
    },
    {
        question: "What kind of support do I get after purchasing?",
        answer: "All students get access to our Discord community for peer support. Elite and Institutional tiers include priority support channels, and Institutional members receive weekly 1-on-1 coaching sessions with our lead instructor."
    },
    {
        question: "Can I access the terminal on mobile devices?",
        answer: "The TradingView terminal is optimized for desktop use for the best charting experience. However, you can access lessons, community discussions, and basic terminal features on mobile and tablet devices."
    }
];

const FAQ = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="py-32 relative overflow-hidden border-t border-white/5">
            {/* Cinematic Background Effects */}
            <div className="light-rays"></div>
            <div className="grid-background"></div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="pill-badge mx-auto"
                    >
                        <span className="text-[10px] font-bold text-electric-blue uppercase tracking-[0.2em]">FAQ</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1, duration: 0.7, ease: [0.21, 1.02, 0.47, 0.98] }}
                        className="text-3xl md:text-5xl font-black mb-6 uppercase tracking-tight"
                    >
                        Frequently Asked Questions
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2, duration: 0.7 }}
                        className="text-muted-silver/80 max-w-2xl mx-auto text-base"
                    >
                        Everything you need to know about the academy
                    </motion.p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{
                                delay: index * 0.1,
                                duration: 0.6,
                                ease: [0.21, 1.02, 0.47, 0.98]
                            }}
                            className="feature-card overflow-hidden hover:feature-card-hover transition-all duration-500"
                        >
                            <button
                                onClick={() => toggleFAQ(index)}
                                className="w-full px-8 py-6 flex items-center justify-between text-left group"
                            >
                                <span className="text-base md:text-lg font-bold text-white pr-4 group-hover:text-electric-blue transition-colors duration-300">
                                    {faq.question}
                                </span>
                                <motion.div
                                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="flex-shrink-0"
                                >
                                    {openIndex === index ? (
                                        <Minus className="w-5 h-5 text-electric-blue" />
                                    ) : (
                                        <Plus className="w-5 h-5 text-muted-silver group-hover:text-electric-blue transition-colors duration-300" />
                                    )}
                                </motion.div>
                            </button>

                            <AnimatePresence>
                                {openIndex === index && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.4, ease: [0.21, 1.02, 0.47, 0.98] }}
                                        className="overflow-hidden"
                                    >
                                        <div className="px-8 pb-6 pt-2">
                                            <p className="text-muted-silver/90 leading-relaxed text-sm md:text-base">
                                                {faq.answer}
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6, duration: 0.7 }}
                    className="mt-12 text-center"
                >
                    <p className="text-muted-silver mb-4">Still have questions?</p>
                    <button className="btn-primary px-8 py-3">
                        Contact Support
                    </button>
                </motion.div>
            </div>
        </section>
    );
};

export default FAQ;
