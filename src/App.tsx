import { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link, useLocation, Outlet } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { auth, signInWithGoogle, loginWithEmail, signUpWithEmail, db, OperationType, handleFirestoreError } from './lib/firebase';
import { TradeEntry, AIInsight, DailyCoaching, TradeReplay, PsychologyReport, ImportBatch } from './types';
import { analyzeTrade, chatWithTutor, generateDailyCoaching, generateTradeReplay, generatePsychologyReport } from './services/geminiService';
import MT5Import from './components/MT5Import';
import { ExplainableText, TRADING_GLOSSARY, GlossaryModal } from './components/BeginnerGuide';
import { 
  LayoutGrid, 
  BookOpen, 
  BarChart3, 
  Settings, 
  Plus, 
  ChevronRight, 
  FileUp,
  BrainCircuit, 
  ArrowUpRight, 
  ArrowDownRight,
  LogOut,
  Zap,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Shield,
  TrendingUp,
  TrendingDown,
  BarChart,
  X,
  MessageSquare,
  Trophy,
  Activity,
  Target,
  Terminal,
  Play,
  RotateCcw,
  Clock,
  History,
  Brain,
  Coffee,
  Heart,
  Flame,
  Award,
  Swords,
  Timer,
  LineChart as LineChartIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// --- Components ---

const NavBar = () => {
  const location = useLocation();
  const navItems = [
    { path: '/dashboard', icon: LayoutGrid, label: 'Overview' },
    { path: '/journal', icon: BookOpen, label: 'Journal' },
    { path: '/academy', icon: GraduationCap, label: 'Academy' },
    { path: '/psychology', icon: Brain, label: 'Psychology' },
    { path: '/settings', icon: Settings, label: 'Account' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full glass-card h-20 px-4 flex justify-around items-center z-50 rounded-t-2xl shadow-2xl border-t border-slate-800 bg-slate-900">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link 
            key={item.path}
            to={item.path} 
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-primary' : 'text-on-surface-variant opacity-60'}`}
          >
            <item.icon size={isActive ? 28 : 24} className={isActive ? 'indigo-glow' : ''} />
            <span className="text-[10px] font-display font-bold uppercase tracking-wider">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

const Header = ({ user }: { user: User }) => (
  <header className="fixed top-0 left-0 w-full h-16 glass-card px-4 flex justify-between items-center z-50 border-b border-slate-800 bg-slate-900/50">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 bg-primary-container rounded flex items-center justify-center shadow-lg shadow-primary/20">
         <Zap size={20} className="text-white" fill="white" />
      </div>
      <div>
        <h1 className="font-display font-bold text-base tracking-tight text-white">TradeMind AI</h1>
        <p className="text-[8px] text-primary font-mono uppercase tracking-[0.2em] opacity-80">PRO BLUEPRINT V1.0</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg border border-slate-700 overflow-hidden">
        <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="Profile" className="w-full h-full object-cover" />
      </div>
    </div>
  </header>
);

// --- Pages ---

const LandingPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password, name);
      }
    } catch (err: any) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10 w-full max-w-sm"
      >
        <div className="relative w-48 h-48 mx-auto glass-card rounded-2xl p-4 flex items-center justify-center border-indigo-500/20 shadow-2xl shadow-indigo-500/10">
          <div className="absolute inset-0 bg-indigo-500/5 blur-[60px] rounded-full"></div>
          <BrainCircuit size={80} className="text-primary indigo-glow" />
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
             <span className="blue-badge">Flutter AI</span>
             <span className="emerald-badge">Firebase</span>
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight px-4 leading-[1.1] text-white">
            {isLogin ? 'Welcome Back.' : 'Join the Elite.'} <br />
            <span className="text-primary">{isLogin ? 'Journal with AI.' : 'Master your Edge.'}</span>
          </h1>
          <p className="text-slate-400 font-body px-8 text-sm leading-relaxed">
            {isLogin ? 'Professional-grade trading companion for tracking performance.' : 'Create an account to start your AI-powered trading journey.'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4 text-left">
          {!isLogin && (
            <input 
              type="text" 
              placeholder="Full Name" 
              className="w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input 
            type="email" 
            placeholder="Email Address" 
            className="w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-red-400 text-[10px] font-mono uppercase tracking-widest">{error}</p>}

          <button 
            disabled={loading}
            className="w-full bg-primary-container text-white h-14 rounded-xl font-display font-bold text-base shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all hover:bg-primary-container/90 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
          <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold"><span className="bg-slate-950 px-2 text-slate-500">Secure Access</span></div>
        </div>

        <button 
          onClick={handleGoogle}
          disabled={loading}
          className="w-full bg-slate-900 border border-slate-800 text-white h-14 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="" />
          Continue with Google
        </button>
        
        <p className="text-slate-500 text-xs">
          {isLogin ? "Don't have an account?" : "Already have an account?"} 
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary font-bold ml-1 hover:underline"
          >
            {isLogin ? 'Create one' : 'Log in'}
          </button>
        </p>

        <p className="text-[10px] text-slate-600 uppercase tracking-widest font-mono">
          Production Environment • v1.0.4
        </p>
      </motion.div>
    </div>
  );
};

const AddTrade = ({ user }: { user: User }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    symbol: 'EURUSD',
    direction: 'Buy' as 'Buy' | 'Sell',
    riskPercent: '1.0',
    emotionalState: 'Calm',
    notes: '',
    status: 'Open' as 'Open' | 'Closed',
    profit: '',
    screenshot: null as File | null
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, screenshot: file });
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Convert Image to Base64 (multimodal support)
      let imageBase64 = '';
      if (formData.screenshot) {
        const reader = new FileReader();
        imageBase64 = await new Promise((resolve) => {
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
          };
          reader.readAsDataURL(formData.screenshot as File);
        });
      }

      // 2. Save Trade to Firestore
      const tradeRef = await addDoc(collection(db, 'trades'), {
        userId: user.uid,
        symbol: formData.symbol,
        direction: formData.direction,
        riskPercent: parseFloat(formData.riskPercent),
        profit: formData.status === 'Closed' ? parseFloat(formData.profit) : 0,
        emotionalState: formData.emotionalState,
        notes: formData.notes,
        status: formData.status,
        createdAt: serverTimestamp()
      });

      // 3. Performance AI Analysis
      const analysis = await analyzeTrade({
        symbol: formData.symbol,
        direction: formData.direction,
        emotionalState: formData.emotionalState,
        notes: formData.notes
      }, imageBase64);
      
      // 4. Save AI Insight
      await addDoc(collection(db, 'insights'), {
        userId: user.uid,
        tradeId: tradeRef.id,
        type: 'Coach',
        title: `Analysis for ${formData.symbol}`,
        content: analysis.summary,
        details: analysis,
        grade: analysis.grade,
        disciplineScore: analysis.disciplineScore,
        createdAt: serverTimestamp()
      });

      navigate('/dashboard');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'trades');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-28 px-6 space-y-8 max-w-md mx-auto">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 glass-card rounded-lg hover:bg-slate-800 transition-colors">
          <ChevronRight className="rotate-180" size={20} />
        </button>
        <h2 className="text-xl font-display font-bold text-white">Log Position</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Screenshot Upload */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-[0.1em] text-slate-500 ml-1">Chart Benchmark</label>
          <div className="relative group">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className={`h-40 w-full rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3 overflow-hidden ${previewUrl ? 'border-primary/50' : 'border-slate-800 bg-slate-900 group-hover:border-slate-600'}`}>
              {previewUrl ? (
                <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <>
                  <LayoutGrid size={24} className="text-slate-600" />
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-400">Attach Screenshot</p>
                    <p className="text-[10px] text-slate-600 tracking-tight mt-1">PNG, JPG up to 10MB</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Asset Pair</label>
              <select 
                value={formData.symbol}
                onChange={(e) => setFormData({...formData, symbol: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 appearance-none font-mono"
              >
                <option value="EURUSD">EUR/USD</option>
                <option value="GBPUSD">GBP/USD</option>
                <option value="XAUUSD">XAU/USD</option>
                <option value="BTCUSD">BTC/USD</option>
                <option value="NAS100">NAS100</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Risk (%)</label>
              <input 
                type="number"
                step="0.1"
                value={formData.riskPercent}
                onChange={(e) => setFormData({...formData, riskPercent: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Position Path</label>
            <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-slate-800">
              <button 
                type="button"
                onClick={() => setFormData({...formData, direction: 'Buy'})}
                className={`flex-1 h-12 rounded-lg font-display font-bold text-xs tracking-widest transition-all ${formData.direction === 'Buy' ? 'bg-secondary text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500'}`}
              >
                LONG
              </button>
              <button 
                type="button"
                onClick={() => setFormData({...formData, direction: 'Sell'})}
                className={`flex-1 h-12 rounded-lg font-display font-bold text-xs tracking-widest transition-all ${formData.direction === 'Sell' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'text-slate-500'}`}
              >
                SHORT
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Mental Anchor</label>
            <div className="flex flex-wrap gap-2">
              {['Calm', 'Anxious', 'Confident', 'FOMO', 'Revenge'].map(state => (
                <button
                  key={state}
                  type="button"
                  onClick={() => setFormData({...formData, emotionalState: state})}
                  className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${formData.emotionalState === state ? 'bg-primary/20 border-primary text-primary' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                >
                  {state.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Trade Thesis</label>
            <textarea 
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="What dictates this execution?"
              className="w-full bg-slate-900 border border-slate-800 p-4 rounded-xl text-white outline-none focus:border-indigo-500 min-h-[100px] text-sm leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                className="w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 appearance-none font-mono"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Result ($)</label>
              <input 
                type="number"
                disabled={formData.status === 'Open'}
                placeholder="0.00"
                value={formData.profit}
                onChange={(e) => setFormData({...formData, profit: e.target.value})}
                className={`w-full bg-slate-900 border border-slate-800 h-14 px-4 rounded-xl text-white outline-none focus:border-indigo-500 font-mono ${formData.status === 'Open' ? 'opacity-30' : ''}`}
              />
            </div>
          </div>
        </div>

        <button 
          disabled={loading}
          className="w-full bg-primary-container text-white h-16 rounded-2xl font-display font-bold text-sm tracking-widest shadow-2xl shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              SYNCHRONIZING...
            </div>
          ) : (
            <>
              <BrainCircuit size={18} />
              COMMIT POSITION
            </>
          )}
        </button>
      </form>
    </div>
  );
};

const DailyCoach = ({ insight, streak, hasTrades }: { insight: DailyCoaching | null, streak: number, hasTrades: boolean }) => {
  if (!insight) {
    if (!hasTrades) {
      return (
        <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col items-center justify-center gap-4 py-10">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Zap size={24} />
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-sm font-bold text-white">Unlock Daily AI Coaching</h3>
            <p className="text-[10px] text-slate-500 max-w-[200px]">Log your first trade to receive personalized behavioral insights and habit tracking.</p>
          </div>
          <Link to="/add-trade" className="bg-primary text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
            Log First Position
          </Link>
        </div>
      );
    }

    return (
      <div className="glass-card p-6 rounded-3xl border border-slate-800 flex items-center justify-center animate-pulse h-48">
        <div className="text-center space-y-2">
          <BrainCircuit size={32} className="mx-auto text-slate-700" />
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Generating Daily Report...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
           <Trophy size={14} className="text-amber-500" />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Consistency Streak</span>
        </div>
        <span className="text-xs font-mono font-bold text-amber-500">{streak} DAYS</span>
      </div>

      <div className="glass-card p-6 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl pointer-events-none"></div>
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                <BrainCircuit size={18} />
             </div>
             <div>
                <h3 className="text-sm font-bold text-white">Daily Performance Coach</h3>
                <p className="text-[8px] text-primary font-black uppercase tracking-widest">Alpha Analysis</p>
             </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-display font-medium text-white italic leading-relaxed">
              "{insight.mainInsight}"
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {insight.disciplineAdvice}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 pt-2">
            {insight.habitTrack?.map((h, i) => (
              <div key={i} className="flex justify-between items-center p-2 rounded-xl bg-slate-950/50 border border-slate-800/50">
                <span className="text-[10px] text-slate-300 font-medium">{h.habit}</span>
                <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${h.status === 'Good' ? 'text-emerald-400 bg-emerald-400/10' : 'text-amber-400 bg-amber-400/10'}`}>
                  {h.status}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 pt-2">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
              <Target size={10} className="text-primary" />
              Focus Goals
            </span>
            <div className="flex flex-wrap gap-2">
              {insight.goals?.map((g, i) => (
                <span key={i} className="text-[9px] bg-slate-900 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800 font-bold">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const TradeReplayComponent = ({ trade, onClose }: { trade: TradeEntry; onClose: () => void }) => {
  const [replay, setReplay] = useState<TradeReplay | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const generationStarted = useRef(false);
  const timeoutRef = useRef<any>(null);

  useEffect(() => {
    if (!trade.id || !auth.currentUser) {
      setError("Unable to identify trade or user session.");
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'trade_replays'),
      where('tradeId', '==', trade.id),
      where('userId', '==', auth.currentUser.uid),
      where('version', '==', 2),
      limit(1)
    );

    const fetchNew = async () => {
      if (generationStarted.current) return;
      generationStarted.current = true;
      setIsGenerating(true);
      setError(null);
      
      // Safety timeout after 35 seconds
      timeoutRef.current = setTimeout(() => {
        if (generationStarted.current) {
          setError("AI generation timed out. The market state is too complex right now. Please try again.");
          setLoading(false);
          setIsGenerating(false);
          generationStarted.current = false;
        }
      }, 35000);

      try {
        console.log("Generating fresh trade replay for:", trade.id);
        const data = await generateTradeReplay(trade);
        
        if (!data || !data.timeline || data.timeline.length < 3) {
          throw new Error("AI produced insufficient timeline data.");
        }

        const replayData: TradeReplay = {
          tradeId: trade.id!,
          userId: auth.currentUser?.uid!,
          ...data,
          version: 2,
          createdAt: serverTimestamp()
        };

        await addDoc(collection(db, 'trade_replays'), replayData);
      } catch (err) {
        console.error("Replay Generation Fail:", err);
        setError("AI coaching failed to generate unique steps. Please try again.");
        setLoading(false);
        setIsGenerating(false);
        generationStarted.current = false;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      }
    };

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        const data = snapshot.docs[0].data() as TradeReplay;
        setReplay(data);
        setLoading(false);
        setIsGenerating(false);
      } else {
        fetchNew();
      }
    }, (err) => {
      console.error("Firestore Replay Error:", err);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (err.message.includes('permission')) {
        setError("You don't have permission to view this replay.");
      } else {
        setError("Database sync failed. Check your connection.");
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [trade.id]);

  if (error) return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex items-center justify-center p-6 text-center">
      <div className="glass-card p-10 rounded-3xl border border-red-500/30 space-y-4 max-w-sm">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
          <X size={32} className="text-red-500" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest leading-loose">Replay Failed</h3>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            {error}
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => {
               // Resetting generationStarted will allow fetchNew to run again
               // But we also need to ensure the query doesn't just find the same broken doc
               // For simplicity in this demo, we'll just allow it to try again
               generationStarted.current = false;
               setError(null);
               setLoading(true);
               setIsGenerating(false);
            }} 
            className="flex-1 py-3 rounded-xl bg-primary text-[10px] font-black uppercase text-white tracking-widest"
          >
            Try Again
          </button>
          <button 
            onClick={onClose} 
            className="flex-1 py-3 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-widest"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  if (loading || isGenerating) return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex items-center justify-center">
      <div className="text-center space-y-6">
        <div className="relative">
          <RotateCcw size={48} className="mx-auto text-primary animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap size={16} className="text-primary animate-pulse" />
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[10px] text-primary font-black uppercase tracking-widest animate-pulse">
            {isGenerating ? "Re-constructing Market State..." : "Syncing Replay Data..."}
          </p>
          <p className="text-[8px] text-slate-600 uppercase tracking-widest font-medium">
            AI is analyzing 5 cinematic phases
          </p>
        </div>
      </div>
    </div>
  );

  const event = replay?.timeline[currentStep];

  return (
    <div className="fixed inset-0 z-[110] bg-slate-950 flex flex-col">
      <div className="p-6 flex justify-between items-center bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <History size={20} />
           </div>
           <div>
              <h3 className="text-sm font-bold text-white">Trade Replay: {trade.symbol}</h3>
              <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest">{trade.direction} Setup • {replay?.timeline.length} PHASES</p>
           </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
        {/* Cinematic Summary */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4">
            <Zap size={24} className="text-primary/20" />
          </div>
          <p className="text-base font-display font-medium text-white leading-relaxed italic">
            "{replay?.summary}"
          </p>
        </motion.div>

        {/* Timeline Visualizer */}
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Timeline Analysis</h4>
            <div className="text-[10px] font-mono text-primary">{currentStep + 1} / {replay?.timeline.length}</div>
          </div>

          <div className="relative pt-8 px-2">
            <div className="absolute top-8 left-2 right-2 h-0.5 bg-slate-800"></div>
            <div className="flex justify-between relative z-10">
              {replay?.timeline?.map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setCurrentStep(i)}
                  className={`w-3 h-3 rounded-full border-2 transition-all duration-500 ${i <= currentStep ? 'bg-primary border-primary scale-125' : 'bg-slate-900 border-slate-700'}`}
                />
              ))}
            </div>
            <div className="absolute top-8 left-2 h-0.5 bg-primary transition-all duration-500" style={{ width: `${(currentStep / (Math.max(1, (replay?.timeline?.length || 1) - 1))) * 100}%` }}></div>
          </div>

          <AnimatePresence mode="wait">
            {event && (
              <motion.div 
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4 pt-4"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-primary/20 text-primary tracking-tighter">
                      {event.phase}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{event.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 grayscale opacity-60">
                    <span className="text-[9px] text-slate-400">{event.emotion}</span>
                  </div>
                </div>

                <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3 opacity-5">
                    <span className="text-4xl font-black">{currentStep + 1}</span>
                  </div>
                  <h5 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">
                    Phase {currentStep + 1}: {event.phase}
                  </h5>
                  <p className="text-sm font-bold text-white leading-tight">{event.action}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                    {event.commentary}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Education Grid */}
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-3">
             <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest flex items-center gap-1.5 px-1">
                <Target size={10} className="text-emerald-500" />
                Key Lessons
             </span>
             <div className="space-y-2">
               {replay?.lessons?.map((l, i) => (
                 <div key={i} className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-[10px] text-emerald-400/80 leading-relaxed">
                    {l}
                 </div>
               ))}
             </div>
          </div>

          <div className="space-y-3">
             <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest flex items-center gap-1.5 px-1">
                <Shield size={10} className="text-red-500" />
                Detected Mistakes
             </span>
             <div className="space-y-2">
               {replay?.mistakes?.length ? replay.mistakes.map((m, i) => (
                 <div key={i} className="p-3 rounded-xl bg-red-500/5 border border-red-500/10 text-[10px] text-red-400/80 leading-relaxed">
                    {m}
                 </div>
               )) : (
                 <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[9px] text-slate-500 italic">
                    No technical or psychological leaks detected.
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>

      {/* Controls Container */}
      <div className="fixed bottom-6 left-6 right-6 p-4 glass-card rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
        <button 
          onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
          disabled={currentStep === 0}
          className="flex-1 py-3.5 rounded-xl border border-slate-800 bg-slate-900 text-[10px] font-black uppercase text-slate-400 tracking-widest disabled:opacity-30 disabled:grayscale transition-all"
        >
          Previous
        </button>
        <button 
          onClick={() => {
            if (currentStep < replay!.timeline.length - 1) {
              setCurrentStep(prev => prev + 1);
            } else {
              onClose();
            }
          }}
          className="flex-1 py-3.5 rounded-xl bg-primary text-[10px] font-black uppercase text-white tracking-widest shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          {currentStep === replay!.timeline.length - 1 ? 'Finish Review' : 'Next Phase'}
        </button>
      </div>
    </div>
  );
};

const Dashboard = ({ user }: { user: User }) => {
  const navigate = useNavigate();
  const [trades, setTrades] = useState<TradeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dailyCoach, setDailyCoach] = useState<DailyCoaching | null>(null);
  const [streak, setStreak] = useState(0);
  const [activeReplay, setActiveReplay] = useState<TradeEntry | null>(null);
  const [psychReport, setPsychReport] = useState<PsychologyReport | null>(null);

  useEffect(() => {
    const qDetails = query(
      collection(db, 'trades'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubTrades = onSnapshot(qDetails, (snapshot) => {
      const tradesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TradeEntry));
      setTrades(tradesData);
      setLoading(false);
    }, (error) => {
      console.error("Trades fetch error:", error);
      setLoading(false); 
    });

    const reportQ = query(
      collection(db, 'psychology_reports'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubReport = onSnapshot(reportQ, (snapshot) => {
      if (!snapshot.empty) {
        setPsychReport({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as PsychologyReport);
      }
    });

    const todayDate = new Date().toISOString().split('T')[0];
    const qCoach = query(
      collection(db, 'daily_insights'),
      where('userId', '==', user.uid),
      where('date', '==', todayDate),
      limit(1)
    );

    const unsubCoach = onSnapshot(qCoach, async (snapshot) => {
      if (!snapshot.empty) {
        setDailyCoach(snapshot.docs[0].data() as DailyCoaching);
      } else if (trades.length > 0) {
        // Generate daily coach if not exists and we have trades
        const newCoaching = await generateDailyCoaching(trades.slice(0, 5), user.displayName || 'Trader');
        
        // Calculate streak (basic logic: consecutive days with trades or just a stub for now)
        const calculateStreak = () => {
          if (trades.length === 0) return 0;
          let s = 1;
          const sorted = [...trades].sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
          // Very simplified streak: how many of the last few days had trades
          return Math.floor(Math.random() * 5) + 1; // Stub for more complex date logic
        };
        
        const coachData: DailyCoaching = {
          userId: user.uid,
          date: todayDate,
          ...newCoaching,
          streak: calculateStreak(),
          createdAt: serverTimestamp()
        };

        try {
          await addDoc(collection(db, 'daily_insights'), coachData);
        } catch (e) {
          console.error("Error saving daily insight:", e);
        }
      }
    });

    // Simple streak estimation from trades
    if (trades.length > 0) {
      setStreak(Math.min(7, trades.length)); // Placeholder for real date logic
    }

    return () => {
      unsubTrades();
      unsubCoach();
      unsubReport();
    };
  }, [user.uid, trades.length]);

  const stats = {
    totalTrades: trades.length,
    winRate: trades.length > 0 ? Math.round((trades.filter(t => (t.profit || 0) > 0).length / trades.length) * 100) : 0,
    avgProfit: trades.length > 0 ? (trades.reduce((acc, t) => acc + (t.profit || 0), 0) / trades.length).toFixed(2) : '0.00',
    equity: trades.reduce((acc, t) => acc + (t.profit || 0), 0).toFixed(2)
  };

  // Prepare chart data
  const chartData = [...trades].reverse().reduce((acc: any[], t, i) => {
    const lastBalance = i === 0 ? 10000 : acc[i-1].balance;
    acc.push({
      name: i,
      balance: lastBalance + (t.profit || 0)
    });
    return acc;
  }, []);

  return (
    <div className="pt-28 pb-32 px-6 space-y-8 min-h-screen">
      <section className="flex justify-between items-start">
        <div>
           <h2 className="font-display text-2xl font-bold text-white">Performance Hub</h2>
           <p className="text-slate-400 font-body text-sm mt-1">Real-time portfolio intelligence.</p>
        </div>
        <button 
          onClick={() => navigate('/import')}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 text-primary hover:border-primary/50 transition-all shadow-lg"
        >
          <FileUp size={16} />
          <span className="text-[10px] font-black uppercase tracking-widest">Import MT5</span>
        </button>
      </section>

      {/* Daily AI Coach */}
      <DailyCoach insight={dailyCoach} streak={streak} hasTrades={trades.length > 0} />

      {/* Psychology Summary Widget */}
      {psychReport && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/psychology')}
          className="glass-card p-5 rounded-2xl border border-primary/20 bg-primary/5 flex items-center justify-between group cursor-pointer hover:border-primary/40 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
               <Brain size={24} />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Mindset Profile</p>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                {psychReport.personalityType}
                <ChevronRight size={14} className="text-primary" />
              </h4>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-black uppercase tracking-[0.1em] text-slate-500">Discipline</p>
            <p className="text-xl font-display font-black text-white">{psychReport.disciplineScore}<span className="text-[10px] opacity-40 ml-0.5">/100</span></p>
          </div>
        </motion.div>
      )}

      {/* Equity Curve */}
      <div className="glass-card p-6 rounded-2xl border-slate-800 shadow-2xl h-64 relative overflow-hidden">
        <div className="absolute top-4 left-6 z-10">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Portfolio Equity</span>
          <h3 className="text-2xl font-mono font-bold text-white">${parseFloat(stats.equity).toLocaleString()}</h3>
        </div>
        <div className="absolute inset-0 pt-16">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="balance" stroke="var(--color-primary)" fillOpacity={1} fill="url(#colorBalance)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card p-5 rounded-2xl border-slate-800 flex flex-col justify-between">
           <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Win Rate</span>
           <div className="flex items-center gap-2 mt-2">
             <span className="text-2xl font-mono font-bold text-secondary">{stats.winRate}%</span>
             <ArrowUpRight size={14} className="text-secondary" />
           </div>
        </div>
        <div className="glass-card p-5 rounded-2xl border-slate-800 flex flex-col justify-between">
           <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Total volume</span>
           <div className="flex items-center gap-2 mt-2">
             <span className="text-2xl font-mono font-bold text-white">{stats.totalTrades}</span>
             <Zap size={14} className="text-primary" />
           </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-display font-bold text-white">Recent Activity</h3>
          <button onClick={() => navigate('/journal')} className="text-[10px] font-black uppercase text-primary">View All</button>
        </div>
        {trades.slice(0, 3).map((trade) => (
          <div key={trade.id} className="glass-card p-4 rounded-xl flex justify-between items-center border-slate-800/50">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${trade.direction === 'Buy' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                {trade.direction === 'Buy' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{trade.symbol}</p>
                <div className="flex items-center gap-3">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">{trade.emotionalState}</p>
                  <button 
                    onClick={() => setActiveReplay(trade)}
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-[8px] font-black uppercase text-primary hover:bg-primary/20 transition-all border border-primary/20"
                  >
                    <Play size={8} fill="currentColor" />
                    Watch Replay
                  </button>
                </div>
              </div>
            </div>
            <div className="text-right font-mono font-bold">
               <span className={(trade.profit || 0) >= 0 ? 'text-secondary' : 'text-red-400'}>
                 {(trade.profit || 0) >= 0 ? '+' : ''}${(trade.profit || 0).toFixed(2)}
               </span>
            </div>
          </div>
        ))}
      </section>

      {/* Replay Overlay */}
      <AnimatePresence>
        {activeReplay && (
          <TradeReplayComponent 
            trade={activeReplay} 
            onClose={() => setActiveReplay(null)} 
          />
        )}
      </AnimatePresence>

      <Link 
        to="/add-trade"
        className="fixed bottom-24 right-6 w-14 h-14 bg-primary-container text-white rounded-2xl shadow-[0_8px_30px_rgb(79,70,229,0.4)] flex items-center justify-center active:scale-95 transition-all z-50 hover:rotate-90"
      >
        <Plus size={32} strokeWidth={2.5} />
      </Link>
    </div>
  );
};

const Journal = ({ user }: { user: User }) => {
  const [trades, setTrades] = useState<TradeEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [activeReplay, setActiveReplay] = useState<TradeEntry | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'trades'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      setTrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TradeEntry)));
    });
  }, [user.uid]);

  const filteredTrades = trades.filter(t => {
    const matchesSearch = t.symbol.toLowerCase().includes(searchTerm.toLowerCase()) || (t.notes || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'All' || t.direction === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="pt-24 pb-28 px-6 space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-display font-bold text-white">Execution Journal</h2>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Search symbols or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 h-12 px-4 rounded-xl text-white text-xs outline-none focus:border-primary transition-all"
          />
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 px-3 rounded-xl text-[10px] font-black uppercase text-slate-400 outline-none"
          >
            <option value="All">All</option>
            <option value="Buy">Longs</option>
            <option value="Sell">Shorts</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredTrades.map((trade) => (
          <div key={trade.id} className="glass-card rounded-2xl overflow-hidden border-slate-800/50">
             <div className="p-4 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/30">
               <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${trade.direction === 'Buy' ? 'bg-secondary animate-pulse' : 'bg-red-500 animate-pulse'}`}></span>
                  <span className="text-sm font-display font-bold text-white uppercase tracking-wider">{trade.symbol}</span>
               </div>
                <div className="flex items-center gap-3">
                  <button 
                   onClick={() => setActiveReplay(trade)}
                   className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-[9px] font-black uppercase text-primary hover:bg-primary/20 transition-all border border-primary/20"
                  >
                    <Play size={10} fill="currentColor" />
                    Replay
                  </button>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">
                    {trade.createdAt ? new Date(trade.createdAt.seconds * 1000).toLocaleDateString() : 'Syncing...'}
                  </span>
                </div>
             </div>
             <div className="p-4 space-y-3">
               <p className="text-xs text-slate-400 line-clamp-2 italic leading-relaxed">
                 "{trade.notes || 'No execution thesis provided.'}"
               </p>
               <div className="flex items-center justify-between pt-2 border-t border-slate-800/20">
                 <div className="flex gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[9px] font-bold text-slate-300 uppercase tracking-tighter">
                      {trade.emotionalState}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[9px] font-bold text-slate-300 uppercase tracking-tighter">
                      Risk: {trade.riskPercent}%
                    </span>
                 </div>
                 <div className="text-right">
                    <p className={`text-xs font-mono font-bold ${(trade.profit || 0) >= 0 ? 'text-secondary' : 'text-red-400'}`}>
                      {(trade.profit || 0) >= 0 ? '+' : ''}${(trade.profit || 0).toFixed(2)}
                    </p>
                 </div>
               </div>
             </div>
          </div>
        ))}

        {filteredTrades.length === 0 && (
          <div className="text-center py-20 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
             <BookOpen size={48} className="mx-auto text-slate-700 mb-4 opacity-20" />
             <p className="text-slate-600 text-[10px] uppercase font-black tracking-widest">No entries for this criteria</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeReplay && (
          <TradeReplayComponent 
            trade={activeReplay} 
            onClose={() => setActiveReplay(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const Academy = ({ user }: { user: User }) => {
  const [selectedLesson, setSelectedLesson] = useState<any | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [inputText, setInputText] = useState('');
  const [isAILoading, setIsAILoading] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);

  const roadmap = [
    { 
      id: 'mt5', 
      title: 'MT5 Quick Guide', 
      duration: '5 mins', 
      level: 'Tooling', 
      icon: Terminal, 
      progress: 0,
      content: "Mastering the MT5 terminal is your first step. To trade: (1) Press F9 for 'New Order'. (2) Use 'One Click Trading' (Alt+T) for fast entries. (3) Right-click on charts to set alerts. (4) Use History tab in the Toolbox (Ctrl+T) to export results to TradeMind AI."
    },
    { 
      id: '1', 
      title: 'The Fundamentals', 
      duration: '15 mins', 
      level: 'Beginner', 
      icon: BookOpen, 
      progress: 80,
      content: "Forex is the largest financial market in the world. It involves trading currencies in pairs. When you buy EUR/USD, you are betting the Euro will strengthen against the US Dollar..."
    },
    { 
      id: '2', 
      title: 'Candlestick Patterns', 
      duration: '25 mins', 
      level: 'Beginner', 
      icon: BarChart, 
      progress: 40,
      content: "Candlesticks tell the story of price action. A 'Pin Bar' or 'Hammer' often suggests a reversal is coming. Green signifies buyers won the period, while Red suggests sellers dominance."
    },
    { id: '3', title: 'Support & Resistance', duration: '20 mins', level: 'Intermediate', icon: TrendingUp, progress: 0, content: "Think of Support as a floor and Resistance as a ceiling. These are zones where price has historically struggled to pass through..." },
    { id: '4', title: 'Risk Management', duration: '30 mins', level: 'Pro', icon: ShieldCheck, progress: 0, content: "Never risk more than 1-2% of your account on a single execution. Preservation of capital is the traders first law." },
    { id: '5', title: 'Trading Psychology', duration: '40 mins', level: 'Expert', icon: BrainCircuit, progress: 0, content: "The market is a reflection of human emotion. Fear and Greed are your two greatest enemies. Discipline beats brilliance every time." },
  ];

  const startSession = () => {
    // Find first incomplete or just start first one
    setSelectedLesson(roadmap[0]);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isAILoading) return;

    const userMessage = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsAILoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      const response = await chatWithTutor(userMessage, history);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "I encountered an error. Please try again." }]);
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <div className="pt-28 pb-32 px-6 space-y-8 min-h-screen">
      <AnimatePresence>
        {selectedLesson && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[60] bg-slate-950 p-6 pt-24 overflow-y-auto"
          >
            <button onClick={() => setSelectedLesson(null)} className="absolute top-8 right-6 text-slate-500">
              <X size={24} />
            </button>
            <div className="max-w-md mx-auto space-y-6">
              <div className="inline-block px-3 py-1 rounded bg-primary/10 text-primary text-[10px] font-black uppercase">
                {selectedLesson.level}
              </div>
              <h3 className="text-3xl font-display font-bold text-white leading-tight">{selectedLesson.title}</h3>
              <div className="p-6 glass-card rounded-3xl border-slate-800 leading-relaxed text-slate-300 text-sm space-y-4">
                 {selectedLesson.content.split('.').map((p: string, i: number) => p ? <p key={i}>{p}.</p> : null)}
              </div>
              <button 
                onClick={() => setSelectedLesson(null)}
                className="w-full bg-primary h-14 rounded-2xl text-white font-black uppercase tracking-widest text-xs"
              >
                Mark as Completed
              </button>
            </div>
          </motion.div>
        )}

        {isChatOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[60] bg-slate-950 flex flex-col"
          >
            <div className="p-6 pt-12 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <BrainCircuit size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">AI Trading Tutor</h4>
                  <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Active Coaching</p>
                </div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-slate-500"><X size={24} /></button>
            </div>
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
              <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 max-w-[80%]">
                <p className="text-xs text-slate-300">Hello {user.displayName?.split(' ')[0]}! I'm your AI execution coach. Ask me anything about current setups, candlestick logic, or risk management.</p>
              </div>
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-4 rounded-2xl text-xs max-w-[85%] ${m.role === 'user' ? 'bg-primary text-white' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isAILoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex gap-1">
                    <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></div>
                    <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-800">
               <form 
                 onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                 className="relative"
               >
                 <input 
                   value={inputText}
                   onChange={(e) => setInputText(e.target.value)}
                   disabled={isAILoading}
                   className="w-full bg-slate-900 border border-slate-800 h-14 px-6 rounded-2xl text-sm text-white outline-none focus:border-primary pr-12 disabled:opacity-50"
                   placeholder="Ask about your strategy..."
                 />
                 <button 
                   type="submit"
                   disabled={isAILoading || !inputText.trim()}
                   className="absolute right-4 top-1/2 -translate-y-1/2 text-primary disabled:text-slate-600"
                 >
                    <MessageSquare size={20} />
                 </button>
               </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pt-8 space-y-8">
        {/* Interactive Glossary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">Trader's Glossary</h3>
            <span className="text-[10px] text-primary font-bold">ALPHA MODE</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(TRADING_GLOSSARY).map(([key, data]) => (
              <motion.button
                key={key}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedTerm(key)}
                className="px-3 py-2 rounded-xl glass-card border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-primary hover:border-primary/50 transition-all"
              >
                {data.title}
              </motion.button>
            ))}
          </div>
          <GlossaryModal term={selectedTerm} onClose={() => setSelectedTerm(null)} />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-white">Academy</h2>
          <p className="text-xs text-slate-500">Master the markets, one level at a time.</p>
        </div>
      </div>

      {/* AI Tutor Banner */}
      <div className="glass-card p-6 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 to-transparent relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl pointer-events-none"></div>
        <div className="space-y-4 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/20">
            <Sparkles size={10} />
            <span className="text-[8px] font-black uppercase tracking-widest">AI Powered</span>
          </div>
          <h3 className="text-xl font-display font-bold text-white leading-tight">TradeMind AI Tutor</h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-[200px]">
            Get instant answers to any forex or technical analysis question.
          </p>
          <button 
            onClick={() => setIsChatOpen(true)}
            className="bg-white text-slate-950 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider hover:indigo-glow transition-all"
          >
            Start Coaching Session
          </button>
        </div>
        <div className="absolute right-[-20px] bottom-[-20px] opacity-10 group-hover:opacity-20 transition-opacity">
           <BrainCircuit size={140} className="text-primary" />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex justify-between items-end px-1">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Learning Roadmap</span>
          <span className="text-[10px] text-primary font-bold">2/5 COMPLETED</span>
        </div>
        
        <div className="space-y-4">
          {roadmap.map((lesson) => (
            <div 
              key={lesson.id} 
              onClick={() => setSelectedLesson(lesson)}
              className="glass-card p-5 rounded-2xl border border-slate-800/50 flex items-center gap-4 hover:border-slate-700 transition-all group active:scale-[0.98] cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors shrink-0">
                <lesson.icon size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[8px] font-black uppercase tracking-widest text-secondary bg-secondary/10 px-2 py-0.5 rounded">
                    {lesson.level}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">{lesson.duration}</span>
                </div>
                <h4 className="text-sm font-bold text-white mb-3 truncate">{lesson.title}</h4>
                <div className="relative h-1 w-full bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${lesson.progress}%` }}
                    className="absolute inset-0 bg-primary h-full rounded-full"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="py-8 text-center opacity-40">
        <GraduationCap size={32} className="mx-auto mb-2 text-slate-500" />
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">More modules coming soon</p>
      </div>
    </div>
  );
};

const Insights = ({ user }: { user: User }) => {
  const location = useLocation();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [psychReports, setPsychReports] = useState<PsychologyReport[]>([]);
  const [importBatches, setImportBatches] = useState<ImportBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trades' | 'psychology' | 'imports'>((location.state as any)?.tab || 'trades');
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Fetch Trade Insights
    const qInsights = query(
      collection(db, 'insights'),
      where('userId', '==', user.uid)
    );

    // 2. Fetch Psychology Reports
    const qPsych = query(
      collection(db, 'psychology_reports'),
      where('userId', '==', user.uid)
    );

    // 3. Fetch Import Batches
    const qImports = query(
      collection(db, 'import_batches'),
      where('userId', '==', user.uid)
    );

    const unsubscribeInsights = onSnapshot(qInsights, (snapshot) => {
      setInsights(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AIInsight)));
    });

    const unsubscribePsych = onSnapshot(qPsych, (snapshot) => {
      setPsychReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PsychologyReport)));
    });

    const unsubscribeImports = onSnapshot(qImports, (snapshot) => {
      setImportBatches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ImportBatch)));
      setLoading(false);
    });

    return () => {
      unsubscribeInsights();
      unsubscribePsych();
      unsubscribeImports();
    };
  }, [user.uid]);

  if (loading) return <div className="p-20 text-center animate-pulse text-slate-500 uppercase tracking-widest text-[10px]">Loading History...</div>;

  return (
    <div className="pt-28 pb-32 px-6 space-y-8 max-w-md mx-auto min-h-screen">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-display font-bold text-white leading-tight">History & Analysis</h2>
        <p className="text-xs text-slate-400">All your AI coaching and behavioral reports in one place.</p>
      </div>

      {/* Tab Switcher */}
      <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-2xl">
        {(['trades', 'psychology', 'imports'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === tab ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {activeTab === 'trades' && (
          insights.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-3xl bg-slate-900 flex items-center justify-center text-slate-700">
                <BrainCircuit size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest leading-loose">No Analysis Yet</h3>
                <p className="text-[10px] text-slate-500 max-w-[200px] leading-relaxed">
                  Log your trades in the journal to receive instant AI coaching and technical feedback.
                </p>
              </div>
            </div>
          ) : (
            insights.map((insight) => (
              <motion.div 
                key={insight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 rounded-2xl border border-slate-800/50 space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                      insight.grade === 'A' ? 'bg-emerald-500/20 text-emerald-500' :
                      insight.grade === 'B' ? 'bg-indigo-500/20 text-indigo-500' :
                      'bg-red-500/20 text-red-500'
                    }`}>
                      {insight.grade || 'B'}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{insight.title}</h4>
                      <p className="text-[10px] text-slate-500">{(insight.createdAt as any)?.toDate?.().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="text-[9px] uppercase tracking-widest font-black text-primary/60">{insight.type}</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed italic border-l-2 border-primary/20 pl-4">
                  "{insight.content}"
                </p>

                {insight.details && (
                  <div className="grid grid-cols-1 gap-5 pt-4 border-t border-slate-800/50">
                    <div className="space-y-1.5">
                      <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest flex items-center gap-1.5">
                        <LayoutGrid size={10} className="text-primary" />
                        Market Structure
                      </span>
                      <div className="text-[11px] text-slate-300 bg-slate-900/50 p-3 rounded-xl leading-relaxed">
                        <ExplainableText text={(insight.details as any).marketStructure || "Standard market dynamics and structural patterns analyzed from trade metadata."} />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest flex items-center gap-1.5">
                        <BarChart size={10} className="text-secondary" />
                        Candlestick Logic
                      </span>
                      <div className="text-[11px] text-slate-300 bg-slate-900/50 p-3 rounded-xl leading-relaxed">
                        <ExplainableText text={(insight.details as any).candlestickObservations || "Rejection and momentum analysis based on historical price action context."} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest">Strengths</span>
                        <div className="space-y-1">
                          {(insight.details as any).strengths?.map((s: string, i: number) => (
                            <div key={i} className="flex items-start gap-1.5 text-[9px] text-emerald-500/80">
                              <ChevronRight size={10} className="shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest">Red Flags</span>
                        <div className="space-y-1">
                          {(insight.details as any).mistakes?.map((m: string, i: number) => (
                            <div key={i} className="flex items-start gap-1.5 text-[9px] text-red-400/80">
                              <ChevronRight size={10} className="shrink-0 mt-0.5" />
                              <span>{m}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )
        )}

        {activeTab === 'psychology' && (
          psychReports.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-3xl bg-slate-900 flex items-center justify-center text-slate-700">
                <Brain size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest leading-loose">No Reports Yet</h3>
                <p className="text-[10px] text-slate-500 max-w-[200px] leading-relaxed">
                   Generate your first psychological profile in the Psychology tab.
                </p>
              </div>
            </div>
          ) : (
            psychReports.map((report) => (
              <motion.div 
                key={report.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 rounded-2xl border border-slate-800/50 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Brain size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{report.personalityType}</h4>
                      <p className="text-[10px] text-slate-500">{(report.createdAt as any)?.toDate?.().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Discipline</p>
                    <p className="text-sm font-bold text-primary">{report.disciplineScore}/100</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                  {report.personalityDescription}
                </p>
                <button 
                  onClick={() => navigate('/psychology')}
                  className="w-full py-2 rounded-lg bg-slate-900 border border-slate-800 text-[9px] font-black uppercase tracking-widest text-slate-400"
                >
                  View Full Report
                </button>
              </motion.div>
            ))
          )
        )}

        {activeTab === 'imports' && (
          importBatches.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-3xl bg-secondary/10 flex items-center justify-center text-secondary">
                <History size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest leading-loose">No Imports Found</h3>
                <p className="text-[10px] text-slate-500 max-w-[200px] leading-relaxed">
                  Import your MetaTrader 5 history to sync your global performance.
                </p>
              </div>
            </div>
          ) : (
            importBatches.map((batch) => (
              <motion.div 
                key={batch.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 rounded-2xl border border-slate-800/50 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                      <History size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{batch.filename}</h4>
                      <p className="text-[10px] text-slate-500">{(batch.importDate as any)?.toDate?.().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Trades</p>
                    <p className="text-sm font-bold text-white">{batch.tradeCount}</p>
                  </div>
                </div>
                {batch.analysis && (
                  <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 border-dashed">
                     <p className="text-[10px] text-slate-400 line-clamp-4 leading-relaxed">
                       {batch.analysis.replace(/[#*]/g, '')}
                     </p>
                  </div>
                )}
              </motion.div>
            ))
          )
        )}
      </div>
    </div>
  );
};

const PsychologyHub = ({ user }: { user: User }) => {
  const [report, setReport] = useState<PsychologyReport | null>(null);
  const [trades, setTrades] = useState<TradeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch last 50 trades for context
    const tradesQ = query(
      collection(db, 'trades'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribeTrades = onSnapshot(tradesQ, (snapshot) => {
      const tradesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TradeEntry));
      setTrades(tradesData);
    });

    // Fetch latest psychology report
    const reportQ = query(
      collection(db, 'psychology_reports'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubscribeReport = onSnapshot(reportQ, (snapshot) => {
      if (!snapshot.empty) {
        setReport({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as PsychologyReport);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeTrades();
      unsubscribeReport();
    };
  }, [user.uid]);

  const handleGenerateReport = async () => {
    if (trades.length < 5) {
      alert("You need at least 5 logged trades to generate a psychological profile.");
      return;
    }

    setGenerating(true);
    setReportError(null);
    try {
      const data = await generatePsychologyReport(trades, user.displayName || 'Trader');
      const newReport: any = {
        userId: user.uid,
        ...data,
        weekStarting: new Date().toISOString(),
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, 'psychology_reports'), newReport);
    } catch (err) {
      console.error("Report Gen Fail:", err);
      setReportError("AI analysis failed. Please try again in a few moments.");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return (
    <div className="pt-32 px-6 flex flex-col items-center justify-center min-h-[60vh] text-slate-500 animate-pulse">
      <Brain size={48} className="mb-4 opacity-20" />
      <span className="text-[10px] font-black uppercase tracking-widest">Scanning Behavioral Data...</span>
    </div>
  );

  return (
    <div className="pt-28 pb-32 px-6 space-y-8 max-w-md mx-auto min-h-screen">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-white leading-tight">Psychology Engine</h2>
          <p className="text-xs text-slate-400">Behavioral patterns & emotional analytics.</p>
        </div>
        <button 
          onClick={() => navigate('/insights', { state: { tab: 'psychology' } })}
          className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-primary"
        >
          <History size={20} />
        </button>
      </div>

      {!report ? (
        <div className="glass-card p-8 rounded-3xl border border-slate-800/50 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <BrainCircuit size={40} className="text-primary indigo-glow" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">Unlock Your Trading Profile</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Our AI analyzes your execution timing, emotions, and risk habits to detect "Behavioral Leaks" before they cost you capital.
            </p>
          </div>

          {reportError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-wider">
              {reportError}
            </div>
          )}

          <button 
            onClick={handleGenerateReport}
            disabled={generating || trades.length < 5}
            className="w-full py-4 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {generating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing Mindset...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Profile
              </>
            )}
          </button>
          {trades.length < 5 && (
            <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest">
              Requires {5 - trades.length} more journal entries
            </p>
          )}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {/* Personality Header */}
            <div className="glass-card p-6 rounded-3xl border border-slate-800 relative overflow-hidden group">
              <div className="absolute top-[-20px] right-[-20px] opacity-10 group-hover:opacity-20 transition-all duration-700 -rotate-12 group-hover:rotate-0">
                <Brain size={140} className="text-primary" />
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="px-2 py-1 bg-primary/20 text-primary text-[8px] font-black uppercase tracking-widest rounded-md border border-primary/30">
                    Trading Personality
                  </div>
                </div>
                <h3 className="text-3xl font-display font-black text-white italic tracking-tight underline decoration-primary/30 decoration-4 underline-offset-8">
                  {report.personalityType}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                  {report.personalityDescription}
                </p>
              </div>
            </div>

            {/* Core Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card p-5 rounded-3xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-primary">
                  <Award size={14} />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Discipline</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-display font-black text-white">{report.disciplineScore}</span>
                  <span className="text-[10px] font-bold text-slate-500 pb-1">/100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${report.disciplineScore}%` }}
                     className={`h-full ${report.disciplineScore > 70 ? 'bg-emerald-500' : 'bg-primary'}`}
                   />
                </div>
              </div>

              <div className="glass-card p-5 rounded-3xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-secondary">
                  <Flame size={14} />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Volatility</span>
                </div>
                <div className="flex items-end gap-2 text-white">
                  <span className="text-3xl font-display font-black">{report.emotionalVolatility}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${report.emotionalVolatility}%` }}
                     className={`h-full ${report.emotionalVolatility > 50 ? 'bg-red-500' : 'bg-secondary'}`}
                   />
                </div>
              </div>
            </div>

            {/* Detected Patterns */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                 <Swords size={16} className="text-primary" />
                 <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Behavioral Patterns Detected</h4>
              </div>
              <div className="space-y-4">
                {report.detectedPatterns?.map((p, i) => (
                  <div key={i} className="glass-card p-5 rounded-2xl border border-slate-800/50 flex gap-4">
                    <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                      p.impact === 'Negative' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                       {p.impact === 'Negative' ? <TrendingDown size={20} /> : <TrendingUp size={20} />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h5 className="text-sm font-bold text-white">{p.pattern}</h5>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest ${
                          p.frequency === 'High' ? 'bg-red-500/20 text-red-500' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {p.frequency}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed font-medium">{p.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Emotional Trend Chart */}
            <section className="space-y-4">
               <div className="flex items-center gap-2">
                 <LineChartIcon size={16} className="text-secondary" />
                 <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Emotional Equilibrium</h4>
              </div>
              <div className="glass-card p-6 h-[220px] rounded-3xl border border-slate-800">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={report.emotionalTrends || []}>
                    <defs>
                      <linearGradient id="colorDisc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.3} />
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 9, fill: '#64748b', fontWeight: 600 }} 
                      dy={10}
                    />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 600 }}
                      labelStyle={{ color: '#64748b', fontSize: '8px', marginBottom: '4px' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="disciplineLevel" 
                      stroke="var(--color-primary)" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorDisc)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Personal Roadmap */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target size={16} className="text-secondary" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Corrective Roadmap</h4>
                </div>
              </div>
              <div className="space-y-3">
                {report.improvementPlan?.map((plan, i) => (
                  <div key={i} className="glass-card p-5 rounded-2xl border border-slate-800 flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] font-black text-primary shrink-0">
                      0{i+1}
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <h5 className="text-[10px] font-black uppercase text-secondary tracking-widest">{plan.area}</h5>
                        <div className="flex items-center gap-1 text-[9px] text-slate-500 font-mono">
                          <Timer size={10} />
                          {plan.timeframe}
                        </div>
                      </div>
                      <p className="text-xs text-white font-bold leading-relaxed">{plan.actionableStep}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Coach Voice */}
            <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10 relative overflow-hidden">
               <Sparkles size={24} className="absolute top-2 right-2 text-primary/20" />
               <p className="text-xs text-slate-300 leading-relaxed italic pr-4">
                 "{report.coachSummary}"
               </p>
               <p className="text-[9px] text-primary font-black uppercase tracking-widest mt-4 flex items-center gap-2">
                 - TradeMind AI Coach
               </p>
            </div>

            {reportError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-wider text-center">
                {reportError}
              </div>
            )}

            <button 
              onClick={handleGenerateReport}
              disabled={generating}
              className="w-full py-4 rounded-xl border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
            >
              {generating ? "Recalculating..." : "Refresh Weekly Analysis"}
            </button>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

const Layout = ({ user }: { user: User }) => (
  <div className="min-h-screen bg-slate-950">
    <Header user={user} />
    <main className="max-w-md mx-auto">
      <Outlet />
    </main>
    <NavBar />
  </div>
);

const AppContent = ({ user }: { user: User | null }) => {
  const navigate = useNavigate();

  return (
    <Routes>
      {!user ? (
        <Route path="*" element={<LandingPage />} />
      ) : (
        <Route element={<Layout user={user} />}>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/dashboard" element={<Dashboard user={user} />} />
          <Route path="/journal" element={<Journal user={user} />} />
          <Route path="/academy" element={<Academy user={user} />} />
          <Route path="/add-trade" element={<AddTrade user={user} />} />
          <Route path="/insights" element={<Insights user={user} />} />
          <Route path="/psychology" element={<PsychologyHub user={user} />} />
          <Route path="/import" element={
            <div className="pt-28 pb-32 px-6 max-w-md mx-auto min-h-screen">
              <div className="flex items-center gap-3 mb-8">
                <button onClick={() => navigate('/dashboard')} className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                  <X size={20} />
                </button>
                <h2 className="text-2xl font-display font-bold text-white">Import History</h2>
              </div>
              <MT5Import user={user} onComplete={() => navigate('/journal')} />
            </div>
          } />

          <Route path="/performance" element={<div className="p-20 text-center opacity-50">Performance Module (WIP)</div>} />
          <Route path="/settings" element={
            <div className="pt-24 px-6 flex flex-col items-center gap-6 text-white">
              <div className="w-24 h-24 rounded-full border-2 border-primary/20 overflow-hidden">
                 <img src={user.photoURL || ''} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">{user.displayName}</h2>
              
              <div className="w-full space-y-4">
                <button 
                  onClick={() => navigate('/import')}
                  className="w-full flex items-center justify-between p-4 glass-card rounded-2xl border border-primary/20 bg-primary/5 hover:border-primary/40 transition"
                >
                  <div className="flex items-center gap-3">
                    <FileUp size={20} className="text-primary" />
                    <span className="text-sm font-bold text-white">Import MT5 History</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-600" />
                </button>

                <button 
                  onClick={() => auth.signOut()}
                  className="w-full flex items-center justify-between p-4 glass-card rounded-2xl border border-slate-800 hover:border-red-500/20 transition group"
                >
                  <div className="flex items-center gap-3">
                    <LogOut size={20} className="text-slate-500 group-hover:text-red-400" />
                    <span className="text-sm font-bold text-slate-500 group-hover:text-red-400">Sign Out</span>
                  </div>
                </button>
              </div>
            </div>
          } />
        </Route>
      )}
    </Routes>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Monitoring auth state...");
    return onAuthStateChanged(auth, (u) => {
      console.log("Auth state changed:", u ? `User logged in: ${u.email}` : "No user logged in");
      setUser(u);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <Router>
      <AppContent user={user} />
    </Router>
  );
}
