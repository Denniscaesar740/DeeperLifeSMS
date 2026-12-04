import React, { useState, useEffect } from 'react';
import {
    ShoppingCart,
    CheckCircle2,
    FileSpreadsheet,
    Plus,
    X,
    Layers,
    FileText,
    PackageCheck,
    Upload,
    Check,
    XCircle,
    AlertCircle
} from 'lucide-react';
import {
    ChartOfAccount,
    JournalEntry,
    BankReconciliation,
    SupplierQuote,
    PurchaseOrder,
    GoodsReceivedNote
} from '../../types';
import { api } from '../../lib/api';

export function ProcurementAndAccountingModule() {
    const [activeSubTab, setActiveSubTab] = useState<'coa' | 'journal' | 'reconciliation' | 'quotes' | 'orders' | 'grn'>('coa');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Data States
    const [chartOfAccounts, setChartOfAccounts] = useState<ChartOfAccount[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [reconciliations, setReconciliations] = useState<BankReconciliation[]>([]);
    const [supplierQuotes, setSupplierQuotes] = useState<SupplierQuote[]>([]);
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [grnList, setGrnList] = useState<GoodsReceivedNote[]>([]);

    // Modals
    const [showNewJournalModal, setShowNewJournalModal] = useState(false);
    const [showNewPoModal, setShowNewPoModal] = useState(false);
    const [showNewQuoteModal, setShowNewQuoteModal] = useState(false);
    const [showNewGrnModal, setShowNewGrnModal] = useState(false);
    const [showReconcileModal, setShowReconcileModal] = useState(false);

    // Form States
    const [newJournal, setNewJournal] = useState({ description: '', debitAccountCode: '5040', creditAccountCode: '1010', amountGHS: 1000 });
    const [newPo, setNewPo] = useState({ supplierName: '', itemDesc: '', qty: 10, unitPriceGHS: 150, targetDeliveryDate: '' });
    const [newQuote, setNewQuote] = useState({ supplierName: '', itemDescription: '', quantity: 20, unitPriceGHS: 120, deliveryDays: 5, validUntil: '', rfqNumber: 'RFQ-LAB-01' });
    const [newGrn, setNewGrn] = useState({ poNumber: '', supplierName: '', itemDesc: '', expectedQty: 10, receivedQty: 10, condition: 'SATISFACTORY' as const, qualityStatus: 'PASSED' as const, remarks: '' });
    const [reconcileForm, setReconcileForm] = useState({ bankName: 'GCB Bank Ghana', accountNumber: '1011928374', statementBalanceGHS: 125000, csvData: 'TXN-001, ECG Electricity Payment, 3500\nTXN-002, School Bus Fuel Refill, 1200' });

    // Fetch initial data
    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [accRes, jrnRes, poRes, quoteRes, grnRes, recRes] = await Promise.all([
                api.procurement.getAccounts().catch(() => ({ accounts: [] })),
                api.procurement.getJournalEntries().catch(() => ({ journalEntries: [] })),
                api.procurement.getPurchaseOrders().catch(() => ({ purchaseOrders: [] })),
                api.procurement.getSupplierQuotes().catch(() => ({ supplierQuotes: [] })),
                api.procurement.getGRNs().catch(() => ({ grnList: [] })),
                api.procurement.getReconciliations().catch(() => ({ reconciliations: [] })),
            ]);

            setChartOfAccounts(accRes.accounts || []);
            setJournalEntries(jrnRes.journalEntries || []);
            setPurchaseOrders(poRes.purchaseOrders || []);
            setSupplierQuotes(quoteRes.supplierQuotes || []);
            setGrnList(grnRes.grnList || []);
            setReconciliations(recRes.reconciliations || []);
        } catch (err: any) {
            setErrorMsg(err.message || 'Failed to sync backend procurement records.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const flashSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 4000);
    };

    // 1. Journal Voucher Post
    const handleCreateJournal = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.procurement.postJournalEntry(newJournal);
            flashSuccess(res.message || 'Journal voucher posted.');
            setShowNewJournalModal(false);
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Failed to post journal entry');
        }
    };

    // 2. Create Purchase Order
    const handleCreatePo = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                supplierName: newPo.supplierName,
                targetDeliveryDate: newPo.targetDeliveryDate,
                items: [{ description: newPo.itemDesc, qty: Number(newPo.qty), unitPriceGHS: Number(newPo.unitPriceGHS) }],
            };
            const res = await api.procurement.createPurchaseOrder(payload);
            flashSuccess(res.message || 'PO created.');
            setShowNewPoModal(false);
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Failed to create PO');
        }
    };

    // 3. Approve PO Tier
    const handleApprovePoStep = async (poId: string, action: 'APPROVE' | 'REJECT') => {
        const comment = prompt(`Enter ${action.toLowerCase()} remarks for this approval tier:`, action === 'APPROVE' ? 'Verified & approved.' : 'Rejected budget request.');
        if (comment === null) return;

        try {
            const res = await api.procurement.approvePurchaseOrderStep(poId, action, comment);
            flashSuccess(res.message || 'Approval action processed.');
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Failed to process PO approval step');
        }
    };

    // 4. Create Supplier Quote
    const handleCreateQuote = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.procurement.createSupplierQuote(newQuote);
            flashSuccess(res.message || 'Supplier quote recorded.');
            setShowNewQuoteModal(false);
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Failed to save quote');
        }
    };

    // 5. Select Winning Quote
    const handleSelectQuote = async (quoteId: string) => {
        if (!confirm('Select this supplier quote? It will auto-reject competing quotes and generate a draft PO.')) return;
        try {
            const res = await api.procurement.selectSupplierQuote(quoteId);
            flashSuccess(res.message || 'Quote selected!');
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Failed to select quote');
        }
    };

    // 6. Issue Goods Received Note (GRN)
    const handleCreateGrn = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                poNumber: newGrn.poNumber,
                supplierName: newGrn.supplierName,
                qualityStatus: newGrn.qualityStatus,
                remarks: newGrn.remarks,
                itemsReceived: [{ description: newGrn.itemDesc, expectedQty: Number(newGrn.expectedQty), receivedQty: Number(newGrn.receivedQty), condition: newGrn.condition }],
            };
            const res = await api.procurement.createGRN(payload);
            flashSuccess(res.message || 'GRN Quality verification saved.');
            setShowNewGrnModal(false);
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Failed to issue GRN');
        }
    };

    // 7. Process Bank Statement CSV Reconciliation
    const handleReconcileBank = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const lines = reconcileForm.csvData.split('\n').filter(l => l.trim().length > 0);
            const bankTransactions = lines.map(line => {
                const parts = line.split(',');
                return { refNo: parts[0]?.trim() || 'REF-CSV', description: parts[1]?.trim() || 'Bank Entry', amountGHS: Number(parts[2]?.trim() || 0) };
            });

            const res = await api.procurement.reconcileBankStatementCsv({
                bankName: reconcileForm.bankName,
                accountNumber: reconcileForm.accountNumber,
                statementBalanceGHS: Number(reconcileForm.statementBalanceGHS),
                bankTransactions,
            });
            flashSuccess(res.message || 'Bank statement reconciled.');
            setShowReconcileModal(false);
            fetchAllData();
        } catch (err: any) {
            alert(err.message || 'Bank reconciliation failed');
        }
    };

    // Summary Stats
    const totalAssets = chartOfAccounts.filter((a) => a.accountType === 'ASSET').reduce((acc, a) => acc + (a.balanceGHS || 0), 0);
    const totalLiabilities = chartOfAccounts.filter((a) => a.accountType === 'LIABILITY').reduce((acc, a) => acc + (a.balanceGHS || 0), 0);
    const totalRevenue = chartOfAccounts.filter((a) => a.accountType === 'REVENUE').reduce((acc, a) => acc + (a.balanceGHS || 0), 0);
    const totalExpenses = chartOfAccounts.filter((a) => a.accountType === 'EXPENSE').reduce((acc, a) => acc + (a.balanceGHS || 0), 0);

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 lg:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                    <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        Procurement & Accounting Controls Hub
                    </h1>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Multi-Tier PO Approvals, Supplier Matrix, Quality GRN Inspection & Automated Bank Reconciliation.
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={() => setShowNewJournalModal(true)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                        <Plus className="h-3.5 w-3.5" /> Post Journal
                    </button>
                    <button onClick={() => setShowNewPoModal(true)} className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                        <Plus className="h-3.5 w-3.5" /> New PO
                    </button>
                    <button onClick={() => setShowNewQuoteModal(true)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                        <Plus className="h-3.5 w-3.5" /> Vendor Quote
                    </button>
                    <button onClick={() => setShowReconcileModal(true)} className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                        <Upload className="h-3.5 w-3.5" /> Reconcile CSV
                    </button>
                </div>
            </div>

            {/* Notifications */}
            {successMsg && <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-sm font-semibold flex items-center gap-2 animate-in fade-in"><CheckCircle2 className="h-5 w-5 shrink-0" />{successMsg}</div>}
            {errorMsg && <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-xl text-sm font-semibold flex items-center gap-2"><AlertCircle className="h-5 w-5 shrink-0" />{errorMsg}</div>}

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                    { id: 'coa', label: 'Chart of Accounts', icon: Layers, count: chartOfAccounts.length, desc: 'GL & Ledger Accounts' },
                    { id: 'journal', label: 'Journals', icon: FileSpreadsheet, count: journalEntries.length, desc: 'Double-Entry Postings' },
                    { id: 'orders', label: 'Purchase Orders', icon: ShoppingCart, count: purchaseOrders.length, desc: 'Vendor Orders' },
                    { id: 'quotes', label: 'Supplier Quotes', icon: FileText, count: supplierQuotes.length, desc: 'Bids & Estimates' },
                    { id: 'grn', label: 'Goods Received', icon: PackageCheck, count: grnList.length, desc: 'Delivery Notes' },
                    { id: 'reconciliation', label: 'Bank Reconcile', icon: CheckCircle2, count: reconciliations.length, desc: 'Statement Matching' },
                ].map((item) => {
                    const isActive = activeSubTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveSubTab(item.id as any)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-indigo-900 to-slate-900 border-indigo-500 shadow-md text-white ring-2 ring-indigo-500/20'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-100 dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                    {item.count}
                                </span>
                            </div>
                            <h4 className={`font-bold text-xs truncate ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h4>
                            <p className={`text-[9px] truncate mt-0.5 ${isActive ? 'text-indigo-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: CHART OF ACCOUNTS */}
            {activeSubTab === 'coa' && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm"><p className="text-[10px] font-bold uppercase text-slate-500">Liquid Assets</p><h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">GHS {totalAssets.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3></div>
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm"><p className="text-[10px] font-bold uppercase text-slate-500">Liabilities</p><h3 className="text-lg font-black text-red-600 dark:text-red-400 mt-0.5">GHS {totalLiabilities.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3></div>
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm"><p className="text-[10px] font-bold uppercase text-slate-500">Revenue</p><h3 className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">GHS {totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3></div>
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm"><p className="text-[10px] font-bold uppercase text-slate-500">Expenses</p><h3 className="text-lg font-black text-amber-600 dark:text-amber-400 mt-0.5">GHS {totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3></div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                        <table className="w-full text-left text-xs font-sans text-slate-600 dark:text-slate-300">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-500"><tr><th className="p-3">Code</th><th className="p-3">Account Name</th><th className="p-3">Type</th><th className="p-3">Category</th><th className="p-3 text-right">Balance (GHS)</th></tr></thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {chartOfAccounts.map(a => (
                                    <tr key={a.id || a.accountCode} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"><td className="p-2.5 font-mono font-bold">{a.accountCode}</td><td className="p-2.5 font-semibold">{a.accountName}</td><td className="p-2.5"><span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${a.accountType === 'ASSET' ? 'bg-blue-100 text-blue-700' : a.accountType === 'REVENUE' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.accountType}</span></td><td className="p-2.5">{a.category}</td><td className="p-2.5 text-right font-mono font-bold">GHS {(a.balanceGHS || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 2: JOURNALS */}
            {activeSubTab === 'journal' && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><FileSpreadsheet className="h-4 w-4 text-indigo-600" /> General Ledger Journal Vouchers</h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-700">
                        <table className="w-full text-left text-xs font-sans text-slate-600 dark:text-slate-300">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-500"><tr><th className="p-3">Voucher No</th><th className="p-3">Date</th><th className="p-3">Description</th><th className="p-3">Debit</th><th className="p-3">Credit</th><th className="p-3 text-right">Amount (GHS)</th><th className="p-3">Status</th></tr></thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {journalEntries.map(j => (
                                    <tr key={j.id || j.entryNo} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"><td className="p-2.5 font-mono font-bold text-indigo-600">{j.entryNo}</td><td className="p-2.5 text-[11px]">{j.date?.split('T')[0]}</td><td className="p-2.5 font-medium">{j.description}</td><td className="p-2.5 text-[11px]"><span className="font-bold">{j.debitAccountCode}</span> - {j.debitAccountName}</td><td className="p-2.5 text-[11px]"><span className="font-bold">{j.creditAccountCode}</span> - {j.creditAccountName}</td><td className="p-2.5 text-right font-mono font-bold text-emerald-600">GHS {(j.amountGHS || 0).toLocaleString()}</td><td className="p-2.5"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full">{j.status}</span></td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 3: PURCHASE ORDERS (MULTI-TIER APPROVALS) */}
            {activeSubTab === 'orders' && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><ShoppingCart className="h-4 w-4 text-indigo-600" /> Multi-Tier Purchase Orders (Sequential Approvals)</h3>
                        <button onClick={() => setShowNewPoModal(true)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 flex items-center gap-1 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Issue New PO</button>
                    </div>

                    <div className="space-y-3">
                        {purchaseOrders.map(po => (
                            <div key={po.id || po.poNumber} className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 space-y-3 shadow-sm">
                                <div className="flex justify-between items-start flex-wrap gap-2">
                                    <div>
                                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{po.poNumber} • {po.supplierName}</h4>
                                        <p className="text-[11px] text-slate-500 mt-0.5">Issued: {po.dateIssued} • Target Delivery: {po.targetDeliveryDate} • Total: <strong className="text-indigo-600 font-mono">GHS {po.grandTotalGHS?.toLocaleString()}</strong></p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${po.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : po.status === 'REJECTED' ? 'bg-red-100 text-red-800' : po.status === 'DELIVERED' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}`}>{po.status}</span>
                                        {po.status === 'PENDING_APPROVAL' && (
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => handleApprovePoStep(po.id, 'APPROVE')} className="px-2 py-1 bg-emerald-600 text-white text-[11px] font-bold rounded hover:bg-emerald-700 flex items-center gap-1 cursor-pointer"><Check className="h-3 w-3" /> Approve Tier</button>
                                                <button onClick={() => handleApprovePoStep(po.id, 'REJECT')} className="px-2 py-1 bg-red-600 text-white text-[11px] font-bold rounded hover:bg-red-700 flex items-center gap-1 cursor-pointer"><XCircle className="h-3 w-3" /> Reject</button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Approval Chain Steps */}
                                <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700 text-xs space-y-2">
                                    <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">Approval Chain Progress (Current Stage: {po.currentApprovalTier || 'COMPLETED'}):</span>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                        {(po.approvalChain || []).map((step, idx) => (
                                            <div key={idx} className={`p-2 rounded border flex items-center gap-2 ${step.approved ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-white dark:bg-slate-900 border-slate-200 text-slate-500'}`}>
                                                <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${step.approved ? 'text-emerald-600' : 'text-slate-300'}`} />
                                                <div className="text-[11px]">
                                                    <div className="font-bold">{step.role}</div>
                                                    <div className="text-[10px] text-slate-500">{step.approved ? `By: ${step.approvedBy || 'Signatory'} on ${step.date}` : 'Pending sign-off'}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 4: SUPPLIER QUOTES */}
            {activeSubTab === 'quotes' && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><FileText className="h-4 w-4 text-indigo-600" /> Supplier Quotation Comparison Matrix</h3>
                        <button onClick={() => setShowNewQuoteModal(true)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center gap-1 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Add Vendor Quote</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {supplierQuotes.map(sq => (
                            <div key={sq.id || sq.supplierName} className={`p-3.5 rounded-xl border space-y-2.5 ${sq.status === 'SELECTED' ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 dark:border-slate-700'}`}>
                                <div className="flex justify-between items-start">
                                    <div><h4 className="font-bold text-slate-900 dark:text-white text-xs">{sq.supplierName}</h4><p className="text-[11px] text-slate-500">{sq.itemDescription} ({sq.rfqNumber})</p></div>
                                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${sq.status === 'SELECTED' ? 'bg-emerald-100 text-emerald-800' : sq.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>{sq.status}</span>
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-[11px] bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div><span className="text-slate-400">Qty:</span><p className="font-bold">{sq.quantity}</p></div>
                                    <div><span className="text-slate-400">Unit Price:</span><p className="font-bold">GHS {sq.unitPriceGHS}</p></div>
                                    <div><span className="text-slate-400">Total Quote:</span><p className="font-bold text-emerald-600 font-mono">GHS {(sq.totalPriceGHS || 0).toLocaleString()}</p></div>
                                </div>

                                {sq.status === 'PENDING' && (
                                    <button onClick={() => handleSelectQuote(sq.id)} className="w-full py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition cursor-pointer">Select Quote & Auto-Issue PO</button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 5: GOODS RECEIVED NOTES (GRN) */}
            {activeSubTab === 'grn' && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><PackageCheck className="h-4 w-4 text-indigo-600" /> Goods Received Notes (GRN) Verification</h3>
                        <button onClick={() => setShowNewGrnModal(true)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 flex items-center gap-1 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Issue GRN</button>
                    </div>

                    <div className="space-y-3">
                        {grnList.map(grn => (
                            <div key={grn.id || grn.grnNo} className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 space-y-2 shadow-sm">
                                <div className="flex justify-between items-center">
                                    <div><h4 className="font-bold text-slate-900 dark:text-white text-xs">{grn.grnNo}</h4><p className="text-[11px] text-slate-500">Ref PO: <strong>{grn.poNumber}</strong> • Supplier: {grn.supplierName} • Date: {grn.dateReceived}</p></div>
                                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${grn.qualityStatus === 'PASSED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>QUALITY: {grn.qualityStatus}</span>
                                </div>
                                <p className="text-[11px] text-slate-700 dark:text-slate-300"><strong>Inspection Remarks:</strong> {grn.remarks}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 6: BANK RECONCILIATION */}
            {activeSubTab === 'reconciliation' && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-600" /> Bank Cashbook Statement Reconciliation</h3>
                        <button onClick={() => setShowReconcileModal(true)} className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-bold hover:bg-purple-700 flex items-center gap-1 cursor-pointer"><Upload className="h-3.5 w-3.5" /> Import Statement CSV</button>
                    </div>

                    <div className="space-y-3">
                        {reconciliations.map(rec => (
                            <div key={rec.id || rec.reconciliationNo} className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 space-y-3 shadow-sm">
                                <div className="flex justify-between items-center">
                                    <div><h4 className="font-bold text-slate-900 dark:text-white text-xs">{rec.bankName}</h4><p className="text-[11px] text-slate-500">Account: {rec.accountNumber} • Date: {rec.statementDate}</p></div>
                                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${rec.status === 'RECONCILED' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>STATUS: {rec.status}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                    <div><span className="text-[10px] text-slate-400 font-semibold block">System Ledger Balance:</span><p className="font-mono font-bold text-slate-900 dark:text-white">GHS {(rec.systemBalanceGHS || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p></div>
                                    <div><span className="text-[10px] text-slate-400 font-semibold block">Bank Electronic Statement:</span><p className="font-mono font-bold text-slate-900 dark:text-white">GHS {(rec.statementBalanceGHS || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p></div>
                                    <div><span className="text-[10px] text-slate-400 font-semibold block">Unreconciled Variance:</span><p className="font-mono font-bold text-emerald-600">GHS {(rec.unreconciledDifferenceGHS || 0).toFixed(2)}</p></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* MODAL: POST JOURNAL */}
            {showNewJournalModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
                        <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-base text-slate-900 dark:text-white">Post General Ledger Journal</h3><button onClick={() => setShowNewJournalModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateJournal} className="space-y-3 text-xs">
                            <div><label className="font-bold">Description</label><input type="text" required value={newJournal.description} onChange={e => setNewJournal({ ...newJournal, description: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" placeholder="e.g. Utility Expense" /></div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="font-bold">Debit Code</label><input type="text" required value={newJournal.debitAccountCode} onChange={e => setNewJournal({ ...newJournal, debitAccountCode: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                                <div><label className="font-bold">Credit Code</label><input type="text" required value={newJournal.creditAccountCode} onChange={e => setNewJournal({ ...newJournal, creditAccountCode: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            </div>
                            <div><label className="font-bold">Amount (GHS)</label><input type="number" required value={newJournal.amountGHS} onChange={e => setNewJournal({ ...newJournal, amountGHS: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowNewJournalModal(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg">Cancel</button><button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold">Post Entry</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: CREATE PO */}
            {showNewPoModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
                        <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-base text-slate-900 dark:text-white">Create Purchase Order (Initiates Approval Chain)</h3><button onClick={() => setShowNewPoModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreatePo} className="space-y-3 text-xs">
                            <div><label className="font-bold">Vendor / Supplier Name</label><input type="text" required value={newPo.supplierName} onChange={e => setNewPo({ ...newPo, supplierName: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" placeholder="e.g. Kingdom Books Ghana" /></div>
                            <div><label className="font-bold">Item Description</label><input type="text" required value={newPo.itemDesc} onChange={e => setNewPo({ ...newPo, itemDesc: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" placeholder="e.g. A4 Printing Paper Rims" /></div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="font-bold">Quantity</label><input type="number" required value={newPo.qty} onChange={e => setNewPo({ ...newPo, qty: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                                <div><label className="font-bold">Unit Price (GHS)</label><input type="number" required value={newPo.unitPriceGHS} onChange={e => setNewPo({ ...newPo, unitPriceGHS: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            </div>
                            <div><label className="font-bold">Target Delivery Date</label><input type="date" required value={newPo.targetDeliveryDate} onChange={e => setNewPo({ ...newPo, targetDeliveryDate: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowNewPoModal(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg">Cancel</button><button type="submit" className="px-4 py-1.5 bg-sky-600 text-white rounded-lg font-bold">Issue PO</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ADD SUPPLIER QUOTE */}
            {showNewQuoteModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
                        <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-base text-slate-900 dark:text-white">Record Vendor Quotation</h3><button onClick={() => setShowNewQuoteModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateQuote} className="space-y-3 text-xs">
                            <div><label className="font-bold">Supplier Name</label><input type="text" required value={newQuote.supplierName} onChange={e => setNewQuote({ ...newQuote, supplierName: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div><label className="font-bold">Item Description</label><input type="text" required value={newQuote.itemDescription} onChange={e => setNewQuote({ ...newQuote, itemDescription: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="font-bold">Quantity</label><input type="number" required value={newQuote.quantity} onChange={e => setNewQuote({ ...newQuote, quantity: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                                <div><label className="font-bold">Unit Price (GHS)</label><input type="number" required value={newQuote.unitPriceGHS} onChange={e => setNewQuote({ ...newQuote, unitPriceGHS: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowNewQuoteModal(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg">Cancel</button><button type="submit" className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg font-bold">Save Quote</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ISSUE GRN */}
            {showNewGrnModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
                        <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-base text-slate-900 dark:text-white">Issue Goods Received Note (GRN)</h3><button onClick={() => setShowNewGrnModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateGrn} className="space-y-3 text-xs">
                            <div><label className="font-bold">Ref PO Number</label><input type="text" required value={newGrn.poNumber} onChange={e => setNewGrn({ ...newGrn, poNumber: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" placeholder="e.g. PO-2026-9182" /></div>
                            <div><label className="font-bold">Supplier Name</label><input type="text" required value={newGrn.supplierName} onChange={e => setNewGrn({ ...newGrn, supplierName: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div><label className="font-bold">Quality Status</label><select value={newGrn.qualityStatus} onChange={e => setNewGrn({ ...newGrn, qualityStatus: e.target.value as any })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900"><option value="PASSED">PASSED</option><option value="PARTIAL_ACCEPTANCE">PARTIAL ACCEPTANCE</option><option value="FAILED">FAILED</option></select></div>
                            <div><label className="font-bold">Inspection Remarks</label><textarea value={newGrn.remarks} onChange={e => setNewGrn({ ...newGrn, remarks: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" placeholder="Condition verified." /></div>
                            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowNewGrnModal(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg">Cancel</button><button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold">Issue GRN</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: BANK RECONCILIATION CSV */}
            {showReconcileModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
                        <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-base text-slate-900 dark:text-white">Bank Statement Auto-Reconciliation</h3><button onClick={() => setShowReconcileModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleReconcileBank} className="space-y-3 text-xs">
                            <div><label className="font-bold">Bank Name</label><input type="text" required value={reconcileForm.bankName} onChange={e => setReconcileForm({ ...reconcileForm, bankName: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div><label className="font-bold">Statement Ending Balance (GHS)</label><input type="number" required value={reconcileForm.statementBalanceGHS} onChange={e => setReconcileForm({ ...reconcileForm, statementBalanceGHS: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" /></div>
                            <div><label className="font-bold">Bank Statement CSV Lines (Ref, Description, Amount)</label><textarea rows={4} value={reconcileForm.csvData} onChange={e => setReconcileForm({ ...reconcileForm, csvData: e.target.value })} className="w-full mt-1 p-2 border rounded-lg bg-slate-50 dark:bg-slate-900 font-mono text-[11px]" /></div>
                            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowReconcileModal(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg">Cancel</button><button type="submit" className="px-4 py-1.5 bg-purple-600 text-white rounded-lg font-bold">Auto-Match Statement</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
