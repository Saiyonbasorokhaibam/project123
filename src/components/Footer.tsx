
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-black border-t border-white/5 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-2">
                        <span className="text-2xl font-heading font-extrabold tracking-tighter mb-6 block">
                            PERFECTFX EGO BULL ACADEMY<span className="text-electric-blue">.</span>
                        </span>
                        <p className="text-muted-silver max-w-sm mb-6">
                            The world's leading educational platform for institutional trading mastery.
                            Built for the disciplined, designed for the elite.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-6 uppercase text-sm tracking-widest">Platform</h4>
                        <ul className="space-y-4 text-muted-silver text-sm">
                            <li><Link to="/academy" className="hover:text-electric-blue transition-colors">Academy</Link></li>
                            <li><Link to="/" className="hover:text-electric-blue transition-colors">Terminal</Link></li>
                            <li><a href="/#pricing" className="hover:text-electric-blue transition-colors">Pricing</a></li>
                            <li><Link to="/login?mode=signup" className="hover:text-electric-blue transition-colors">Create Account</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-6 uppercase text-sm tracking-widest">Legal</h4>
                        <ul className="space-y-4 text-muted-silver text-sm">
                            <li><Link to="/terms" className="hover:text-electric-blue transition-colors">Terms of Service</Link></li>
                            <li><Link to="/privacy" className="hover:text-electric-blue transition-colors">Privacy Policy</Link></li>
                            <li><Link to="/risk" className="hover:text-electric-blue transition-colors">Risk Disclaimer</Link></li>
                        </ul>
                    </div>
                </div>


                <div className="border-t border-white/5 pt-10">
                    <div className="max-w-4xl mx-auto mb-8">
                        <p className="text-[10px] text-muted-silver/60 leading-relaxed text-center">
                            <span className="text-red-400/80 font-semibold">RISK DISCLAIMER:</span> Trading financial markets involves substantial risk and may not be suitable for all investors.
                            Past performance is not indicative of future results. The content provided by PerfectFX Ego Bull Academy is for educational purposes only and does not constitute financial advice.
                            You should carefully consider your investment objectives, level of experience, and risk appetite before trading.
                        </p>
                    </div>

                    <p className="text-muted-silver/50 text-xs text-center">
                        © {new Date().getFullYear()} PERFECTFX EGO BULL ACADEMY. ALL RIGHTS RESERVED.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
