'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

interface Customer {
  id: string;
  name: string;
  photo_url: string;
  phone: string;
  bvn: string;
  owemi_score: number;
}

interface CreditData {
  has_credit_history: boolean;
  score?: number;
  status?: 'reliable' | 'caution' | 'high_risk';
  loans?: Array<{ amount: number; status: string; date: string }>;
  message?: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);
}

function getCreditStatusState(creditData: CreditData, hasOverdue: boolean): string {
  if (hasOverdue) return 'D';
  if (!creditData.has_credit_history) return 'B';
  if (creditData.status === 'reliable') return 'A';
  if (creditData.status === 'caution') return 'B';
  return 'B';
}

function getStateVisuals(state: string, creditData?: CreditData) {
  switch (state) {
    case 'A':
      return {
        cardBg: 'bg-green-100',
        cardBorder: 'border-green-600',
        title: 'Reliable Payer',
        message: 'Good credit history. Customer has repaid loans on time.',
        badge: 'bg-green-100 text-green-700',
        badgeText: 'Good Credit',
      };
    case 'B':
      return {
        cardBg: 'bg-gray-100',
        cardBorder: 'border-gray-400',
        title: 'No Formal Record',
        message: 'Real and traceable. No formal credit history found.',
        badge: 'bg-gray-100 text-gray-700',
        badgeText: 'No History',
      };
    case 'D':
      return {
        cardBg: 'bg-red-light',
        cardBorder: 'border-red',
        title: 'Has Overdue Debt',
        message: 'This customer has overdue debts on OweMi.',
        badge: 'bg-red-light text-red',
        badgeText: 'Overdue',
      };
    default:
      return {
        cardBg: 'bg-gray-100',
        cardBorder: 'border-gray-400',
        title: 'Unknown',
        message: 'Unable to determine credit status.',
        badge: 'bg-gray-100 text-gray-700',
        badgeText: 'Unknown',
      };
  }
}

function ResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const customer: Customer = JSON.parse(searchParams.get('customer') || '{}');
  const creditData: CreditData = JSON.parse(searchParams.get('credit_data') || '{}');
  const hasOverdue = searchParams.get('has_overdue') === 'true';
  const overdueCount = parseInt(searchParams.get('overdue_count') || '0');

  const [amount, setAmount] = useState('');
  const [item, setItem] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const state = getCreditStatusState(creditData, hasOverdue);
  const visuals = getStateVisuals(state, creditData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !dueDate) return;

    setLoading(true);
    const result = await api.createDebt(
      customer.id,
      parseFloat(amount),
      item,
      dueDate
    );

    if (result.data) {
      setSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 1500);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-5">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-green-900 mb-2">Debt Recorded</h2>
        <p className="text-gray-600">Redirecting to your ledger...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-surface pb-24">
      {/* Header */}
      <div className="bg-green-900 text-white px-5 pt-8 pb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center text-sm opacity-80 mb-4"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <h1 className="text-xl font-bold">Record Debt</h1>
      </div>

      {/* Customer Card */}
      <div className="px-5 -mt-3">
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          {/* Photo and Name */}
          <div className="text-center mb-6">
            <div className="w-[72px] h-[72px] mx-auto mb-3 rounded-full overflow-hidden border-4 border-green-500">
              {customer.photo_url ? (
                <img
                  src={customer.photo_url}
                  alt={customer.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-green-100 flex items-center justify-center text-green-600 text-2xl font-bold">
                  {customer.name?.charAt(0)}
                </div>
              )}
            </div>
            <h2 className="text-lg font-bold">{customer.name}</h2>
            
            {/* Badges */}
            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="status-badge bg-green-100 text-green-700">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Identity Confirmed
              </span>
              <span className="status-badge bg-green-100 text-green-700">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                BVN Verified
              </span>
            </div>
          </div>

          {/* Credit Status Card */}
          <div className={`rounded-[14px] p-4 border-2 ${visuals.cardBg} ${visuals.cardBorder} mb-6`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold">{visuals.title}</h3>
              <span className={`status-badge ${visuals.badge}`}>
                {visuals.badgeText}
              </span>
            </div>
            <p className="text-sm text-gray-700">{visuals.message}</p>
            
            {hasOverdue && (
              <p className="text-sm text-red font-medium mt-2">
                {overdueCount} overdue debt{overdueCount > 1 ? 's' : ''} on OweMi
              </p>
            )}

            {creditData?.score && (
              <div className="mt-3 pt-3 border-t border-black/10">
                <p className="text-sm">
                  <span className="font-semibold">Credit Score:</span>{' '}
                  <span className={creditData.score >= 600 ? 'text-green-600' : creditData.score >= 400 ? 'text-amber' : 'text-red'}>
                    {creditData.score}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Debt Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field"
                  placeholder="₦0.00"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="input-field"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-2">
                Item / Description
              </label>
              <input
                type="text"
                value={item}
                onChange={(e) => setItem(e.target.value)}
                className="input-field"
                placeholder="e.g. Rice, Garri..."
              />
            </div>

            <button
              type="submit"
              disabled={loading || !amount || !dueDate}
              className="btn-primary w-full mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Record This Debt'
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function Result() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ResultContent />
    </Suspense>
  );
}
