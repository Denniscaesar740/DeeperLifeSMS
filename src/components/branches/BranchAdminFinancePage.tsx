import React, { useState } from 'react';
import {
    Building2,
    DollarSign,
    Receipt,
    CheckCircle2,
    AlertCircle,
    Search,
    Filter,
    Printer,
    Download,
    TrendingUp,
    ShieldAlert,
    CreditCard,
    ArrowUpRight
} from 'lucide-react';
import { FeeInvoice, Branch } from '../../types';
import { printTableReport } from '../../utils/printUtils';

interface BranchAdminFinanceProps {
    invoices: FeeInvoice[];
    branches: Branch[];
    // NOTE: onRecordPayment intentionally omitted.
    // Branch Admins have view-only access to campus finances.
    // Fee collection is exclusively performed by Cashier role.
}

export const BranchAdminFinancePage: React.FC<BranchAdminFinanceProps> = ({
    invoices,
    branches,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [levelFilter, setLevelFilter] = useState('ALL');

    const filteredInvoices = invoices.filter((inv) => {
        const matchesSearch =
            inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.studentName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
        const matchesLevel = levelFilter === 'ALL' || inv.level === levelFilter;
        return matchesSearch && matchesStatus && matchesLevel;
    });

    const totalBilled = invoices.reduce((acc, curr) => acc + curr.billedAmountGHS, 0);
    const totalCollected = invoices.reduce((acc, curr) => acc + curr.paidAmountGHS, 0);
    const totalOutstanding = invoices.reduce((acc, curr) => acc + curr.balanceGHS, 0);
    const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;
    const activeBranchName = branches[0]?.name || 'Campus Branch';

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header Banner */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 font-bold text-[10px] uppercase tracking-wider">
                            Campus Finance Oversight
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">{activeBranchName}</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-sky-600" />
                        Campus Revenue & Fee Ledger
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Track termly fee billing, collection progress, and student balance statuses for your campus.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => printTableReport(
                            'Campus Fee Ledger Summary',
                            `Financial Summary for ${activeBranchName} — Term 3`,
                            ['Invoice No', 'Student Name', 'Level', 'Billed (GHS)', 'Paid (GHS)', 'Balance (GHS)', 'Status'],
                            filteredInvoices.map(inv => [
                                inv.invoiceNo,
                                inv.studentName,
                                inv.level,
                                inv.billedAmountGHS.toLocaleString(),
                                inv.paidAmountGHS.toLocaleString(),
                                inv.balanceGHS.toLocaleString(),
                                inv.status
                            ])
                        )}
                        className="px-4 py-2.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs shadow transition flex items-center gap-2 cursor-pointer"
                    >
                        <Printer className="w-4 h-4" /> Print Financial Summary
                    </button>
                </div>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-center text-slate-500">
                        <span className="text-xs font-semibold">Total Campus Billing</span>
                        <Receipt className="w-4 h-4 text-sky-600" />
                    </div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-mono">
                        GHS {totalBilled.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Term 3 Total Revenue Target</div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-center text-emerald-600">
                        <span className="text-xs font-semibold">Collected Revenue</span>
                        <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                        GHS {totalCollected.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> {collectionRate}% Collection Rate
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-center text-amber-600">
                        <span className="text-xs font-semibold">Outstanding Balances</span>
                        <AlertCircle className="w-4 h-4" />
                    </div>
                    <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2 font-mono">
                        GHS {totalOutstanding.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-amber-700 dark:text-amber-400 font-bold mt-1">
                        Pending Fee Collection
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-center text-sky-600">
                        <span className="text-xs font-semibold">Total Invoices</span>
                        <CreditCard className="w-4 h-4" />
                    </div>
                    <div className="text-2xl font-black text-sky-900 dark:text-white mt-2 font-mono">
                        {invoices.length}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Active Student Accounts</div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        placeholder="Search student or invoice..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                    />
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white"
                    >
                        <option value="ALL">All Payment Statuses</option>
                        <option value="PAID">Paid in Full</option>
                        <option value="PARTIAL">Partial Payment</option>
                        <option value="OVERDUE">Overdue Balance</option>
                    </select>

                    <select
                        value={levelFilter}
                        onChange={(e) => setLevelFilter(e.target.value)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white"
                    >
                        <option value="ALL">All Class Levels</option>
                        <option value="Primary 1">Primary 1</option>
                        <option value="Primary 3">Primary 3</option>
                        <option value="Primary 4">Primary 4</option>
                        <option value="Primary 5">Primary 5</option>
                        <option value="JHS 1">JHS 1</option>
                        <option value="JHS 2">JHS 2</option>
                        <option value="JHS 3">JHS 3</option>
                    </select>
                </div>
            </div>

            {/* Invoices Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-sky-600" />
                        Campus Fee Ledger ({filteredInvoices.length} Invoices)
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-3">Invoice No</th>
                                <th className="p-3">Student Name</th>
                                <th className="p-3">Class Level</th>
                                <th className="p-3 text-right">Billed (GHS)</th>
                                <th className="p-3 text-right">Paid (GHS)</th>
                                <th className="p-3 text-right">Balance (GHS)</th>
                                <th className="p-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                                        No financial invoice records found for selected parameters.
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400">
                                            {inv.invoiceNo}
                                        </td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                                            {inv.studentName}
                                        </td>
                                        <td className="p-3 text-slate-600 dark:text-slate-400 font-medium">
                                            {inv.level}
                                        </td>
                                        <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                            GHS {inv.billedAmountGHS.toLocaleString()}
                                        </td>
                                        <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                            GHS {inv.paidAmountGHS.toLocaleString()}
                                        </td>
                                        <td className="p-3 text-right font-mono font-bold text-amber-600 dark:text-amber-400">
                                            GHS {inv.balanceGHS.toLocaleString()}
                                        </td>
                                        <td className="p-3 text-center">
                                            <span className={`px-2.5 py-1 font-mono font-extrabold text-[10px] rounded-full uppercase ${inv.status === 'PAID'
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                : inv.status === 'PARTIAL'
                                                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                }`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
