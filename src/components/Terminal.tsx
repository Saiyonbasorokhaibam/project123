import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Terminal = () => {
    return (
        <section className="py-24 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: [0.21, 1.02, 0.47, 0.98] }}
                        className="text-3xl md:text-4xl font-black mb-4 uppercase"
                    >
                        Institutional Terminal
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1, duration: 0.7 }}
                        className="text-muted-silver max-w-2xl mx-auto text-sm"
                    >
                        Access the same advanced charting tools used by professional floor traders.
                    </motion.p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                        delay: 0.2,
                        duration: 0.9,
                        ease: [0.21, 1.02, 0.47, 0.98]
                    }}
                    whileHover={{ scale: 1.01 }}
                    className="glass-card overflow-hidden aspect-video relative group cursor-pointer"
                >
                    {/* TradingView Widget Placeholder / Real Widget would go here */}
                    <div className="absolute inset-0 bg-[#000000] flex items-center justify-center">
                        <div className="w-full h-full opacity-40 bg-[url('https://images.unsplash.com/photo-1611974717482-58-48-26617-df9-d?auto=format&fit=crop&q=80&w=2070')] bg-cover bg-center"></div>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.5, duration: 0.6 }}
                                className="bg-electric-blue/10 border border-electric-blue/20 px-4 py-2 rounded-full text-electric-blue text-sm font-bold mb-6 backdrop-blur-sm"
                            >
                                LIVE MARKET DATA CONNECTED
                            </motion.div>
                            <motion.h3
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.6, duration: 0.6 }}
                                className="text-3xl font-black mb-2"
                            >
                                ADVANCED ANALYSIS ENGINE
                            </motion.h3>
                            <motion.p
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.7, duration: 0.6 }}
                                className="text-muted-silver mb-8 max-w-md"
                            >
                                Proprietary indicators and institutional liquidity zones integrated directly into your workspace.
                            </motion.p>
                            <Link to="/login?mode=signup">
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.8, duration: 0.6 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="btn-primary"
                                >
                                    Launch Terminal
                                </motion.button>
                            </Link>
                        </div>
                    </div>

                    {/* Simulated HUD elements */}
                    <div className="absolute top-6 left-6 flex space-x-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="absolute bottom-6 right-6 font-mono text-xs text-electric-blue/50">
                        v4.2.0-ELITE_CORE
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Terminal;
