import React from 'react';
import {
    Receipt,
    TrendingUp,
    CheckCircle2,
    Clock,
    DollarSign,
    Boxes,
    FileSpreadsheet,
    ArrowUpRight,
    Building2
} from 'lucide-react';
import { FeeInvoice } from '../../types';

interface AccountantDashboardProps {
    invoices: FeeInvoice[];
}

export function AccountantDashboard({ invoices }: AccountantDashboardProps) {
    const totalBilled = invoices.reduce((acc, i) => acc + (i.billedAmountGHS || 0), 0);
    const totalCollected = invoices.reduce((acc, i) => acc + (i.paidAmountGHS || 0), 0);
    const outstandingDebt = invoices.reduce((acc, i) => acc + (i.balanceGHS || 0), 0);
    const unpaidCount = invoices.filter((i) => i.status !== 'PAID').length;
    const collectionRate = totalBilled > 0 ? ((totalCollected / totalBilled) * 100).toFixed(1) : '0.0';

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <Receipt className="w-3.5 h-3.5 text-pink-400" /> Finance & Treasury Operations
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        Accountant Financial Control Dashboard
                    </h1>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                        GCB Operational Bank Account & MTN Merchant Wallet Real-Time Reconciliation • Term 3, 2026
                    </p>
                </div>

                <div className="flex gap-2 relative z-10">
                    <span className="px-3 py-1.5 bg-pink-600 text-white text-xs font-black rounded-xl border border-pink-500 shadow">
                        Collection Rate: {collectionRate}%
                    </span>
                </div>
            </div>

            {/* Financial KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Total Term Collections</span>
                        <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-0.5 block">
                            GHS {totalCollected.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10px] text-sky-600 font-semibold mt-0.5 block">Total billed: GHS {totalBilled.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Outstanding Debtors</span>
                        <span className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5 block">
                            GHS {outstandingDebt.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10px] text-rose-500 font-semibold mt-0.5 block">{unpaidCount} Unpaid Student Invoices</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center">
                        <Clock className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Monthly GRA PAYE Tax</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">GHS 0.00</span>
                        <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">Run payroll to compute</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                        <Building2 className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">SSNIT Pension Fund</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">GHS 0.00</span>
                        <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">5.5% Tier-1 & Tier-2</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
