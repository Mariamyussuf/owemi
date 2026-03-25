'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

interface Debt {
  _id: string;
  amount: number;
  item: string;
  due_date: string;
  customer_id: {
    _id: string;
    name: string;
    photo_url?: string;
    phone?: string;
  };
  days_overdue?: number;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);
}

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const debtId = searchParams.get('debtId');

  const [debt, setDebt] = useState<Debt | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [paymentLink, setPaymentLink] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!debtId) {
      router.push('/');
      return;
    }
    loadDebt();
  }, [debtId, router]);

  const loadDebt = async () => {
    // Get debt details from overdue debts endpoint
    const result = await api.getOverdueDebts();
    if (result.data) {
      const foundDebt = result.data.debts.find((d: Debt) => d._id === debtId);
      if (foundDebt) {
        setDebt(foundDebt);
      } else {
        router.push('/');
      }
    }
    setLoading(false);
  };

  const handleWhatsAppShare = async () => {
    if (!debt) return;
    
    setGeneratingLink(true);
    const result = await api.generatePaymentLink(debt._id);
    setGeneratingLink(false);

    if (result.data?.payment_link) {
      const message = `Hi ${debt.customer_id.name}, you have an outstanding payment of ${formatCurrency(debt.amount)} for ${debt.item || 'goods'} that is ${debt.days_overdue} days overdue. Please pay here: ${result.data.payment_link}`;
      const whatsappUrl = `https://wa.me/${debt.customer_id.phone?.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  const handleCopyLink = async () => {
    if (!debt) return;
    
    setGeneratingLink(true);
    const result = await api.generatePaymentLink(debt._id);
    setGeneratingLink(false);

    if (result.data?.payment_link) {
      navigator.clipboard.writeText(result.data.payment_link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!debt) return null;

  return (
    <main className="min-h-screen bg-surface">
      {/* Header */}
      <div className="bg-green-900 text-white px-5 pt-8 pb-6">
        <button
          onClick={() => router.push('/')}
          className="flex items-center text-sm opacity-80 mb-4"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Ledger
        </button>
        <h1 className="text-xl font-bold">Collect Payment</h1>
      </div>

      <div className="px-5 py-6 space-y-4">
        {/* Customer Card */}
        <div className="bg-white rounded-[14px] p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-green-100">
              {debt.customer_id.photo_url ? (
                <img
                  src={debt.customer_id.photo_url}
                  alt={debt.customer_id.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-green-600 font-bold text-lg">
                  {debt.customer_id.name?.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <h2 className="font-bold text-base">{debt.customer_id.name}</h2>
              <span className="status-badge bg-green-100 text-green-700 text-[10px]">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                Verified
              </span>
            </div>
          </div>
        </div>

        {/* Debt Card */}
        <div className="bg-red-light rounded-[14px] p-5">
          <p className="text-xs uppercase tracking-wide text-red font-bold mb-1">
            Amount Due
          </p>
          <p className="text-[28px] font-bold text-red">
            {formatCurrency(debt.amount)}
          </p>
          <p className="text-sm text-red mt-1">
            {debt.item || 'Unspecified item'}
          </p>
          <p className="text-xs text-red opacity-80 mt-1">
            Recorded {new Date(debt.due_date).toLocaleDateString()}
          </p>
        </div>

        {/* Overdue Banner */}
        <div className="bg-amber-light rounded-[14px] p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-amber flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="font-bold text-amber text-sm">
              {debt.days_overdue} days past due date
            </p>
            <p className="text-sm text-gray-700">Time to collect</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4">
          <button
            onClick={handleWhatsAppShare}
            disabled={generatingLink}
            className="w-full py-4 px-6 rounded-[14px] font-bold text-white flex items-center justify-center gap-2 transition-colors"
            style={{ backgroundColor: '#25D366' }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
            Send via WhatsApp
          </button>

          <button
            onClick={handleCopyLink}
            disabled={generatingLink}
            className="btn-ghost w-full"
          >
            {copied ? (
              <>
                <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy Payment Link
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}

export default function Payment() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PaymentContent />
    </Suspense>
  );
}
