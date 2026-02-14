import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface Message {
    id: number;
    text: string;
    sender: 'bot' | 'user';
    timestamp: Date;
}

const KNOWLEDGE_BASE = [
    {
        keywords: ['hello', 'hi', 'hey', 'start', 'greetings'],
        response: "Greetings, trader. I am the Ego AI Assistant. I can help you with course details, pricing plan breakdowns, or navigating the academy. How may I assist you?"
    },
    {
        keywords: ['price', 'cost', 'much', 'pay', 'subscription', 'plan', 'money'],
        response: "We offer three exclusive tiers: Standard ($299), Elite ($599 - Most Popular), and Institutional ($1,499). All distinct paths to profitability with lifetime access."
    },
    {
        keywords: ['standard', 'basic', 'starter'],
        response: "The Standard Tier ($299) is perfect for rising traders. It includes Core Trading Modules, Standard Discord Access, and Weekly Market Breakdowns."
    },
    {
        keywords: ['elite', 'middle', 'recommended'],
        response: "The Elite Tier ($599) is the choice for serious professionals. It adds Institutional Flow logic, our Private Mastermind Group, and Advanced Risk Models."
    },
    {
        keywords: ['institutional', 'mentor', 'coaching', '1-on-1', 'vip'],
        response: "The Institutional Tier ($1,499) is the pinnacle. It includes everything in Elite plus Weekly 1-on-1 Coaching, a Custom Trading Plan, and Prop Firm Funding Prep."
    },
    {
        keywords: ['academy', 'course', 'learn', 'teach', 'study', 'curriculum', 'education'],
        response: "Our Academy is divided into phases. Phase 1 covers Market Fundamentals like Liquidity and Structure. Phase 2 covers Execution Mastery, including Sniper Entries and Drawdown Management."
    },
    {
        keywords: ['login', 'sign in', 'account', 'dashboard', 'access'],
        response: "Access your command center by clicking the 'login' button in the top navigation bar. Credentials are provided upon enrollment."
    },
    {
        keywords: ['support', 'help', 'contact', 'issue', 'bug'],
        response: "For technical assistance, please reach out via our Discord server. Elite and Institutional members receive priority support channels."
    },
    {
        keywords: ['strategy', 'trading', 'system', 'method', 'setup'],
        response: "We teach a proprietary institutional flow strategy. We focus on liquidity traps, market structure shifts, and high-RR setups."
    },
    {
        keywords: ['risk', 'drawdown', 'management', 'losing', 'loss'],
        response: "Risk management is our cornerstone. We teach you how to calculate position size, manage drawdowns, and protect your capital like a hedge fund."
    },
    {
        keywords: ['discord', 'community', 'chat', 'group'],
        response: "Our Discord community is where the action happens. Connect with other traders, share charts, and get live updates. Access is included in all plans."
    },
    {
        keywords: ['refund', 'guarantee', 'cancel'],
        response: "We stand by our education. Please refer to our Terms of Service regarding our satisfaction policies, or contact support for specific case handling."
    },
    {
        keywords: ['who', 'creator', 'founder', 'team'],
        response: "Perfect FX Ego Bull Academy was founded by elite institutional traders to bridge the gap between retail and smart money concepts."
    }
];

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [chatHistory, setChatHistory] = useState<Message[]>([
        {
            id: 1,
            text: "Welcome to the Perfect FX Ego Bull Academy. Knowledge is leverage. How can I assist your trading journey today?",
            sender: 'bot',
            timestamp: new Date()
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, isOpen]);

    const handleSendMessage = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!message.trim()) return;

        const userMsg: Message = {
            id: Date.now(),
            text: message,
            sender: 'user',
            timestamp: new Date()
        };

        setChatHistory(prev => [...prev, userMsg]);
        const currentMessage = message; // Store message for processing
        setMessage(''); // Clear input immediately
        setIsTyping(true);

        // Simulate AI processing
        setTimeout(() => {
            const lowerMsg = currentMessage.toLowerCase();
            let botResponse = "I am streamlined to assist with Perfect FX Ego Bull Academy inquiries only. Please ask about our pricing, courses, or trading philosophy.";

            const match = KNOWLEDGE_BASE.find(item =>
                item.keywords.some(keyword => lowerMsg.includes(keyword))
            );

            if (match) {
                botResponse = match.response;
            }

            const botMsg: Message = {
                id: Date.now() + 1,
                text: botResponse,
                sender: 'bot',
                timestamp: new Date()
            };

            setChatHistory(prev => [...prev, botMsg]);
            setIsTyping(false);
        }, 1200);
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="glass-card mb-4 w-[350px] md:w-[380px] h-[500px] flex flex-col shadow-2xl shadow-electric-blue/20 overflow-hidden border border-electric-blue/30"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-electric-blue/10 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-2 h-2 rounded-full bg-green-500 absolute top-0 right-0 animate-pulse"></div>
                                    <Bot className="w-6 h-6 text-electric-blue" />
                                </div>
                                <div>
                                    <span className="font-black text-sm tracking-wider text-white uppercase block">EGO BULL AI ASSISTANT</span>
                                    <span className="text-[10px] text-electric-blue uppercase tracking-widest">Online</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-muted-silver hover:text-white transition-colors hover:rotate-90 duration-300"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Chat Area */}
                        <div className="flex-grow p-4 overflow-y-auto custom-scrollbar flex flex-col gap-4 bg-black/80">
                            {chatHistory.map((msg) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${msg.sender === 'user'
                                            ? 'bg-electric-blue text-white rounded-tr-none shadow-lg shadow-electric-blue/20'
                                            : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'
                                            }`}
                                    >
                                        {msg.text}
                                    </div>
                                </motion.div>
                            ))}
                            {isTyping && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex justify-start"
                                >
                                    <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-4 flex gap-1 items-center">
                                        <div className="w-1.5 h-1.5 bg-electric-blue rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-electric-blue rounded-full animate-bounce delay-100"></div>
                                        <div className="w-1.5 h-1.5 bg-electric-blue rounded-full animate-bounce delay-200"></div>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-black/60 backdrop-blur-sm">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Ask about crypto, courses, or signals..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-electric-blue/50 focus:bg-white/10 transition-all text-white placeholder:text-gray-500"
                                />
                                <button
                                    type="submit"
                                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all ${message.trim()
                                        ? 'text-electric-blue hover:bg-electric-blue/10'
                                        : 'text-gray-600 cursor-not-allowed'
                                        }`}
                                    disabled={!message.trim()}
                                >
                                    <Send className="h-4 w-4" />
                                </button>
                            </div>
                            <p className="text-[9px] text-center text-muted-silver mt-2 uppercase tracking-widest opacity-40">
                                AI Powered • Perfect FX Systems
                            </p>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-electric-blue flex items-center justify-center text-white shadow-[0_0_30px_rgba(59,130,246,0.6)] relative group z-50 hover:bg-white hover:text-electric-blue transition-colors duration-300"
            >
                <div className="absolute inset-0 rounded-full bg-electric-blue animate-ping opacity-20 group-hover:opacity-40"></div>
                {isOpen ? <X className="h-6 w-6 md:h-7 md:w-7 relative z-10" /> : <MessageSquare className="h-6 w-6 md:h-7 md:w-7 relative z-10" />}
            </motion.button>
        </div>
    );
};

export default AIChatbot;
