import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PaymentSuccess = () => {
    const { currentUser } = useAuth();
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Confetti Effect
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const pieces: any[] = [];
        const numberOfPieces = 200;
        const colors = ['#00E5FF', '#A855F7', '#10B981', '#ffffff'];

        for (let i = 0; i < numberOfPieces; i++) {
            pieces.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                rotation: Math.random() * 360,
                speed: Math.random() * 3 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 5 + 2
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            pieces.forEach((p) => {
                p.y += p.speed;
                p.rotation += p.speed;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();

                if (p.y > canvas.height) {
                    p.y = -10;
                    p.x = Math.random() * canvas.width;
                }
            });

            requestAnimationFrame(animate);
        };

        animate();

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Scroll top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-black pt-20 pb-12 flex flex-col items-center justify-center relative overflow-hidden">
            <canvas
                ref={canvasRef}
                className="absolute inset-0 pointer-events-none z-0"
            />

            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/10 rounded-full blur-[120px] pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="glass-card max-w-2xl w-full p-12 text-center relative z-10 border border-green-500/20"
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_#22c55e]"
                >
                    <CheckCircle className="w-12 h-12 text-black" />
                </motion.div>

                <h1 className="text-4xl md:text-5xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-green-400">
                    PAYMENT SUCCESSFUL
                </h1>

                <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                    Welcome to the elite circle. Your transaction has been verified securely.
                </p>

                <div className="bg-white/5 rounded-xl p-6 mb-8 text-left border border-white/10">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-muted-silver mb-4">Next Steps</h3>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-electric-blue/20 text-electric-blue flex items-center justify-center text-xs font-bold mt-0.5">1</div>
                            <p className="text-sm text-gray-300">Our admin team is now verifying your transaction hash. This typically takes 1-12 hours.</p>
                        </li>
                        <li className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-electric-blue/20 text-electric-blue flex items-center justify-center text-xs font-bold mt-0.5">2</div>
                            <p className="text-sm text-gray-300">You will receive an email confirmation once your premium access is activated.</p>
                        </li>
                        <li className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-electric-blue/20 text-electric-blue flex items-center justify-center text-xs font-bold mt-0.5">3</div>
                            <p className="text-sm text-gray-300">While you wait, head to the Help Center to join the official Discord server.</p>
                        </li>
                    </ul>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        to="/dashboard"
                        className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 group"
                    >
                        <LayoutDashboard className="w-4 h-4" />
                        CHECK DASHBOARD ACCESS
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                        to="/"
                        className="px-8 py-4 rounded-xl font-bold text-sm uppercase tracking-widest text-muted-silver hover:text-white hover:bg-white/5 transition-all w-full sm:w-auto"
                    >
                        Return Home
                    </Link>
                </div>

                {!currentUser && (
                    <p className="mt-8 text-xs text-muted-silver">
                        Please ensure you create an account with the *same email* used for payment if you haven't already.
                    </p>
                )}
            </motion.div>
        </div>
    );
};

export default PaymentSuccess;
