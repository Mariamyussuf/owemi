'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Debt {
  _id: string;
  amount: number;
  item: string;
  due_date: string;
  status: 'unpaid' | 'paid';
  customer_id: {
    _id: string;
    name: string;
    photo_url?: string;
  };
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return `${Math.abs(diffDays)} days overdue`;
  } else if (diffDays === 0) {
    return 'Due today';
  } else if (diffDays === 1) {
    return 'Due tomorrow';
  } else {
    return `Due in ${diffDays} days`;
  }
}

function getStatusColor(dateString: string, status: string): string {
  if (status === 'paid') return 'text-green-600';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'text-red font-semibold';
  if (diffDays <= 3) return 'text-amber font-semibold';
  return 'text-gray-500';
}

function getStatusBadge(dateString: string, status: string) {
  if (status === 'paid') {
    return { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', label: 'Paid' };
  }
  
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { bg: 'bg-red-light', text: 'text-red', dot: 'bg-red', label: 'Overdue' };
  }
  if (diffDays <= 3) {
    return { bg: 'bg-amber-light', text: 'text-amber', dot: 'bg-amber', label: 'Due Soon' };
  }
  return { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Active' };
}

function AnimatedAmount({ amount }: { amount: number }) {
  const [displayAmount, setDisplayAmount] = useState(0);
  
  useEffect(() => {
    const duration = 1000;
    const steps = 60;
    const increment = amount / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= amount) {
        setDisplayAmount(amount);
        clearInterval(timer);
      } else {
        setDisplayAmount(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [amount]);
  
  return <span>{formatCurrency(displayAmount)}</span>;
}

export default function Home() {
  const router = useRouter();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [totalOutstanding, setTotalOutstanding] = useState(0);
  const [traderName, setTraderName] = useState('');
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = api.getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setTraderName(payload.name || 'Trader');
    } catch {
      setTraderName('Trader');
    }

    loadDebts();
  }, [router]);

  const loadDebts = async () => {
    const result = await api.getDebts();
    if (result.data) {
      setDebts(result.data.debts.filter((d: Debt) => d.status === 'unpaid'));
      setTotalOutstanding(result.data.summary.total_outstanding);
    }
    setLoading(false);
  };

  const handleNewCredit = () => {
    router.push('/verify');
  };

  const handleDebtClick = (debt: Debt) => {
    const isOverdue = new Date(debt.due_date) < new Date();
    if (isOverdue && debt.status === 'unpaid') {
      router.push(`/payment?debtId=${debt._id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-green-600/20 border-t-green-600 rounded-full animate-spin" />
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-green-400 rounded-full animate-spin" style={{ animationDuration: '1.5s' }} />
        </div>
      </div>
    );
  }

  return (
    <main className={`min-h-screen bg-surface pb-28 transition-opacity duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
      <header className="app-header relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-green-400/10 rounded-full blur-2xl" />
        
        <div className="relative z-10">
          <p className="text-sm text-white/70 mb-1 font-medium">Welcome back,</p>
          <h1 className="text-2xl font-bold mb-6">{traderName}</h1>
          
          <div className="bg-white/10 backdrop-blur-md rounded-[20px] p-5 border border-white/20">
            <p className="text-xs uppercase tracking-widest text-white/60 mb-2 font-semibold">
              Total Outstanding
            </p>
            <p className="amount-display text-white">
              <AnimatedAmount amount={totalOutstanding} />
            </p>
            <div className="flex items-center gap-2 mt-3">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <p className="text-xs text-white/70">
                {debts.length} active debt{debts.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="px-5 py-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">
            Your Debtors
          </h2>
          <span className="text-xs text-gray-400">{debts.length} total</span>
        </div>

        {debts.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-100 to-green-50 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-gray-700 text-xl font-semibold mb-2">All caught up!</p>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              No outstanding debts. Start building trust with your customers.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {debts.map((debt, index) => {
              const badge = getStatusBadge(debt.due_date, debt.status);
              const isOverdue = new Date(debt.due_date) < new Date();
              
              return (
                <div
                  key={debt._id}
                  onClick={() => handleDebtClick(debt)}
                  className={`card-interactive p-5 animate-slide-up ${isOverdue ? 'border-l-4 border-l-red' : ''}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="avatar w-12 h-12 flex-shrink-0">
                        {debt.customer_id.photo_url ? (
                          <img
                            src={debt.customer_id.photo_url}
                            alt={debt.customer_id.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-green-600 font-bold text-lg">
                            {debt.customer_id.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-base">{debt.customer_id.name}</p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {debt.item || 'Unspecified item'}
                        </p>
                        <span className={`status-badge mt-2 ${badge.bg} ${badge.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {badge.label}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-gray-900">{formatCurrency(debt.amount)}</p>
                      <p className={`text-xs mt-1 ${getStatusColor(debt.due_date, debt.status)}`}>
                        {formatRelativeDate(debt.due_date)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fab">
        <button onClick={handleNewCredit} className="fab-button group">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <span>New Credit</span>
          </div>
        </button>
        <p className="text-center text-xs text-gray-400 mt-3">
          Verify customer before extending credit
        </p>
      </div>
    </main>
  );
}
