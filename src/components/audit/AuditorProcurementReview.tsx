import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    FileSpreadsheet,
    ShoppingCart,
    PackageCheck,
    CheckCircle2,
    Search,
    Printer,
    Download,
    FileText,
    Layers
} from 'lucide-react';
import {
    ChartOfAccount,
    JournalEntry,
    BankReconciliation,
    PurchaseOrder,
    GoodsReceivedNote
} from '../../types';
import { api } from '../../lib/api';
import { exportProcurementCSV } from '../../utils/exportUtils';
import { printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

export const AuditorProcurementReview: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState<'coa' | 'journal' | 'orders' | 'grn' | 'reconciliation'>('coa');
    const [loading, setLoading] = useState(false);

    const [chartOfAccounts, setChartOfAccounts] = useState<ChartOfAccount[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [grnList, setGrnList] = useState<GoodsReceivedNote[]>([]);
    const [reconciliations, setReconciliations] = useState<BankReconciliation[]>([]);

    useEffect(() => {
        async function fetchAuditData() {
            setLoading(true);
            try {
                const [accRes, jrnRes, poRes, grnRes, recRes] = await Promise.all([
                    api.procurement.getAccounts().catch(() => ({ accounts: [] })),
                    api.procurement.getJournalEntries().catch(() => ({ journalEntries: [] })),
                    api.procurement.getPurchaseOrders().catch(() => ({ purchaseOrders: [] })),
                    api.procurement.getGRNs().catch(() => ({ grnList: [] })),
                    api.procurement.getReconciliations().catch(() => ({ reconciliations: [] })),
                ]);

                setChartOfAccounts(accRes.accounts || []);
                setJournalEntries(jrnRes.journalEntries || []);
                setPurchaseOrders(poRes.purchaseOrders || []);
                setGrnList(grnRes.grnList || []);
                setReconciliations(recRes.reconciliations || []);
            } catch (err) {
                console.error('Audit procurement fetch failed:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchAuditData();
    }, []);

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 font-bold text-[10px] uppercase tracking-wider">
                            Institutional Financial Audit
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Read-Only Governance</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-indigo-600" />
                        Procurement & Accounting Audit Trail
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Independent audit inspection of General Ledger journals, PO approval chains, GRN quality logs, and bank statement reconciliations.
                    </p>
                </div>

                <ExportPrintButton
                    label="Export Procurement Audit Log"
                    variant="emerald"
                    onExportCSV={() => exportProcurementCSV(purchaseOrders)}
                    onPrintPDF={() => {
                        const headers = ['PO Number', 'Supplier Name', 'Delivery Date', 'Grand Total (GHS)'];
                        const rows = purchaseOrders.map(p => [
                            p.poNumber || '',
                            p.supplierName || '',
                            p.targetDeliveryDate || '',
                            `GHS ${(p.grandTotalGHS || 0).toLocaleString()}`
                        ]);
                        printTableReport('Institutional Procurement & Order Audit Trail', 'Read-Only General Ledger PO & GRN Audit Review', headers, rows);
                    }}
                />
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 gap-3 overflow-x-auto pb-1 text-xs font-bold">
                <button
                    onClick={() => setActiveSubTab('coa')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 cursor-pointer ${activeSubTab === 'coa' ? 'border-indigo-600 text-indigo-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    Chart of Accounts ({chartOfAccounts.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('journal')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 cursor-pointer ${activeSubTab === 'journal' ? 'border-indigo-600 text-indigo-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    Journal Vouchers ({journalEntries.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('orders')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 cursor-pointer ${activeSubTab === 'orders' ? 'border-indigo-600 text-indigo-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    Purchase Orders & Approvals ({purchaseOrders.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('grn')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 cursor-pointer ${activeSubTab === 'grn' ? 'border-indigo-600 text-indigo-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    GRN Verification ({grnList.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('reconciliation')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 cursor-pointer ${activeSubTab === 'reconciliation' ? 'border-indigo-600 text-indigo-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    Bank Reconciliations ({reconciliations.length})
                </button>
            </div>

            {/* TAB 1: CHART OF ACCOUNTS AUDIT */}
            {activeSubTab === 'coa' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Code</th>
                                <th className="p-3">Account Name</th>
                                <th className="p-3">Account Type</th>
                                <th className="p-3">Category</th>
                                <th className="p-3 text-right">Audited Balance (GHS)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {chartOfAccounts.map((a) => (
                                <tr key={a.id || a.accountCode} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-indigo-700 dark:text-indigo-400">{a.accountCode}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{a.accountName}</td>
                                    <td className="p-3 font-semibold">{a.accountType}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{a.category}</td>
                                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                        GHS {(a.balanceGHS || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* TAB 2: JOURNALS AUDIT */}
            {activeSubTab === 'journal' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Voucher No</th>
                                <th className="p-3">Date</th>
                                <th className="p-3">Description</th>
                                <th className="p-3">Debit Code</th>
                                <th className="p-3">Credit Code</th>
                                <th className="p-3 text-right">Amount (GHS)</th>
                                <th className="p-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {journalEntries.map((j) => (
                                <tr key={j.id || j.entryNo} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-indigo-700 dark:text-indigo-400">{j.entryNo}</td>
                                    <td className="p-3 text-slate-500">{j.date?.split('T')[0]}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{j.description}</td>
                                    <td className="p-3 font-mono">{j.debitAccountCode}</td>
                                    <td className="p-3 font-mono">{j.creditAccountCode}</td>
                                    <td className="p-3 text-right font-mono font-bold text-emerald-600">GHS {(j.amountGHS || 0).toLocaleString()}</td>
                                    <td className="p-3 text-center">
                                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase">
                                            {j.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* TAB 3: PO APPROVAL CHAIN AUDIT */}
            {activeSubTab === 'orders' && (
                <div className="space-y-3">
                    {purchaseOrders.map((po) => (
                        <div key={po.id || po.poNumber} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-mono font-bold text-slate-900 dark:text-white text-sm">{po.poNumber} — {po.supplierName}</h3>
                                    <span className="text-xs text-slate-500">Issued: {po.dateIssued} • Target Delivery: {po.targetDeliveryDate}</span>
                                </div>
                                <span className="font-mono font-black text-sm text-indigo-600">GHS {po.grandTotalGHS?.toLocaleString()}</span>
                            </div>

                            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Approval Trail Audit:</span>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    {(po.approvalChain || []).map((step, idx) => (
                                        <div key={idx} className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                                            <span className="font-bold text-slate-900 dark:text-white block">{step.role}</span>
                                            <span className="text-[10px] text-slate-500">{step.approved ? `Approved by ${step.approvedBy} on ${step.date}` : 'Pending sign-off'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 4: GRN AUDIT */}
            {activeSubTab === 'grn' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">GRN No</th>
                                <th className="p-3">Ref PO Number</th>
                                <th className="p-3">Supplier Name</th>
                                <th className="p-3">Date Received</th>
                                <th className="p-3">Quality Audit</th>
                                <th className="p-3">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {grnList.map((grn) => (
                                <tr key={grn.id || grn.grnNo} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-indigo-700 dark:text-indigo-400">{grn.grnNo}</td>
                                    <td className="p-3 font-mono">{grn.poNumber}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{grn.supplierName}</td>
                                    <td className="p-3 text-slate-500">{grn.dateReceived}</td>
                                    <td className="p-3 font-bold text-emerald-600">{grn.qualityStatus}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{grn.remarks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* TAB 5: BANK RECONCILIATION AUDIT */}
            {activeSubTab === 'reconciliation' && (
                <div className="space-y-3">
                    {reconciliations.map((rec) => (
                        <div key={rec.id || rec.reconciliationNo} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white text-xs">{rec.bankName} ({rec.accountNumber})</h3>
                                <span className="font-bold text-emerald-600 text-xs">{rec.status}</span>
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                                <div><span className="text-slate-400 block">System Ledger:</span><strong>GHS {rec.systemBalanceGHS?.toLocaleString()}</strong></div>
                                <div><span className="text-slate-400 block">Bank Statement:</span><strong>GHS {rec.statementBalanceGHS?.toLocaleString()}</strong></div>
                                <div><span className="text-slate-400 block">Variance:</span><strong className="text-emerald-600">GHS {rec.unreconciledDifferenceGHS?.toFixed(2)}</strong></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
