import React, { useState } from 'react';
import {
    DollarSign,
    Send,
    FileText,
    Clock,
    Search,
    CreditCard,
    Building2
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';

interface FeeReminderSMS {
    id: string;
    studentName: string;
    parentPhone: string;
    amountOutstandingGHS: number;
    message: string;
    sentAt: string;
    status: 'DELIVERED' | 'SENT';
}

export const AccountantCommunicationPage: React.FC = () => {
    const { showAlert } = useModal();
    const [studentName, setStudentName] = useState('');
    const [parentPhone, setParentPhone] = useState('');
    const [balanceGHS, setBalanceGHS] = useState<number>(0);
    const [messageBody, setMessageBody] = useState('');

    const [dispatches, setDispatches] = useState<FeeReminderSMS[]>([
        {
            id: 'acc-sms-1',
            studentName: 'Ama Serwaa (P5)',
            parentPhone: '0245998877',
            amountOutstandingGHS: 650,
            message: 'Dear Parent, please be reminded that GHS 650.00 remains outstanding on Ama Serwaa\'s Term 3 tuition. Kindly remit via MTN MoMo Merchant or GCB Bank.',
            sentAt: '2026-09-09 11:15',
            status: 'DELIVERED'
        }
    ]);

    const handleSendFeeReminder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageBody.trim() || !studentName.trim()) {
            showAlert({
                title: 'Missing Information',
                message: 'Please fill in student details and message content.',
                variant: 'warning'
            });
            return;
        }

        const newSms: FeeReminderSMS = {
            id: `acc-sms-${Date.now()}`,
            studentName,
            parentPhone: parentPhone || '0240000000',
            amountOutstandingGHS: balanceGHS,
            message: messageBody,
            sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            status: 'DELIVERED'
        };

        setDispatches([newSms, ...dispatches]);
        setMessageBody('');
        setStudentName('');
        setParentPhone('');
        setBalanceGHS(0);
        showAlert({
            title: 'Fee Reminder Dispatched',
            message: 'Payment notification sent to guardian via SMS gateway.',
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                            Finance & Billing Communication
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Accountant Desk</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <DollarSign className="w-6 h-6 text-emerald-600" />
                        Accountant Fee Balance & Payment SMS Dispatch
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Dispatch outstanding fee balance alerts, payment receipt SMS confirmations, and supplier payment advice slips to parents and vendors.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        Dispatch Fee Balance Reminder
                    </h2>

                    <form onSubmit={handleSendFeeReminder} className="space-y-3">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Student Name & Class *
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Ama Serwaa (Primary 5)"
                                value={studentName}
                                onChange={(e) => setStudentName(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Guardian Phone
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 0244123456"
                                    value={parentPhone}
                                    onChange={(e) => setParentPhone(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Outstanding (GHS)
                                </label>
                                <input
                                    type="number"
                                    value={balanceGHS}
                                    onChange={(e) => setBalanceGHS(Number(e.target.value))}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-xs dark:text-white"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                SMS Reminder Content *
                            </label>
                            <textarea
                                rows={4}
                                required
                                placeholder="Type fee reminder SMS text..."
                                value={messageBody}
                                onChange={(e) => setMessageBody(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Send className="w-4 h-4" /> Dispatch Fee SMS
                        </button>
                    </form>
                </div>

                {/* Sent List */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600" />
                        Dispatched Fee SMS Log
                    </h2>

                    <div className="space-y-3">
                        {dispatches.map((d) => (
                            <div key={d.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-xs">
                                            {d.studentName} <span className="font-mono text-slate-400">({d.parentPhone})</span>
                                        </h3>
                                        <span className="text-emerald-600 font-mono font-bold text-[11px]">
                                            Balance: GHS {d.amountOutstandingGHS.toLocaleString()}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">{d.sentAt}</span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">{d.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
