import React, { useState, useRef } from 'react';
import { User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, query, where, getDocs, writeBatch, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MT5Trade, ImportBatch } from '../types';
import { parseMT5CSV, parseMT5HTML, calculateImportMetrics } from '../services/mt5Parser';
import { analyzeMT5Batch } from '../services/geminiService';
import { 
  FileUp, 
  CheckCircle2, 
  AlertCircle, 
  Upload, 
  FileText, 
  Database,
  BarChart3,
  Brain,
  History,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface MT5ImportProps {
  user: User;
  onComplete?: () => void;
}

const MT5Import: React.FC<MT5ImportProps> = ({ user, onComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trades, setTrades] = useState<MT5Trade[]>([]);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [batchId, setBatchId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv') || selectedFile.type === 'text/html' || selectedFile.name.endsWith('.html')) {
        setFile(selectedFile);
        setError(null);
        setTrades([]);
        setAnalysis(null);
      } else {
        setError('Please select a valid CSV or HTML file exported from MetaTrader 5.');
        setFile(null);
      }
    }
  };

  const handleParse = async () => {
    if (!file) return;

    setParsing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        let parsedTrades: MT5Trade[] = [];

        if (file.name.endsWith('.csv')) {
          parsedTrades = parseMT5CSV(content);
        } else {
          parsedTrades = parseMT5HTML(content);
        }

        if (parsedTrades.length === 0) {
          setError('No valid trades found in the file. Ensure you exported a "History" report from MT5.');
          setParsing(false);
          return;
        }

        setTrades(parsedTrades);
        setParsing(false);
      };
      reader.readAsText(file);
    } catch (err) {
      console.error(err);
      setError('Failed to parse file.');
      setParsing(false);
    }
  };

  const handleImport = async () => {
    if (trades.length === 0) return;

    setImporting(true);
    try {
      // 1. Create Batch Record
      const metrics = calculateImportMetrics(trades);
      const batch: ImportBatch = {
        userId: user.uid,
        filename: file?.name || 'Imported Trades',
        tradeCount: trades.length,
        totalProfit: metrics?.totalProfit || 0,
        importDate: serverTimestamp(),
        platform: 'MT5'
      };

      const batchRef = await addDoc(collection(db, 'import_batches'), batch);
      setBatchId(batchRef.id);

      // 2. Save Trades in Bulk chunks (Firestore limit is 500 per batch)
      const chunkSize = 200;
      for (let i = 0; i < trades.length; i += chunkSize) {
        const chunk = trades.slice(i, i + chunkSize);
        const fbBatch = writeBatch(db);
        
        chunk.forEach(trade => {
          const tradeRef = doc(collection(db, 'mt5_trades'));
          fbBatch.set(tradeRef, {
            ...trade,
            userId: user.uid,
            batchId: batchRef.id,
            openTime: trade.openTime, // Firestore handles JS Date
            closeTime: trade.closeTime,
            createdAt: serverTimestamp()
          });
        });

        await fbBatch.commit();
      }

      setImporting(false);
      
      // 3. Trigger AI Analysis
      setAnalyzing(true);
      const aiAnalysis = await analyzeMT5Batch(trades, user.displayName || 'Trader');
      setAnalysis(aiAnalysis);
      
      // Update batch with analysis
      // For simplicity in this demo, we'll just store locally or update the doc if needed
      setAnalyzing(false);
    } catch (err) {
      console.error(err);
      setError('Import failed. Please check your connection.');
      setImporting(false);
      setAnalyzing(false);
    }
  };

  const metrics = calculateImportMetrics(trades);

  return (
    <div className="space-y-6">
      <div className="glass-card p-8 rounded-3xl border border-slate-800/50 text-center">
        {!file ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-800 rounded-2xl p-12 cursor-pointer hover:border-primary/50 transition-all group"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept=".csv,.html"
            />
            <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Upload className="text-primary" size={32} />
            </div>
            <h3 className="text-lg font-bold text-white">Import MT5 History</h3>
            <p className="text-xs text-slate-500 mt-2">Drop your .csv or .html export here</p>
            
            <div className="mt-4 p-3 bg-primary/5 border border-primary/10 rounded-xl text-left">
              <p className="text-[10px] font-bold text-primary uppercase mb-2">How to export from MT5:</p>
              <ul className="text-[9px] text-slate-400 space-y-1 list-disc ml-3">
                <li>Go to <b>Toolbox</b> (Ctrl+T) {">"} <b>History</b></li>
                <li>Right-click {">"} <b>All History</b></li>
                <li>Right-click {">"} <b>Report</b> {">"} <b>HTML/CSV</b></li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-md text-[10px] font-bold text-slate-400">Standard CSV</span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-md text-[10px] font-bold text-slate-400">HTML Statement</span>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <FileText size={20} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-white truncate max-w-[200px]">{file.name}</p>
                  <p className="text-[10px] text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <button 
                onClick={() => { setFile(null); setTrades([]); setError(null); setAnalysis(null); }}
                className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-400"
              >
                Change
              </button>
            </div>

            {trades.length === 0 ? (
              <button 
                onClick={handleParse}
                disabled={parsing}
                className="w-full py-4 rounded-2xl bg-primary text-white font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                {parsing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Parsing Data...
                  </>
                ) : (
                  <>
                    <Database size={18} />
                    Extract Trades
                  </>
                )}
              </button>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card p-4 rounded-2xl border border-slate-800 text-left space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Total Trades</p>
                    <p className="text-2xl font-display font-black text-white">{trades.length}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl border border-slate-800 text-left space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Win Rate</p>
                    <p className="text-2xl font-display font-black text-emerald-400">{metrics?.winRate.toFixed(1)}%</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl border border-slate-800 text-left space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Net Profit</p>
                    <p className={`text-2xl font-display font-black ${metrics?.totalProfit! >= 0 ? 'text-emerald-400' : 'text-primary'}`}>
                      ${metrics?.totalProfit.toFixed(2)}
                    </p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl border border-slate-800 text-left space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Avg Duration</p>
                    <p className="text-lg font-display font-black text-white">
                      {Math.floor(metrics?.avgHoldingTime! / 60)}m {Math.floor(metrics?.avgHoldingTime! % 60)}s
                    </p>
                  </div>
                </div>

                {!batchId ? (
                   <button 
                   onClick={handleImport}
                   disabled={importing}
                   className="w-full py-4 rounded-2xl bg-secondary text-white font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-secondary/20"
                 >
                    {importing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Syncing Account...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={18} />
                        Confirm Import
                      </>
                    )}
                 </button>
                ) : (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-left">
                    <CheckCircle2 size={24} />
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest">History Synced</p>
                      <p className="text-[10px] opacity-80">All records saved to TradeMind Cloud.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 justify-center">
            <AlertCircle size={14} />
            {error}
          </div>
        )}
      </div>

      {analysis ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 rounded-3xl border border-primary/20 bg-primary/5 space-y-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full translate-x-12 -translate-y-12" />
          
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                <Brain size={22} className="indigo-glow" />
             </div>
             <h3 className="text-lg font-display font-black text-white italic tracking-tight">AI Import Analysis</h3>
          </div>

          <div className="markdown-body prose prose-invert prose-xs max-w-none prose-p:text-slate-400 prose-strong:text-white prose-p:leading-relaxed">
            <Markdown>{analysis}</Markdown>
          </div>

          <button 
            onClick={onComplete}
            className="w-full py-3 rounded-xl border border-slate-800 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:bg-slate-900 transition-all"
          >
            Go to Journal
          </button>
        </motion.div>
      ) : analyzing ? (
        <div className="glass-card p-12 rounded-3xl border border-slate-800 border-dashed animate-pulse text-center space-y-4">
           <Brain size={48} className="text-primary mx-auto opacity-20" />
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">AI Architect is scanning for behavioral anomalies...</p>
        </div>
      ) : null}
    </div>
  );
};

export default MT5Import;
