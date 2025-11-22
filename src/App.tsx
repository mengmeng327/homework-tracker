import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  History, 
  ShoppingBag, 
  ArrowLeft, 
  Trash2,
  Star,
  TrendingUp,
  CheckCircle as CheckCircleIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import confetti from 'canvas-confetti';

import { TASK_RULES, STORAGE_KEY } from './constants';
import { Transaction, RewardType, TaskCategory } from './types';
import { TaskCard } from './components/TaskCard';
import { AnimatedCounter } from './components/AnimatedCounter';

interface AppState {
  points: number;
  transactions: Transaction[];
}

const INITIAL_STATE: AppState = {
  points: 0,
  transactions: [],
};

function App() {
  // --- State ---
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });
  
  const [activeTab, setActiveTab] = useState<'tasks' | 'history' | 'redeem' | 'stats'>('tasks');
  const [toyName, setToyName] = useState('');
  const [toyPrice, setToyPrice] = useState('');

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Derived state: Map of Task ID -> Transaction ID for today's completed tasks
  const todayTransactionMap = useMemo(() => {
    const map = new Map<string, string>();
    const todayStr = new Date().toDateString();
    
    state.transactions.forEach(tx => {
      // Only care about EARN transactions that have a taskId and date is today
      if (tx.type === RewardType.EARN && tx.taskId && new Date(tx.date).toDateString() === todayStr) {
        map.set(tx.taskId, tx.id);
      }
    });
    return map;
  }, [state.transactions]);
  
  const handleAddPoints = (amount: number, description: string, taskId?: string) => {
    // Prevent double submission if valid taskId provided (though UI handles this too)
    if (taskId && todayTransactionMap.has(taskId)) {
      return;
    }

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      taskId: taskId,
      date: new Date().toISOString(),
      timestamp: Date.now(),
      amount: amount,
      description,
      type: RewardType.EARN,
    };

    setState(prev => ({
      points: prev.points + amount,
      transactions: [newTransaction, ...prev.transactions]
    }));

    // Trigger confetti for big gains
    if (amount >= 5) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#fbbf24', '#10b981']
      });
    }
  };

  const handleRedeem = () => {
    const cost = parseInt(toyPrice);
    if (!toyName || isNaN(cost) || cost <= 0) return;
    
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      timestamp: Date.now(),
      amount: -cost,
      description: `兑换: ${toyName}`,
      type: RewardType.SPEND,
    };

    setState(prev => ({
      points: prev.points - cost,
      transactions: [newTransaction, ...prev.transactions]
    }));

    setToyName('');
    setToyPrice('');
    setActiveTab('tasks');
  };

  const handleUndo = (transactionId: string) => {
    const tx = state.transactions.find(t => t.id === transactionId);
    if (!tx) return;

    setState(prev => ({
      points: prev.points - tx.amount, // Reverse the amount
      transactions: prev.transactions.filter(t => t.id !== transactionId)
    }));
  };

  // --- Computed Data ---
  const dailyData = useMemo(() => {
    const last7Days = new Map<string, number>();
    const today = new Date();
    
    // Initialize last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
      last7Days.set(dateStr, 0);
    }

    // Fill with data
    state.transactions.forEach(tx => {
      if (tx.type === RewardType.EARN || tx.type === RewardType.BONUS) {
        const dateStr = new Date(tx.date).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
        if (last7Days.has(dateStr)) {
          last7Days.set(dateStr, (last7Days.get(dateStr) || 0) + tx.amount);
        }
      }
    });

    return Array.from(last7Days.entries()).map(([date, points]) => ({ date, points }));
  }, [state.transactions]);

  const todayPoints = useMemo(() => {
    const todayStr = new Date().toDateString();
    return state.transactions
      .filter(t => new Date(t.date).toDateString() === todayStr && t.amount > 0)
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [state.transactions]);

  // --- Views ---
  
  const renderTasks = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 pb-24"
    >
      {/* School Section */}
      <div>
        <h2 className="text-lg font-extrabold text-slate-700 mb-4 flex items-center gap-2">
          <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
          学校作业
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TASK_RULES.filter(t => t.category === TaskCategory.SCHOOL).map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onComplete={handleAddPoints} 
              todayTransactions={todayTransactionMap}
              onUndo={handleUndo}
            />
          ))}
        </div>
      </div>

      {/* Home Section */}
      <div>
        <h2 className="text-lg font-extrabold text-slate-700 mb-4 flex items-center gap-2">
          <span className="w-1 h-6 bg-indigo-500 rounded-full"></span>
          家庭作业
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TASK_RULES.filter(t => t.category === TaskCategory.HOME).map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onComplete={handleAddPoints} 
              todayTransactions={todayTransactionMap}
              onUndo={handleUndo}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderHistory = () => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-4 pb-24"
    >
      <h2 className="text-xl font-bold text-slate-800 mb-4">积分记录</h2>
      {state.transactions.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>暂无记录，快去完成任务吧！</p>
        </div>
      ) : (
        state.transactions.map((tx) => (
          <div key={tx.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-800">{tx.description}</p>
              <p className="text-xs text-slate-400">{new Date(tx.timestamp).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className={`font-bold text-lg ${tx.amount > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {tx.amount > 0 ? '+' : ''}{tx.amount}
              </span>
              <button 
                onClick={() => handleUndo(tx.id)}
                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                title="撤销"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))
      )}
    </motion.div>
  );

  const renderRedeem = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow-lg border border-slate-100 mt-8"
    >
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">兑换奖励</h2>
        <p className="text-slate-500 text-sm mt-2">输入购买的物品和价格，将从积分中扣除。</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">物品名称</label>
          <input 
            type="text" 
            value={toyName}
            onChange={(e) => setToyName(e.target.value)}
            placeholder="例如：乐高玩具"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">花费积分 (金额)</label>
          <input 
            type="number" 
            value={toyPrice}
            onChange={(e) => setToyPrice(e.target.value)}
            placeholder="0"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all font-mono text-lg"
          />
        </div>
        
        <button 
          onClick={handleRedeem}
          disabled={!toyName || !toyPrice}
          className="w-full py-4 bg-red-500 hover:bg-red-600 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-red-200 transition-all mt-4"
        >
          确认兑换
        </button>
        
        <p className="text-center text-xs text-slate-400 mt-4">
          当前余额: {state.points} 分
        </p>
      </div>
    </motion.div>
  );

  const renderStats = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h2 className="text-xl font-bold text-slate-800">近期表现</h2>
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dailyData}>
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
            <Tooltip 
              cursor={{fill: '#f1f5f9'}} 
              contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
            />
            <Bar dataKey="points" radius={[4, 4, 0, 0]}>
              {dailyData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.points >= 15 ? '#10b981' : '#3b82f6'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="bg-gradient-to-r from-amber-100 to-orange-100 p-6 rounded-2xl border border-orange-200 flex items-center gap-4">
        <div className="p-3 bg-white/50 rounded-full">
          <Trophy className="w-8 h-8 text-amber-600" />
        </div>
        <div>
          <h3 className="font-bold text-amber-900">再接再厉！</h3>
          <p className="text-amber-700 text-sm">
            你今天已经获得了 <strong>{todayPoints}</strong> 积分。继续保持，如果一周内达到 150 分，将获得神秘奖励！
          </p>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-yellow-400 p-1.5 rounded-lg shadow-sm">
              <Star className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-800">Star<span className="text-blue-600">Achiever</span></span>
          </div>
          
          <div className="flex items-center gap-3 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total</span>
            <div className="text-2xl text-blue-600">
              <AnimatedCounter value={state.points} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'tasks' && renderTasks()}
          {activeTab === 'history' && renderHistory()}
          {activeTab === 'redeem' && renderRedeem()}
          {activeTab === 'stats' && renderStats()}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe-area">
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
          <NavButton 
            active={activeTab === 'tasks'} 
            onClick={() => setActiveTab('tasks')} 
            icon={<CheckCircleIcon />} 
            label="打卡" 
          />
          <NavButton 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')} 
            icon={<TrendingUp />} 
            label="图表" 
          />
           <NavButton 
            active={activeTab === 'redeem'} 
            onClick={() => setActiveTab('redeem')} 
            icon={<ShoppingBag />} 
            label="兑换" 
          />
          <NavButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            icon={<History />} 
            label="记录" 
          />
        </div>
      </div>
    </div>
  );
}

// Helper Component for Navigation
const NavButton = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${active ? 'text-blue-600 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
  >
    <div className={`w-6 h-6 mb-1 ${active ? 'stroke-[2.5px]' : 'stroke-[2px]'}`}>
      {icon}
    </div>
    <span className="text-[10px] font-bold">{label}</span>
  </button>
);

export default App;