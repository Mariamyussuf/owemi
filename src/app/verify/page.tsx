'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type IdType = 'bvn' | 'nin';

export default function VerifyCustomer() {
  const router = useRouter();
  const [idType, setIdType] = useState<IdType>('bvn');
  const [idNumber, setIdNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (idType === 'bvn' && !/^\d{11}$/.test(idNumber)) {
      setError('BVN must be exactly 11 digits');
      setLoading(false);
      return;
    }

    if (idType === 'nin' && !/^\d{11}$/.test(idNumber)) {
      setError('NIN must be exactly 11 digits');
      setLoading(false);
      return;
    }

    const result = await api.verifyCustomer(idNumber);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.data) {
      const params = new URLSearchParams({
        customer: JSON.stringify(result.data.customer),
        credit_data: JSON.stringify(result.data.credit_data),
        has_overdue: result.data.has_overdue_owemi_debts.toString(),
        overdue_count: result.data.overdue_debts_count.toString(),
      });
      router.push(`/result?${params.toString()}`);
    }
  };

  return (
    <main className={`min-h-screen bg-surface transition-opacity duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
      {/* Premium Header */}
      <div className="app-header relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl" />
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors mb-4"
        >
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </div>
          Back
        </button>
        <h1 className="text-2xl font-bold">Verify Customer</h1>
        <p className="text-white/60 text-sm mt-1">Confirm identity before extending credit</p>
      </div>

      {/* Elevated Instruction Banner */}
      <div className="mx-5 -mt-4 relative z-10">
        <div className="card bg-gradient-to-r from-green-50 to-white p-5 border-l-4 border-l-green-500">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-green-900 text-sm">Hand your phone to the customer</p>
              <p className="text-green-700/80 text-sm mt-1">Ask them to type their {idType.toUpperCase()} below</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="px-5 py-8">
        {/* ID Type Toggle - Premium Style */}
        <div className="flex gap-3 mb-8 p-1 bg-gray-100 rounded-[16px]">
          <button
            type="button"
            onClick={() => { setIdType('bvn'); setIdNumber(''); setError(''); }}
            className={`flex-1 py-3 px-4 rounded-[14px] text-sm font-semibold transition-all duration-300 ${
              idType === 'bvn'
                ? 'bg-white text-green-700 shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            BVN
          </button>
          <button
            type="button"
            onClick={() => { setIdType('nin'); setIdNumber(''); setError(''); }}
            className={`flex-1 py-3 px-4 rounded-[14px] text-sm font-semibold transition-all duration-300 ${
              idType === 'nin'
                ? 'bg-white text-green-700 shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            NIN
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Premium Input */}
          <div className="relative">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
              Enter {idType.toUpperCase()}
            </label>
            <div className="relative">
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                maxLength={11}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, ''))}
                className="input-field text-center text-3xl font-mono tracking-[0.25em] py-6 h-20"
                placeholder="•••••••••••"
                required
              />
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                <span className={`text-xs font-medium transition-colors ${idNumber.length === 11 ? 'text-green-500' : 'text-gray-400'}`}>
                  {idNumber.length}/11
                </span>
              </div>
            </div>
            
            {/* Progress dots */}
            <div className="flex justify-center gap-1 mt-3">
              {[...Array(11)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
                    i < idNumber.length ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Privacy Note */}
          <div className="flex items-center justify-center gap-2 text-gray-400">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            <span className="text-xs font-medium">You will not see this number</span>
          </div>

          {error && (
            <div className="bg-red-light/80 backdrop-blur-sm border border-red/20 text-red text-sm p-4 rounded-[14px] animate-slide-up">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || idNumber.length !== 11}
            className="btn-primary w-full"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Verifying...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span>Verify Now</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            )}
          </button>
        </form>
      </div>

      {/* Premium Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center z-50 animate-fade-in">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-green-100 border-t-green-600 rounded-full animate-spin" />
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-green-400 rounded-full animate-spin" style={{ animationDuration: '1.5s' }} />
          </div>
          <p className="text-green-700 font-semibold mt-6 text-lg">Verifying identity...</p>
          <p className="text-gray-500 text-sm mt-2">Connecting to Interswitch</p>
        </div>
      )}
    </main>
  );
}
