import React from 'react';
import {
    Receipt,
    CreditCard,
    Smartphone,
    CheckCircle2,
    DollarSign,
    Printer,
    Search
} from 'lucide-react';
import { FeeInvoice } from '../../types';
import { useModal } from '../../context/ModalContext';

interface CashierDashboardProps {
    invoices: FeeInvoice[];
    onRecordPayment: (id: string, amount: number, method: string) => void;
}

export function CashierDashboard({ invoices, onRecordPayment }: CashierDashboardProps) {
    const { showAlert } = useModal();
    const todayReceipts = [
        { time: '09:14 AM', student: 'Kwame Mensah (JHS 2B)', receiptNo: 'REC-84910', amount: 1250, method: 'MTN Mobile Money' },
        { time: '10:30 AM', student: 'Ezekiel Owusu (Primary 4)', receiptNo: 'REC-84911', amount: 980, method: 'Cash Counter' },
        { time: '11:45 AM', student: 'Abena Osei (Creche)', receiptNo: 'REC-84912', amount: 1500, method: 'VISA Card POS' },
    ];

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <Receipt className="w-3.5 h-3.5 text-pink-400" /> Cashier POS Till & Payment Terminal
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        Front Desk Cashier Till
                    </h1>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                        Accept Cash, Mobile Money, and Card Payments • Instant Receipt Issuance
                    </p>
                </div>

                <div className="flex gap-2 relative z-10">
                    <button
                        onClick={() => showAlert({
                            title: 'POS Shift Summary',
                            message: 'Opening POS Receipt Printer...',
                            variant: 'info'
                        })}
                        className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-pink-700"
                    >
                        <Printer className="w-3.5 h-3.5 text-pink-200" /> Print Till Shift Summary
                    </button>
                </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Today's Total Collected</span>
                        <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5 block">GHS 3,730.00</span>
                        <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">3 Transactions Processed</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                        <DollarSign className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Mobile Money MoMo</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">GHS 1,250.00</span>
                        <span className="text-[10px] text-amber-600 font-semibold mt-0.5 block">Paystack Auto-Settled</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                        <Smartphone className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Physical Cash In Till</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">GHS 980.00</span>
                        <span className="text-[10px] text-indigo-600 font-semibold mt-0.5 block">Ready for Bank Deposit</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                        <CreditCard className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Today's Transactions Log */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-emerald-600" /> Till Receipts Journal (Today)
                </h3>

                <div className="space-y-2.5 text-xs">
                    {todayReceipts.map((rcp, idx) => (
                        <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                            <div>
                                <span className="font-mono font-bold text-slate-400 text-[10px]">{rcp.time} • {rcp.receiptNo}</span>
                                <h4 className="font-bold text-slate-900 dark:text-white text-xs">{rcp.student}</h4>
                                <span className="text-slate-500 font-medium text-[11px]">Channel: {rcp.method}</span>
                            </div>
                            <div className="text-right">
                                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 block">GHS {rcp.amount.toLocaleString()}</span>
                                <button className="text-[10px] text-amber-600 dark:text-amber-400 font-bold hover:underline">
                                    Re-print Receipt 🖨️
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
