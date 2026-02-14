import { motion } from 'framer-motion';
import { useState } from 'react';
import { Mail, User } from 'lucide-react';

const Newsletter = () => {
    const [formData, setFormData] = useState({ name: '', email: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [submittedName, setSubmittedName] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading) return;

        if (formData.name && formData.email) {
            setIsLoading(true);

            // --------------------------------------------------------------------------------
            // INSTRUCTIONS FOR GOOGLE SHEETS INTEGRATION:
            // 1. Create a Google Sheet.
            // 2. Go to Extensions > Apps Script.
            // 3. Paste the code to handle POST requests (doPost).
            // 4. Deploy as Web App (Execute as: Me, Who has access: Anyone).
            // 5. Paste the 'Web App URL' below.
            // --------------------------------------------------------------------------------
            const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxHTo58dTJlOVQ5MQvJauPQ-AF2GJa4zYv-jDIP3l8cQD3Kd3Pvl7OgC5Gsbg51PU-Y/exec";

            // Store the name for the success message
            const nameToDisplay = formData.name;

            if (GOOGLE_SCRIPT_URL) {
                try {
                    const data = new FormData();
                    data.append('name', formData.name);
                    data.append('email', formData.email);
                    data.append('timestamp', new Date().toISOString());

                    // 'no-cors' is required for Google Apps Script to work from the browser
                    await fetch(GOOGLE_SCRIPT_URL, {
                        method: 'POST',
                        body: data,
                        mode: 'no-cors'
                    });

                    // Google Scripts in 'no-cors' don't return readable status, 
                    // so we assume success if no error was thrown.
                    setSubmittedName(nameToDisplay);
                    setIsSubmitted(true);
                    setFormData({ name: '', email: '' });

                    setTimeout(() => {
                        setIsSubmitted(false);
                        setSubmittedName('');
                    }, 5000);

                } catch (error) {
                    console.error('Error submitting to Google Sheets:', error);
                    alert('There was an error subscribing. Please try again later.');
                } finally {
                    setIsLoading(false);
                }
            } else {
                // Fallback / Demo Mode if no URL is set
                console.log('Newsletter subscription (Demo):', formData);
                setSubmittedName(nameToDisplay);
                setIsSubmitted(true);

                setTimeout(() => {
                    setIsSubmitted(false);
                    setSubmittedName('');
                    setFormData({ name: '', email: '' });
                    setIsLoading(false);
                }, 2000);
            }
        }
    };

    return (
        <section className="py-32 relative overflow-hidden border-t border-white/5">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="feature-card p-12 md:p-16 text-center hover:feature-card-hover transition-all duration-700 relative overflow-hidden group"
                >
                    {/* Background Glow */}
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-electric-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="pill-badge mx-auto relative z-10"
                    >
                        <span className="text-[10px] font-bold text-electric-blue uppercase tracking-[0.2em]">Newsletter</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-5xl font-black mb-4 uppercase tracking-tight relative z-10"
                    >
                        Market mastery delivered to your inbox
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-muted-silver/80 mb-10 text-base relative z-10"
                    >
                        Join 100+ traders receiving daily systematic insights.
                    </motion.p>

                    {isSubmitted ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-electric-blue/10 border border-electric-blue/30 rounded-xl p-6 max-w-md mx-auto relative z-10"
                        >
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-electric-blue/20 flex items-center justify-center">
                                    <Mail className="w-6 h-6 text-electric-blue" />
                                </div>
                                <h3 className="text-xl font-bold text-white uppercase">Subscription Confirmed</h3>
                                <p className="text-sm text-muted-silver">
                                    Thank you, <span className="text-white font-bold">{submittedName}</span>. You’ve been added to the Perfect FX Academy newsletter.
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.form
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3 }}
                            onSubmit={handleSubmit}
                            className="max-w-md mx-auto space-y-4 relative z-10"
                        >
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-silver/40 group-focus-within:text-electric-blue transition-colors duration-300" />
                                <input
                                    type="text"
                                    placeholder="Your Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="institutional-input pl-12 focus:institutional-input-focus w-full"
                                    required
                                />
                            </div>

                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-silver/40 group-focus-within:text-electric-blue transition-colors duration-300" />
                                <input
                                    type="email"
                                    placeholder="Your Email Address"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="institutional-input pl-12 focus:institutional-input-focus w-full"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn-primary w-full py-4 text-base font-bold uppercase tracking-wider hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.5)] transition-shadow duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Subscribing...' : 'Subscribe'}
                            </button>
                        </motion.form>
                    )}

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="text-xs text-muted-silver/50 mt-6 relative z-10"
                    >
                        No spam. Unsubscribe anytime. Your data is protected.
                    </motion.p>
                </motion.div>
            </div>
        </section>
    );
};

export default Newsletter;
