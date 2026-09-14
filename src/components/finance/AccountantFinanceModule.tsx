import React, { useState } from 'react';
import {
    DollarSign,
    Receipt,
    Plus,
    Search,
    CreditCard,
    FileText,
    CheckCircle2,
    Building2,
    Calendar
} from 'lucide-react';
import { FeeInvoice, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';

interface AccountantFinanceProps {
    invoices?: FeeInvoice[];
    branches?: Branch[];
    onRecordPayment?: (invoiceId: string, amount: number, method: string) => void;
}

export const AccountantFinanceModule: React.FC<AccountantFinanceProps> = ({
    invoices = [],
    branches = [],
    onRecordPayment
}) => {
    const { showAlert } = useModal();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);
    const [paymentAmount, setPaymentAmount] = useState<number>(0);
    const [paymentMethod, setPaymentMethod] = useState<string>('MTN MoMo');

    const filteredInvoices = invoices.filter((inv) =>
        inv.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleRecord = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedInvoice || paymentAmount <= 0) {
            showAlert({
                title: 'Invalid Payment Entry',
                message: 'Please select a student fee invoice and specify a valid payment amount.',
                variant: 'warning'
            });
            return;
        }

        if (onRecordPayment) {
            onRecordPayment(selectedInvoice.id, paymentAmount, paymentMethod);
        }

        showAlert({
            title: 'Payment Recorded & Receipt Issued',
            message: `GHS ${paymentAmount.toLocaleString()} received via ${paymentMethod} for invoice ${selectedInvoice.invoiceNo}.`,
            variant: 'success'
        });

        setSelectedInvoice(null);
        setPaymentAmount(0);
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-emerald-950 text-white p-5 rounded-3xl border border-emerald-900 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 font-black text-[10px] uppercase tracking-wider">
                            Accounts & Billing Workspace
                        </span>
                        <span className="text-emerald-400">•</span>
                        <span className="text-xs font-semibold text-emerald-200">Accountant Desk</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-white mt-1 flex items-center gap-2">
                        <DollarSign className="w-6 h-6 text-emerald-400" />
                        Accountant Tuition Invoicing & Payment Remittance Desk
                    </h1>
                    <p className="text-xs text-emerald-300 mt-0.5">
                        Issue student fee bills, post Mobile Money & bank deposit remittances, and issue official school receipts.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Invoice Table */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Receipt className="w-4 h-4 text-emerald-600" />
                            Student Fee Ledgers & Invoices
                        </h2>
                        <div className="relative w-64">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            <input
                                type="text"
                                placeholder="Search student or invoice..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Invoice No</th>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3 text-right">Billed</th>
                                    <th className="p-3 text-right">Paid</th>
                                    <th className="p-3 text-right">Balance</th>
                                    <th className="p-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredInvoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                        <td className="p-3 font-mono font-bold text-slate-600 dark:text-slate-400">{inv.invoiceNo}</td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{inv.studentName}</td>
                                        <td className="p-3 text-right font-mono font-bold">GHS {inv.billedAmountGHS.toLocaleString()}</td>
                                        <td className="p-3 text-right font-mono font-bold text-emerald-600">GHS {inv.paidAmountGHS.toLocaleString()}</td>
                                        <td className="p-3 text-right font-mono font-bold text-red-600">
                                            GHS {(inv.billedAmountGHS - inv.paidAmountGHS).toLocaleString()}
                                        </td>
                                        <td className="p-3 text-center">
                                            <button
                                                onClick={() => {
                                                    setSelectedInvoice(inv);
                                                    setPaymentAmount(inv.billedAmountGHS - inv.paidAmountGHS);
                                                }}
                                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow transition cursor-pointer"
                                            >
                                                Remit Payment
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Record Payment Form */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        Remittance Entry Form
                    </h2>

                    {selectedInvoice ? (
                        <form onSubmit={handleRecord} className="space-y-3">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl space-y-1">
                                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">Selected Student</span>
                                <h3 className="font-bold text-slate-900 dark:text-white text-xs">{selectedInvoice.studentName}</h3>
                                <p className="text-[10px] text-slate-500 font-mono">Invoice: {selectedInvoice.invoiceNo}</p>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Remittance Amount (GHS) *
                                </label>
                                <input
                                    type="number"
                                    required
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-xs dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Payment Method Channel
                                </label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold dark:text-white"
                                >
                                    <option value="MTN MoMo">MTN Mobile Money Merchant</option>
                                    <option value="Telecel Cash">Telecel Cash</option>
                                    <option value="Bank Deposit">Bank Deposit (GCB / Ecobank)</option>
                                    <option value="Cash">Direct Cash Desk</option>
                                    <option value="VISA / Card">VISA / Mastercard Gateway</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                            >
                                <CheckCircle2 className="w-4 h-4" /> Issue Official Receipt
                            </button>
                        </form>
                    ) : (
                        <div className="p-8 text-center text-slate-400 space-y-2 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            <Receipt className="w-8 h-8 mx-auto text-slate-300" />
                            <p className="text-xs">Select an invoice from the left table to record fee payments.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
