import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const testimonials = [
    {
        name: "Iland Maimom",
        role: "Institutional Trader",
        content: "Before joining Perfect FX Academy, I was confused by too many strategies. The structured approach here helped me finally understand market structure and execution clearly",
        rating: 5,
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100"
    },
    {
        name: "Papu Maibam",
        role: "Prop Firm Member",
        content: "This mentorship focuses on logic, not signals. The recorded lessons make it easy to revisit concepts and improve step by step.",
        rating: 5,
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100"
    },
    {
        name: "Meiraba Pangambam",
        role: "Risk Manager",
        content: "I’ve taken other courses before, but this is the first time the market actually makes sense. The way price action is explained is simple and practical",
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100"
    },
    {
        name: "Jatra Haobam",
        role: "Senior Analyst",
        content: "What I like most is that everything is organized. No random videos, no hype. Just clear learning and real execution understanding",
        rating: 5,
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
    },
    {
        name: "Rohana Moirangthem",
        role: "Forex Student",
        content: "The market structure concepts here are a game changer. I finally feel like I have a real edge.",
        rating: 5,
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100"
    },
    {
        name: "Thoisana Khuman",
        role: "Community Member",
        content: "Best investment I've made in my trading journey. The logic is sound and the results speak for themselves.",
        rating: 5,
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100"
    }
];


const Testimonials = () => {
    return (
        <section id="testimonials" className="py-32 relative overflow-hidden border-t border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="pill-badge"
                    >
                        <span className="text-[10px] font-bold text-electric-blue uppercase tracking-[0.2em]">Wall of Love</span>
                    </motion.div>


                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-5xl font-black mb-6 uppercase tracking-tight"
                    >
                        Feedback From Our Students
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-muted-silver/80 max-w-2xl mx-auto text-base"
                    >
                        Trusted by hundreds of students learning a structured approach to Forex trading
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {testimonials.map((item, index) => (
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
                            className="feature-card p-8 flex flex-col items-start hover:feature-card-hover group"
                        >

                            <p className="text-white font-medium mb-6 text-sm leading-relaxed italic">
                                "{item.content}"
                            </p>

                            <div className="flex items-center gap-2 mb-6">
                                <span className="text-sm font-bold text-white/90">{item.rating.toFixed(1)}</span>
                                <div className="flex gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < Math.floor(item.rating) ? 'fill-electric-blue text-electric-blue' : 'text-white/10'}`} />
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <img
                                    src={item.image}
                                    className="w-8 h-8 rounded-full object-cover border border-white/10"
                                    alt={item.name}
                                />
                                <div>
                                    <h4 className="text-xs font-bold text-white">{item.name}</h4>
                                    <p className="text-[10px] text-muted-silver">{item.role}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
