import { motion, AnimatePresence } from 'framer-motion';
import { Check, ShieldCheck, Loader2, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const tiers = [
    {
        name: "Standard",
        price: "$299",
        description: "Perfect for retail traders moving to professional strategies.",
        features: [
            "Core Trading Modules",
            "Standard Discord Access",
            "Weekly Market Breakdowns",
            "Basic Terminal Access"
        ]
    },
    {
        name: "Elite",
        price: "$599",
        description: "The complete institutional package for serious traders.",
        popular: true,
        features: [
            "Everything in Standard",
            "Institutional Flow & Liquidity",
            "Private Mastermind Group",
            "Advanced Risk Models",
            "Priority Support"
        ]
    },
    {
        name: "Institutional",
        price: "$1,499",
        description: "1-on-1 mentorship for high-net-worth individual traders.",
        features: [
            "Everything in Elite",
            "Weekly 1-on-1 Coaching",
            "Custom Trading Plan",
            "Prop Firm Funding Prep",
            "Lifetime Updates"
        ]
    }
];

const Pricing = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [isApplying, setIsApplying] = useState(false);
    const [appStep, setAppStep] = useState(0);
    useEffect(() => {
        const fetchMentorshipConfig = async () => {
            try {
                const configDoc = await getDoc(doc(db, "site_data", "mentorship"));
                if (configDoc.exists()) {
                    // Config fetched but currently unused in UI
                }
            } catch (error) {
                console.error("Error fetching mentorship config:", error);
            }
        };
        fetchMentorshipConfig();
    }, []);

    const handlePurchase = async (tierName: string) => {
        if (!currentUser) {
            navigate('/login?mode=signup');
            return;
        }

        if (tierName === "Institutional") {
            setIsApplying(true);
            setAppStep(1);

            // Animation sequence
            setTimeout(() => setAppStep(2), 2000); // Security Check
            setTimeout(() => setAppStep(3), 4000); // Network ping
            setTimeout(() => setAppStep(4), 6000); // Eligibility confirmed

            try {
                // Automatically create a mentorship request
                await addDoc(collection(db, "mentorship_requests"), {
                    userId: currentUser.uid,
                    userEmail: currentUser.email,
                    userName: currentUser.displayName || "Institutional Candidate",
                    tier: "INSTITUTIONAL",
                    status: "pending",
                    source: "landing_page",
                    createdAt: serverTimestamp()
                });

                setTimeout(() => {
                    setAppStep(5); // Success state
                }, 8500);
            } catch (error) {
                console.error("Error creating intake request:", error);
                setAppStep(0);
                setIsApplying(false);
                alert("Transmission failed. Please try again.");
            }
            return;
        }

        navigate(`/checkout/${tierName}`);
    };

    return (
        <section id="pricing" className="py-24 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: [0.21, 1.02, 0.47, 0.98] }}
                        className="text-3xl md:text-4xl font-black mb-4 uppercase"
                    >
                        CHOOSE YOUR PATH
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1, duration: 0.7 }}
                        className="text-muted-silver max-w-2xl mx-auto text-sm"
                    >
                        Select the tier that aligns with your trading goals.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {tiers.map((tier, index) => (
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
                            whileHover={{ scale: 1.03, y: -5 }}
                            className={`glass-card p-10 flex flex-col relative ${tier.popular ? 'border-electric-blue/50 ring-1 ring-electric-blue/40' : ''}`}
                        >
                            {tier.popular && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.15 + 0.3, duration: 0.5 }}
                                    className="absolute -top-4 left-1/2 -translate-x-1/2 bg-electric-blue text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
                                >
                                    Most Popular
                                </motion.div>
                            )}

                            <div className="mb-8">
                                <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                                <div className="flex items-baseline mb-4">
                                    <span className="text-5xl font-black">{tier.price}</span>
                                    <span className="text-muted-silver ml-2">/one-time</span>
                                </div>
                                <p className="text-muted-silver text-sm">{tier.description}</p>
                            </div>

                            <ul className="space-y-4 mb-10 flex-grow">
                                {tier.features.map((feature, fIndex) => (
                                    <motion.li
                                        key={fIndex}
                                        initial={{ opacity: 0, x: -10 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.15 + fIndex * 0.05 + 0.2, duration: 0.5 }}
                                        className="flex items-center text-sm text-gray-300"
                                    >
                                        <Check className="h-4 w-4 text-electric-blue mr-3 flex-shrink-0" />
                                        {feature}
                                    </motion.li>
                                ))}
                            </ul>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handlePurchase(tier.name)}
                                className={`w-full py-4 rounded-xl font-bold transition-all duration-300 ${tier.popular ? 'bg-electric-blue text-white hover:glow-blue shadow-lg shadow-electric-blue/20' : 'bg-white/5 text-white hover:bg-white/10'}`}
                            >
                                {tier.name === 'Institutional' ? 'Apply for Mentorship' : `Purchase ${tier.name} Access`}
                            </motion.button>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Elite Intake Modal */}
            <AnimatePresence>
                {isApplying && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl px-4"
                    >
                        <div className="max-w-md w-full text-center">
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", damping: 20 }}
                                className="relative mb-12"
                            >
                                <div className="absolute inset-0 bg-electric-blue/20 blur-[100px] rounded-full animate-pulse" />
                                <div className="relative z-10 w-32 h-32 mx-auto rounded-3xl border border-white/10 bg-white/5 flex items-center justify-center shadow-2xl">
                                    {appStep < 4 ? (
                                        <Loader2 className="w-12 h-12 text-electric-blue animate-spin" />
                                    ) : (
                                        <ShieldCheck className="w-12 h-12 text-green-400" />
                                    )}
                                </div>
                            </motion.div>

                            <motion.h3
                                key={appStep}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-2xl font-black uppercase tracking-widest mb-4"
                            >
                                {appStep === 1 && "Verifying Internal Credentials..."}
                                {appStep === 2 && "Running Security Protocols..."}
                                {appStep === 3 && "Establishing Secure Connection..."}
                                {appStep === 4 && "Eligibility Confirmed"}
                                {appStep === 5 && "Intake Registered"}
                            </motion.h3>

                            <div className="space-y-3">
                                {[
                                    { step: 1, label: "Institutional ID Verification" },
                                    { step: 2, label: "Risk Management Profile Scan" },
                                    { step: 3, label: "Net-Worth Eligibility Check" },
                                    { step: 4, label: "Secure Link Generation" },
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{
                                            opacity: appStep >= item.step ? 1 : 0.3,
                                            x: 0
                                        }}
                                        className="flex items-center gap-3 bg-white/5 p-4 rounded-xl border border-white/5"
                                    >
                                        {appStep > item.step ? (
                                            <Check className="w-4 h-4 text-green-400" />
                                        ) : appStep === item.step ? (
                                            <Loader2 className="w-4 h-4 text-electric-blue animate-spin" />
                                        ) : (
                                            <div className="w-4 h-4 rounded-full border border-white/20" />
                                        )}
                                        <span className="text-xs font-bold uppercase tracking-widest">
                                            {item.label}
                                        </span>
                                    </motion.div>
                                ))}
                                {appStep === 4 && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-center"
                                    >
                                        <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
                                            <ShieldCheck className="w-8 h-8 text-green-500" />
                                        </div>
                                        <h4 className="text-xl font-black uppercase tracking-widest text-white mb-2 underline underline-offset-8 decoration-green-500">
                                            ELIGIBILITY CONFIRMED
                                        </h4>
                                        <p className="text-muted-silver text-xs uppercase tracking-[0.2em]">
                                            INITIATING DIRECT CONNECTION...
                                        </p>
                                    </motion.div>
                                )}

                                {appStep === 5 && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-center"
                                    >
                                        <div className="w-20 h-20 rounded-full bg-electric-blue/20 border border-electric-blue/30 flex items-center justify-center mx-auto mb-6">
                                            <MessageSquare className="w-10 h-10 text-electric-blue" />
                                        </div>
                                        <h4 className="text-2xl font-black uppercase tracking-widest text-electric-blue mb-3">
                                            INTAKE REGISTERED
                                        </h4>
                                        <p className="text-muted-silver text-sm uppercase tracking-[0.2em] max-w-xs mx-auto mb-8">
                                            Our senior analyst will contact you directly at <span className="text-white">{currentUser?.email}</span>.
                                        </p>
                                        <button
                                            onClick={() => setIsApplying(false)}
                                            className="px-8 py-3 bg-white/5 border border-white/10 hover:border-white/20 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] transition-all"
                                        >
                                            CLOSE TERMINAL
                                        </button>
                                    </motion.div>
                                )}
                            </div>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 7 }}
                                className="mt-8 text-muted-silver text-[10px] uppercase font-bold tracking-[0.2em] animate-pulse"
                            >
                                Redirecting to Secured Booking Portal...
                            </motion.p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default Pricing;
