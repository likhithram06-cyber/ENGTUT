import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageBubble } from './MessageBubble';
import { SuggestionChips } from './SuggestionChips';
import { PersonalitySelector } from './PersonalitySelector';

/**
 * ChatPanel - The Right side chat interface
 */
export const ChatPanel = ({
    messages,
    onSend,
    personality,
    onPersonalityChange,
    isLoading,
    suggestions,
    onSuggestionClick
}) => {
    const scrollRef = useRef();
    const inputRef = useRef();

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const val = inputRef.current.value.trim();
        if (val && !isLoading) {
            onSend(val);
            inputRef.current.value = "";
        }
    };

    return (
        <div className="h-screen w-full flex flex-col bg-brand-panel border-l border-brand-border/50 relative">
            {/* Header - Personality Selector */}
            <div className="absolute top-6 right-8 z-20 flex flex-col items-end gap-2">
                <span className="text-[10px] uppercase tracking-widest text-brand-text-secondary font-bold opacity-60">Mood / Tone</span>
                <PersonalitySelector current={personality} onSelect={onPersonalityChange} />
            </div>

            {/* Message History */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-8 pt-28 pb-10 custom-scrollbar relative"
            >
                <div className="max-w-3xl mx-auto space-y-2">
                    {messages.map((msg, i) => (
                        <MessageBubble key={i} message={msg.text} isAI={msg.isAI} />
                    ))}

                    <AnimatePresence>
                        {isLoading && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex justify-start mb-6"
                            >
                                <div className="bg-brand-panel border-l-2 border-brand-gold/40 rounded-3xl rounded-tl-sm px-6 py-4 flex items-center space-x-2">
                                    <div className="w-1.5 h-1.5 bg-brand-gold rounded-full animate-pulse" />
                                    <div className="w-1.5 h-1.5 bg-brand-gold rounded-full animate-pulse delay-75" />
                                    <div className="w-1.5 h-1.5 bg-brand-gold rounded-full animate-pulse delay-150" />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="pt-4">
                        <SuggestionChips
                            suggestions={suggestions}
                            onSelect={onSuggestionClick}
                        />
                    </div>
                </div>
            </div>

            {/* Input Bar */}
            <div className="p-8 bg-gradient-to-t from-brand-bg via-brand-bg to-transparent">
                <form
                    onSubmit={handleSubmit}
                    className="max-w-3xl mx-auto relative group"
                >
                    <div
                        className="absolute -inset-[1px] bg-gradient-to-r from-brand-gold/20 via-brand-gold/50 to-brand-gold/20 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"
                    />
                    <div className="relative flex bg-brand-surface border border-brand-border rounded-2xl overflow-hidden shadow-2xl">
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Speak your mind..."
                            className="flex-1 bg-transparent px-6 py-4.5 text-brand-text-primary text-[15px] focus:outline-none placeholder:text-brand-text-secondary/50"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`px-8 transition-all duration-300 flex items-center justify-center ${isLoading
                                    ? 'bg-brand-border text-brand-text-secondary cursor-wait'
                                    : 'bg-brand-gold/10 text-brand-gold hover:bg-brand-gold hover:text-brand-bg cursor-pointer'
                                }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                        </button>
                    </div>
                    <p className="mt-3 text-center text-xs text-brand-text-secondary font-mono tracking-widest opacity-40 uppercase">
                        Powered by AI • Real-time Sync
                    </p>
                </form>
            </div>
        </div>
    );
};
