import React, { useState } from 'react';
import {
    ShieldCheck,
    DollarSign,
    FileText,
    Printer,
    Search,
    Building2,
    Eye,
    Lock
} from 'lucide-react';
import { FeeInvoice, Branch } from '../../types';

import { exportInvoicesCSV } from '../../utils/exportUtils';
import { printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

interface AuditorFinanceProps {
    invoices?: FeeInvoice[];
    branches?: Branch[];
}

export const AuditorFinanceReview: React.FC<AuditorFinanceProps> = ({
    invoices = [],
    branches = []
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAID' | 'PARTIAL' | 'OVERDUE'>('ALL');

    const filteredInvoices = invoices.filter((inv) => {
        const matchesSearch = inv.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalBilled = invoices.reduce((acc, curr) => acc + curr.billedAmountGHS, 0);
    const totalPaid = invoices.reduce((acc, curr) => acc + curr.paidAmountGHS, 0);
    const totalOutstanding = totalBilled - totalPaid;

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Read-Only Audit Governance
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-300">Financial Audit & Inspection</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-white mt-1 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-amber-400" />
                        Institutional Revenue & Fee Collections Ledger Inspection
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Audit financial records, verified receipts, outstanding balances, and branch revenue streams without write privileges.
                    </p>
                </div>

                <ExportPrintButton
                    label="Export Audit Summary"
                    variant="amber"
                    onExportCSV={() => exportInvoicesCSV(invoices)}
                    onPrintPDF={() => {
                        const headers = ['Invoice No', 'Student Name', 'Total Billed (GHS)', 'Amount Paid (GHS)', 'Outstanding (GHS)', 'Status'];
                        const rows = invoices.map(i => [
                            i.invoiceNo || '',
                            i.studentName || '',
                            `GHS ${i.billedAmountGHS.toLocaleString()}`,
                            `GHS ${i.paidAmountGHS.toLocaleString()}`,
                            `GHS ${(i.billedAmountGHS - i.paidAmountGHS).toLocaleString()}`,
                            i.status || ''
                        ]);
                        printTableReport('Institutional Revenue & Fee Collections Ledger Audit', 'Read-Only Financial Governance Review', headers, rows);
                    }}
                />
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total Revenue Billed</span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1 font-mono">
                        GHS {totalBilled.toLocaleString()}
                    </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-emerald-600">Total Cash / Bank Collections</span>
                    <h3 className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                        GHS {totalPaid.toLocaleString()}
                    </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-red-600">Total Uncollected Fee Balance</span>
                    <h3 className="text-xl font-black text-red-600 dark:text-red-400 mt-1 font-mono">
                        GHS {totalOutstanding.toLocaleString()}
                    </h3>
                </div>
            </div>

            {/* Filter */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-3">
                <div className="relative w-full max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        placeholder="Search invoice by student name or invoice number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                    />
                </div>

                <div className="flex items-center gap-2 font-bold text-xs">
                    <span className="text-slate-500">Filter Status:</span>
                    {(['ALL', 'PAID', 'PARTIAL', 'OVERDUE'] as const).map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-3 py-1 rounded-lg text-[11px] transition ${statusFilter === s ? 'bg-slate-900 text-white font-black' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Invoice No</th>
                                <th className="p-3">Student Name</th>
                                <th className="p-3 text-right">Total Billed</th>
                                <th className="p-3 text-right">Amount Paid</th>
                                <th className="p-3 text-right">Outstanding</th>
                                <th className="p-3 text-center">Audit Status</th>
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
                                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : inv.status === 'PARTIAL' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                                            {inv.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
