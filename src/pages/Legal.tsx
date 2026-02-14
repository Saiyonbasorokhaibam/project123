import { motion } from 'framer-motion';
import { ArrowLeft, Shield, Scale, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';

const LegalLayout = ({ title, subtitle, icon: Icon, children, date }: { title: string, subtitle: string, icon: any, children: React.ReactNode, date: string }) => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-electric-blue/10 to-transparent pointer-events-none" />
            <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-deep-indigo/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <Link to="/" className="inline-flex items-center gap-2 text-muted-silver hover:text-white transition-colors mb-12 group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-bold uppercase tracking-wider">Back to Academy</span>
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16"
                >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-electric-blue to-deep-indigo flex items-center justify-center mb-8 shadow-lg shadow-electric-blue/20">
                        <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black uppercase mb-4 tracking-tight">{title}</h1>
                    <p className="text-xl text-muted-silver max-w-2xl">{subtitle}</p>
                    <div className="mt-8 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-muted-silver/60">
                        <span>Last Updated: {date}</span>
                        <span className="w-1 h-1 rounded-full bg-electric-blue" />
                        <span>Reference: EGO-LEGAL-{new Date().getFullYear()}</span>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-8 md:p-12 prose prose-invert max-w-none prose-headings:font-bold prose-headings:uppercase prose-h2:text-white prose-h2:mt-12 prose-h2:mb-6 prose-p:text-muted-silver prose-p:leading-relaxed prose-li:text-muted-silver prose-strong:text-white"
                >
                    {children}
                </motion.div>
            </div>
        </div>
    );
};

export const TermsOfService = () => (
    <LegalLayout
        title="Terms of Service"
        subtitle="Operational guidelines and user agreements for the Perfect FX Ego Bull Academy platform."
        icon={Scale}
        date="February 07, 2026"
    >
        <div className="space-y-8 text-sm md:text-base">
            <p>Welcome to <strong>Perfect FX Ego Bull Academy</strong>. By accessing our platform, implementing our strategies, or utilizing our trading tools, you agree to be bound by these Terms of Service. These terms constitute a legally binding agreement between you and the Academy.</p>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Intellectual Property Rights</h3>
            <p>All content, trading algorithms, educational materials, and proprietary methodologies presented on this platform are the exclusive intellectual property of Perfect FX Ego Bull Academy. Unauthorized reproduction, distribution, or reverse engineering of our trading systems is strictly prohibited and will result in immediate termination of access and potential legal action.</p>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">2. User License & Access</h3>
            <p>Upon registration, you are granted a limited, non-exclusive, non-transferable license to access the Academy's materials for personal educational use. You agree not to:</p>
            <ul className="list-disc pl-6 space-y-2 marker:text-electric-blue">
                <li>Share your login credentials with third parties.</li>
                <li>Record, screen-capture, or redistribute live trading sessions.</li>
                <li>Use our proprietary indicators for commercial resale.</li>
            </ul>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Membership & Payments</h3>
            <p>Subscription fees are billed in advance on a recurring basis. Refunds are processed solely at the discretion of the Academy administration and are generally not provided for partial months of service. We reserve the right to modify pricing with 30 days notice.</p>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">4. Code of Conduct</h3>
            <p>The Academy maintains a strict professional environment. Any form of harassment, hate speech, or solicitation within our community channels (Discord, Forums) will result in an immediate ban without refund.</p>
        </div>
    </LegalLayout>
);

export const PrivacyPolicy = () => (
    <LegalLayout
        title="Privacy Policy"
        subtitle="How we protect, process, and manage your institutional data and trading identity."
        icon={Shield}
        date="February 07, 2026"
    >
        <div className="space-y-8 text-sm md:text-base">
            <p>At <strong>Perfect FX Ego Bull Academy</strong>, we prioritize the security of your personal and financial information. This Privacy Policy outlines our data handling practices in compliance with global data protection standards.</p>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Information Collection</h3>
            <p>We collect information necessary to provide our educational and analytical services, including:</p>
            <ul className="list-disc pl-6 space-y-2 marker:text-electric-blue">
                <li>Identity Verification (KYC) data for compliance.</li>
                <li>Trading performance metrics for personalized coaching.</li>
                <li>Device and connection logs for security auditing.</li>
            </ul>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">2. Data Usage & Security</h3>
            <p>Your data is processed on encrypted servers with military-grade security protocols. We use your information solely to:</p>
            <ul className="list-disc pl-6 space-y-2 marker:text-electric-blue">
                <li>Authenticate your access to the Terminal and Dashboard.</li>
                <li>Analyze trading patterns to improve our educational curriculum.</li>
                <li>Process payments and manage subscription status.</li>
            </ul>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Third-Party Disclosures</h3>
            <p>We do not sell, trade, or rent your personal identification information to others. We may share generic aggregated demographic information not linked to any personal identification information regarding visitors and users with our business partners and trusted affiliates.</p>
        </div>
    </LegalLayout>
);

export const RiskDisclaimer = () => (
    <LegalLayout
        title="Risk Disclaimer"
        subtitle="Critical information regarding the inherent risks of financial markets and leveraged trading."
        icon={AlertTriangle}
        date="February 07, 2026"
    >
        <div className="space-y-8 text-sm md:text-base">
            <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-xl mb-8">
                <p className="text-red-400 font-bold m-0 uppercase tracking-wide text-xs">High Risk Warning</p>
                <p className="text-red-200 mt-2 text-sm italic">Trading foreign exchange (Forex) and CFDs on margin carries a high level of risk and may not be suitable for all investors.</p>
            </div>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">1. General Risk Warning</h3>
            <p>The high degree of leverage associated with trading can work against you as well as for you. Before deciding to trade foreign exchange, you should carefully consider your investment objectives, level of experience, and risk appetite. The possibility exists that you could sustain a loss of some or all of your initial investment and therefore you should not invest money that you cannot afford to lose.</p>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">2. No Financial Advice</h3>
            <p>All opinions, news, research, analyses, prices, or other information contained on this website or within the Perfect FX Ego Bull Academy curriculum is provided as general market commentary and does not constitute investment advice. The Academy will not accept liability for any loss or damage, including without limitation to, any loss of profit, which may arise directly or indirectly from use of or reliance on such information.</p>

            <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Educational Purpose</h3>
            <p>The content provided is strictly for educational purposes. We provide the tools and knowledge to understand the markets, but the decision to execute any specific trade is ultimately yours. Past performance of any trading system or methodology is not necessarily indicative of future results.</p>
        </div>
    </LegalLayout>
);
