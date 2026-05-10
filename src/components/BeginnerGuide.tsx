import React from 'react';
import { HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const TRADING_GLOSSARY: Record<string, { title: string; explanation: string }> = {
  'candlestick': {
    title: 'Candlestick',
    explanation: 'A way to show price movement. Each "candle" shows where price started, ended, and the highest/lowest it went during a set time.'
  },
  'support': {
    title: 'Support',
    explanation: 'A "floor" where price usually stops falling. Buyers tend to step in here and push the price back up.'
  },
  'resistance': {
    title: 'Resistance',
    explanation: 'A "ceiling" where price usually stops rising. Sellers tend to step in here and push the price back down.'
  },
  'trend': {
    title: 'Trend',
    explanation: 'The general direction price is moving. An "Uptrend" means prices are making higher highs, while a "Downtrend" means lower lows.'
  },
  'liquidity': {
    title: 'Liquidity',
    explanation: 'Think of this as "fuel". It is where many buy or sell orders are sitting. Big players often target these zones to enter their trades.'
  },
  'stop loss': {
    title: 'Stop Loss (SL)',
    explanation: 'Your safety net. An order that automatically closes your trade if price goes too far against you, protecting your account.'
  },
  'take profit': {
    title: 'Take Profit (TP)',
    explanation: 'Your exit point. An order that automatically closes your trade when you reach your target profit.'
  },
  'risk management': {
    title: 'Risk Management',
    explanation: 'The rules you follow to protect your money. For example, never risking more than 1% of your account on one trade.'
  },
  'pip': {
    title: 'Pip',
    explanation: 'Short for "percentage in point". It is the smallest unit of movement in a currency price.'
  },
  'leverage': {
    title: 'Leverage',
    explanation: 'Using borrowed money to trade larger amounts. It can increase profits but also increases the risk of big losses.'
  }
};

export const GlossaryModal = ({ term, onClose }: { term: string | null; onClose: () => void }) => {
  const data = term ? TRADING_GLOSSARY[term.toLowerCase()] : null;
  
  return (
    <AnimatePresence>
      {term && data && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[calc(100%-3rem)] max-w-sm z-[101] glass-card p-6 rounded-3xl border border-primary/30 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <HelpCircle size={18} />
              </div>
              <h4 className="font-bold text-white uppercase tracking-widest text-xs">
                {data.title}
              </h4>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {data.explanation}
            </p>
            <button 
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest"
            >
              Got it
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export const ExplainableText = ({ text }: { text: string }) => {
  const [activeTerm, setActiveTerm] = React.useState<string | null>(null);

  // Simple regex to find glossary terms in the text (case insensitive)
  const terms = Object.keys(TRADING_GLOSSARY);
  const parts = text.split(new RegExp(`(${terms.join('|')})`, 'gi'));

  return (
    <div className="relative">
      <p className="inline leading-relaxed">
        {parts.map((part, i) => {
          const lowerPart = part.toLowerCase();
          const termData = TRADING_GLOSSARY[lowerPart] || terms.find(t => lowerPart.includes(t)) ? TRADING_GLOSSARY[terms.find(t => lowerPart.includes(t))!] : null;

          if (termData) {
            return (
              <span 
                key={i} 
                onClick={() => setActiveTerm(lowerPart)}
                className="cursor-help border-b border-dotted border-primary/60 text-primary/90 hover:bg-primary/5 transition-colors px-0.5 rounded"
              >
                {part}
              </span>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </p>

      <GlossaryModal term={activeTerm} onClose={() => setActiveTerm(null)} />
    </div>
  );
};
