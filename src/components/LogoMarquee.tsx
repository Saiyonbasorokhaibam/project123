import { motion } from 'framer-motion';

const logos = [
    "TRADINGVIEW",
    "METATRADER",
    "EXPERT ADVISOR",
    "FUNDAMENTAL NEWS",
    "TECHNICAL ANALYSIS",
    "PSYCHOLOGY"
];

const LogoMarquee = () => {
    // Triple the logos to ensure seamless looping at any screen width
    const marqueeLogos = [...logos, ...logos, ...logos];

    return (
        <div className="mt-24 border-y border-white/5 py-10 overflow-hidden relative">
            {/* Side Fades for Premium Look */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10"></div>
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10"></div>

            <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.4em] mb-10 text-center">
                POWERING THE NEXT GENERATION OF TRADERS
            </p>

            <div className="flex relative">
                <motion.div
                    className="flex flex-nowrap gap-16 md:gap-24 items-center"
                    animate={{
                        x: [0, -1035], // Adjust this value based on total width of one set of logos
                    }}
                    transition={{
                        duration: 25, // Slow, premium speed
                        repeat: Infinity,
                        ease: "linear",
                    }}
                >
                    {marqueeLogos.map((logo, index) => (
                        <div
                            key={index}
                            className="text-xl md:text-3xl font-black text-white/20 whitespace-nowrap hover:text-electric-blue/50 transition-colors duration-500 cursor-default"
                        >
                            {logo}
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default LogoMarquee;
