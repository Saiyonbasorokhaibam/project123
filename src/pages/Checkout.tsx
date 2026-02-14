import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    Copy,
    Check,
    ArrowRight,
    Wallet,
    Building2,
    QrCode,
    AlertCircle,
    Loader2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const assets = [
    { id: 'usdt_trc20', name: 'USDT (TRC20)', address: 'TXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    { id: 'usdt_erc20', name: 'USDT (ERC20)', address: '0xXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX' },
    { id: 'btc', name: 'BTC', address: 'bc1qxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    { id: 'eth', name: 'ETH', address: '0xXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX' }
];

const tiers = {
    'Standard': {
        price: '$299',
        features: ['Core Trading Modules', 'Discord Access', 'Weekly Breakdowns']
    },
    'Elite': {
        price: '$599',
        features: ['Everything in Standard', 'Mastermind Group', 'Advanced Progress']
    },
    'Institutional': {
        price: '$1,499',
        features: ['Everything in Elite', '1-on-1 Coaching', 'Custom Trading Plan']
    }
};

const Checkout = () => {
    const { tier } = useParams<{ tier: string }>();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [method, setMethod] = useState<'crypto' | 'bank'>('crypto');
    const [selectedAsset, setSelectedAsset] = useState(assets[0]);
    const [copied, setCopied] = useState(false);
    const [txHash, setTxHash] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const tierData = tiers[tier as keyof typeof tiers] || tiers['Standard'];

    useEffect(() => {
        window.scrollTo(0, 0);
        if (!currentUser) {
            navigate('/login');
        }
    }, [currentUser, navigate]);

    const handleCopy = () => {
        navigator.clipboard.writeText(selectedAsset.address);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!txHash.trim()) {
            setError('Please enter your transaction hash or reference ID.');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            // Log the payment request in Firestore for admin verification
            const paymentId = `PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
            await setDoc(doc(db, 'payment_requests', paymentId), {
                userId: currentUser?.uid,
                userEmail: currentUser?.email,
                tier: tier,
                amount: tierData.price,
                method: method,
                asset: method === 'crypto' ? selectedAsset.name : 'Bank Transfer',
                txHash: txHash,
                status: 'pending',
                createdAt: serverTimestamp()
            });

            navigate('/payment-success');
        } catch (err) {
            console.error('Submission error:', err);
            setError('Failed to submit verification. Please try again or contact support.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-black pt-32 pb-20 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Back Link */}
                <Link to="/#pricing" className="inline-flex items-center gap-2 text-muted-silver hover:text-white transition-colors mb-8 group">
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-semibold uppercase tracking-widest">Go Back to Pricing</span>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Main Content */}
                    <div className="lg:col-span-8 space-y-8">
                        <div>
                            <h1 className="text-4xl font-black mb-3 uppercase tracking-tight">Complete Payment</h1>
                            <p className="text-muted-silver">Choose your preferred payment method and follow the steps below.</p>
                        </div>

                        {/* Payment Tabs */}
                        <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10">
                            <button
                                onClick={() => setMethod('crypto')}
                                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${method === 'crypto' ? 'bg-white text-black shadow-xl shadow-white/5' : 'text-muted-silver hover:text-white'}`}
                            >
                                <Wallet className="w-4 h-4" />
                                Cryptocurrency
                            </button>
                            <button
                                onClick={() => setMethod('bank')}
                                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${method === 'bank' ? 'bg-white text-black shadow-xl shadow-white/5' : 'text-muted-silver hover:text-white'}`}
                            >
                                <Building2 className="w-4 h-4" />
                                Bank Transfer
                            </button>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={method}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="glass-card p-10 border border-white/10"
                            >
                                {method === 'crypto' ? (
                                    <div className="space-y-8">
                                        {/* Asset Selection */}
                                        <div className="space-y-4">
                                            <label className="text-xs font-bold text-muted-silver uppercase tracking-[0.2em]">Select Asset</label>
                                            <div className="flex flex-wrap gap-3">
                                                {assets.map((asset) => (
                                                    <button
                                                        key={asset.id}
                                                        onClick={() => setSelectedAsset(asset)}
                                                        className={`px-6 py-3 rounded-lg text-xs font-bold transition-all border ${selectedAsset.id === asset.id ? 'bg-electric-blue border-electric-blue text-white shadow-lg shadow-electric-blue/20' : 'bg-white/5 border-white/10 text-muted-silver hover:border-white/30'}`}
                                                    >
                                                        {asset.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Address Area */}
                                        <div className="space-y-4">
                                            <label className="text-xs font-bold text-muted-silver uppercase tracking-[0.2em]">Deposit Address</label>
                                            <div className="relative group">
                                                <div className="w-full bg-black/50 border border-white/10 rounded-xl px-5 py-5 pr-16 font-mono text-sm text-white break-all">
                                                    {selectedAsset.address}
                                                </div>
                                                <button
                                                    onClick={handleCopy}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white text-white hover:text-black rounded-lg transition-all"
                                                >
                                                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* QR Code Placeholder */}
                                        <div className="flex items-center gap-8 p-6 bg-white/[0.02] rounded-2xl border border-white/5">
                                            <div className="w-32 h-32 bg-white p-2 rounded-xl">
                                                <div className="w-full h-full bg-black flex items-center justify-center">
                                                    <QrCode className="w-16 h-16 text-white opacity-20" />
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-bold mb-2 uppercase tracking-wide">Scan with your wallet</h4>
                                                <p className="text-xs text-muted-silver leading-relaxed max-w-xs">
                                                    Open your crypto wallet (Binance, Trust Wallet, etc.) and scan this QR code to confirm payment.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-8">
                                        <div className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-1">
                                                    <span className="text-[10px] uppercase tracking-widest text-muted-silver">Account Name</span>
                                                    <p className="text-sm font-bold uppercase">PERFECT FX EGO BULL ACADEMY</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-[10px] uppercase tracking-widest text-muted-silver">Bank Name</span>
                                                    <p className="text-sm font-bold">State Bank of India (SBI)</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-[10px] uppercase tracking-widest text-muted-silver">Account Number</span>
                                                    <p className="text-sm font-bold tracking-wider">40159108948</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-[10px] uppercase tracking-widest text-muted-silver">IFSC Code</span>
                                                    <p className="text-sm font-bold tracking-wider">SBIN0005246</p>
                                                </div>
                                                <div className="space-y-1 md:col-span-2">
                                                    <span className="text-[10px] uppercase tracking-widest text-muted-silver">Branch</span>
                                                    <p className="text-sm font-bold uppercase">BISHNUPUR</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                            <p className="text-xs leading-relaxed">
                                                Bank transfers may take 1-3 business days to reflect. Please ensure you include your email address as a reference for faster processing.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="glass-card p-8 border border-white/10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-electric-blue/10 rounded-full blur-3xl -mr-16 -mt-16"></div>

                            <div className="relative z-10">
                                <span className="inline-block px-3 py-1 bg-electric-blue/20 text-electric-blue text-[10px] font-black uppercase tracking-widest rounded-full mb-6">
                                    {tier} Membership
                                </span>
                                <h3 className="text-2xl font-black mb-1">{tier} Trader</h3>
                                <div className="flex items-baseline mb-8">
                                    <span className="text-4xl font-black">{tierData.price}</span>
                                    <span className="text-muted-silver text-xs ml-2">/lifetime</span>
                                </div>

                                <ul className="space-y-4 mb-8">
                                    {tierData.features.map((f, i) => (
                                        <li key={i} className="flex items-center gap-3 text-xs text-gray-300">
                                            <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center">
                                                <Check className="w-3 h-3 text-electric-blue" />
                                            </div>
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Verification Form */}
                        <div className="glass-card p-8 border border-white/10">
                            <h4 className="font-bold mb-6 uppercase tracking-widest text-sm flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-electric-blue/20 text-electric-blue flex items-center justify-center text-[10px] font-black">2</div>
                                Step 02: Verification
                            </h4>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-muted-silver uppercase tracking-widest">Transaction Hash / Ref ID</label>
                                    <input
                                        type="text"
                                        placeholder="Paste your hash here"
                                        value={txHash}
                                        onChange={(e) => setTxHash(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-electric-blue/50 transition-all"
                                    />
                                </div>

                                {error && (
                                    <p className="text-[10px] text-red-500 font-semibold">{error}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-white text-black rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-electric-blue hover:text-white transition-all shadow-xl shadow-white/5"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            Confirm Transaction
                                            <ArrowRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </form>

                            <p className="mt-6 text-[10px] text-muted-silver text-center leading-relaxed">
                                Once your transfer is finished, click below to submit your transaction hash for verification.
                                Our team will process it within 24 hours.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
