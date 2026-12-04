import React, { useState, useEffect } from 'react';
import {
    Receipt,
    Smartphone,
    CreditCard,
    Plus,
    CheckCircle,
    Search,
    ShieldAlert,
    ArrowDownRight,
    ArrowUpRight,
    DollarSign,
    Percent,
    Award,
    AlertCircle,
    Send,
    Download,
    Printer,
    Check,
    X,
    Filter,
    RefreshCw,
    Building,
    FileText,
    TrendingUp,
    Briefcase,
    Trash2,
    Edit3,
    Zap,
    Sparkles,
    Layers,
    Users,
    CheckCircle2
} from 'lucide-react';
import {
    FeeInvoice,
    PaymentReceipt,
    Branch,
    FeeStructure,
    FeeStructureItem,
    FeeDiscountRule,
    ScholarshipAward,
    SchoolExpense,
    MomoTransaction,
    Student
} from '../../types';

import { useModal } from '../../context/ModalContext';
import { api } from '../../lib/api';
import { exportInvoicesCSV } from '../../utils/exportUtils';
import { printFeeReceipt, printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

const CLASS_LEVELS = [
    'Creche',
    'Nursery 1',
    'Nursery 2',
    'Kindergarten 1',
    'Kindergarten 2',
    'Primary 1',
    'Primary 2',
    'Primary 3',
    'Primary 4',
    'Primary 5',
    'Primary 6',
    'JHS 1',
    'JHS 2',
    'JHS 3'
];

interface FinanceProps {
    invoices: FeeInvoice[];
    branches: Branch[];
    students?: Student[];
    onRecordPayment: (invoiceId: string, amount: number, method: string) => void;
}

export const FinanceAndFeesModule: React.FC<FinanceProps> = ({
    invoices,
    branches,
    students = [],
    onRecordPayment,
}) => {
    const { showAlert } = useModal();
    const [activeTab, setActiveTab] = useState<
        'invoices' | 'structures' | 'momo' | 'discounts' | 'debtors' | 'expenses' | 'receipts'
    >('invoices');

    // State for Invoices & Payments
    const [liveInvoices, setLiveInvoices] = useState<FeeInvoice[]>(invoices);
    useEffect(() => {
        setLiveInvoices(invoices);
    }, [invoices]);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showPayModal, setShowPayModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);
    const [payAmount, setPayAmount] = useState<number>(0);
    const [payMethod, setPayMethod] = useState<string>('MTN MoMo');
    const [payerPhone, setPayerPhone] = useState<string>('+233 24 412 3456');

    // ─── Bulk Term Invoicing Utility State ───
    const [showBulkInvoiceModal, setShowBulkInvoiceModal] = useState(false);
    const [bulkTerm, setBulkTerm] = useState('Term 3');
    const [bulkAcademicYear, setBulkAcademicYear] = useState('2025/2026');
    const [bulkClassLevel, setBulkClassLevel] = useState('ALL');
    const [bulkFallbackAmount, setBulkFallbackAmount] = useState<number>(1800);
    const [bulkSkipExisting, setBulkSkipExisting] = useState<boolean>(true);
    const [bulkSendSMS, setBulkSendSMS] = useState<boolean>(true);
    const [bulkGenerating, setBulkGenerating] = useState<boolean>(false);
    const [bulkReport, setBulkReport] = useState<{
        term: string;
        academicYear: string;
        totalInvoices: number;
        totalAmountBilledGHS: number;
        levelBreakdown: Array<{ level: string; count: number; totalGHS: number }>;
    } | null>(null);

    // State for Receipt Modal View
    const [viewReceipt, setViewReceipt] = useState<PaymentReceipt | null>(null);

    // State for Fee Structure Form Modal
    const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
    const [showAddStructureModal, setShowAddStructureModal] = useState(false);
    const [editingStructureId, setEditingStructureId] = useState<string | null>(null);
    const [newStructureTitle, setNewStructureTitle] = useState('');
    const [newStructureLevel, setNewStructureLevel] = useState('Primary 1');
    const [structureItems, setStructureItems] = useState<Array<{ name: string; category: any; amountGHS: number; isRequired: boolean }>>([
        { name: 'Tuition Fee', category: 'Tuition', amountGHS: 1200, isRequired: true },
        { name: 'ICT & E-Learning Fee', category: 'Facility', amountGHS: 200, isRequired: true },
        { name: 'PTA & Facility Levy', category: 'Levy', amountGHS: 100, isRequired: true },
    ]);

    // Load fee structures from backend API
    useEffect(() => {
        api.finance.getFeeStructures()
            .then((res) => {
                if (res.feeStructures && res.feeStructures.length > 0) {
                    setFeeStructures(res.feeStructures);
                } else {
                    // Initial default blueprints for Creche, Primary, and JHS
                    setFeeStructures([
                        {
                            id: 'fs-creche-default',
                            code: 'FEE-2026-CRECHE',
                            title: 'Creche & Early Childhood Termly Blueprint',
                            level: 'Creche' as any,
                            branchId: 'br-accra',
                            academicYear: '2025/2026',
                            term: 'Term 3',
                            status: 'ACTIVE',
                            totalAmountGHS: 1600,
                            items: [
                                { id: 'i-1', name: 'One-Time Admission & Desk Fee', category: 'Tuition', amountGHS: 300, isRequired: true },
                                { id: 'i-2', name: 'Termly Early Childhood Care', category: 'Tuition', amountGHS: 900, isRequired: true },
                                { id: 'i-3', name: 'Daily Feeding & Care Levy', category: 'Facility', amountGHS: 300, isRequired: true },
                                { id: 'i-4', name: 'PTA & Institutional Facility Levy', category: 'Levy', amountGHS: 100, isRequired: true },
                            ]
                        },
                        {
                            id: 'fs-primary-default',
                            code: 'FEE-2026-PRIMARY',
                            title: 'Primary School Standard Termly Blueprint',
                            level: 'Primary 1' as any,
                            branchId: 'br-accra',
                            academicYear: '2025/2026',
                            term: 'Term 3',
                            status: 'ACTIVE',
                            totalAmountGHS: 1800,
                            items: [
                                { id: 'i-5', name: 'One-Time Admission Fee', category: 'Tuition', amountGHS: 350, isRequired: true },
                                { id: 'i-6', name: 'Termly Academic Tuition', category: 'Tuition', amountGHS: 1200, isRequired: true },
                                { id: 'i-7', name: 'ICT Computer Lab & Coding Fee', category: 'Facility', amountGHS: 150, isRequired: true },
                                { id: 'i-8', name: 'Science Practical Materials', category: 'Exam', amountGHS: 100, isRequired: true },
                                { id: 'i-9', name: 'PTA & Institutional Levy', category: 'Levy', amountGHS: 100, isRequired: true },
                            ]
                        },
                        {
                            id: 'fs-jhs-default',
                            code: 'FEE-2026-JHS',
                            title: 'Junior High School (JHS) Termly Blueprint',
                            level: 'JHS 1' as any,
                            branchId: 'br-accra',
                            academicYear: '2025/2026',
                            term: 'Term 3',
                            status: 'ACTIVE',
                            totalAmountGHS: 2400,
                            items: [
                                { id: 'i-10', name: 'One-Time Enrolment Fee', category: 'Tuition', amountGHS: 400, isRequired: true },
                                { id: 'i-11', name: 'JHS Academic Tuition Fee', category: 'Tuition', amountGHS: 1500, isRequired: true },
                                { id: 'i-12', name: 'BECE Science & ICT Lab Access', category: 'Facility', amountGHS: 250, isRequired: true },
                                { id: 'i-13', name: 'E-Learning & Library Access', category: 'Facility', amountGHS: 150, isRequired: true },
                                { id: 'i-14', name: 'PTA & Institutional Levy', category: 'Levy', amountGHS: 100, isRequired: true },
                            ]
                        }
                    ]);
                }
            })
            .catch((err) => console.error('Failed to load fee structures from DB:', err));
    }, []);

    const handleAddItemRow = () => {
        setStructureItems([...structureItems, { name: '', category: 'Tuition', amountGHS: 100, isRequired: true }]);
    };

    const handleRemoveItemRow = (index: number) => {
        if (structureItems.length <= 1) return;
        setStructureItems(structureItems.filter((_, i) => i !== index));
    };

    const handleItemChange = (index: number, field: string, value: any) => {
        const updated = [...structureItems];
        (updated[index] as any)[field] = value;
        setStructureItems(updated);
    };

    const calculatedModalTotal = structureItems.reduce((acc, curr) => acc + Number(curr.amountGHS || 0), 0);

    // Save/Update Fee Structure in DB & UI
    const handleSaveFeeStructure = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newStructureTitle || structureItems.length === 0) return;

        const payload = {
            title: newStructureTitle,
            level: newStructureLevel,
            branchId: branches[0]?.id || 'br-accra',
            academicYear: '2025/2026',
            term: 'Term 3',
            status: 'ACTIVE',
            totalAmountGHS: calculatedModalTotal,
            items: structureItems.map((item, idx) => ({
                id: `i-${Date.now()}-${idx}`,
                name: item.name || `${newStructureLevel} Fee Item ${idx + 1}`,
                category: item.category,
                amountGHS: Number(item.amountGHS || 0),
                isRequired: true
            }))
        };

        try {
            if (editingStructureId) {
                const res = await api.finance.updateFeeStructure(editingStructureId, payload);
                const updatedFs = res.feeStructure || { ...payload, id: editingStructureId, code: `FEE-2026-${newStructureLevel.replace(/\s+/g, '')}` };
                setFeeStructures(feeStructures.map(f => f.id === editingStructureId ? updatedFs : f));
                showAlert({
                    title: 'Fee Structure Updated',
                    message: `Fee configuration for ${newStructureLevel} updated to GHS ${calculatedModalTotal.toLocaleString()}.`,
                    variant: 'success'
                });
            } else {
                const res = await api.finance.saveFeeStructure(payload);
                const createdFs = res.feeStructure || { ...payload, id: `fs-${Date.now()}`, code: `FEE-2026-${newStructureLevel.replace(/\s+/g, '')}` };
                setFeeStructures([createdFs, ...feeStructures]);
                showAlert({
                    title: 'Fee Structure Configured',
                    message: `New fee structure "${newStructureTitle}" saved for ${newStructureLevel} (GHS ${calculatedModalTotal.toLocaleString()}).`,
                    variant: 'success'
                });
            }
            setShowAddStructureModal(false);
            setEditingStructureId(null);
            setNewStructureTitle('');
        } catch (err: any) {
            showAlert({
                title: 'Error Saving Fee Structure',
                message: err.message || 'Could not save fee structure to database.',
                variant: 'error'
            });
        }
    };

    const handleDeleteFeeStructure = async (id: string) => {
        try {
            await api.finance.deleteFeeStructure(id);
            setFeeStructures(feeStructures.filter(f => f.id !== id));
            showAlert({
                title: 'Fee Structure Deleted',
                message: 'Class fee structure blueprint removed.',
                variant: 'success'
            });
        } catch (err: any) {
            showAlert({
                title: 'Error Deleting',
                message: err.message || 'Failed to delete fee structure.',
                variant: 'error'
            });
        }
    };

    // ─── 1-Click Bulk Term Invoicing Handler ───
    const handleGenerateBulkInvoices = async (e: React.FormEvent) => {
        e.preventDefault();
        setBulkGenerating(true);

        try {
            // Attempt server-side batch generation API
            const apiRes = await api.finance.generateBatch({
                term: bulkTerm,
                academicYear: bulkAcademicYear,
                amountGHS: bulkFallbackAmount,
                level: bulkClassLevel === 'ALL' ? undefined : bulkClassLevel
            });

            // Re-fetch created invoices from backend DB
            let fetchedInvoices: FeeInvoice[] = [];
            try {
                const invRes = await api.finance.getInvoices();
                if (invRes.invoices && invRes.invoices.length > 0) {
                    fetchedInvoices = invRes.invoices;
                }
            } catch (err) {
                console.warn('[Finance] Fallback to local invoice synthesis:', err);
            }

            if (fetchedInvoices.length > 0) {
                setLiveInvoices(fetchedInvoices);
            } else {
                // Synthesize local batch invoices for all target students matching level filter
                const targetStudents = students.filter(st =>
                    (bulkClassLevel === 'ALL' || st.level === bulkClassLevel || st.classStream?.includes(bulkClassLevel)) &&
                    st.status !== 'GRADUATED' && st.status !== 'WITHDRAWN'
                );

                const createdInvoices: FeeInvoice[] = [];
                const levelStats: Record<string, { count: number; totalGHS: number }> = {};

                targetStudents.forEach((st, idx) => {
                    // Check duplicate guard
                    if (bulkSkipExisting && liveInvoices.some(inv => inv.studentId === st.id && inv.term === bulkTerm)) {
                        return;
                    }

                    // Look up matching Fee Structure for student's level
                    const levelStructure = feeStructures.find(fs => fs.level === st.level && fs.status === 'ACTIVE');
                    const billedGHS = levelStructure && levelStructure.totalAmountGHS > 0 ? levelStructure.totalAmountGHS : bulkFallbackAmount;

                    const invoiceItems = levelStructure && levelStructure.items.length > 0
                        ? levelStructure.items.map(i => ({ description: i.name, amountGHS: i.amountGHS }))
                        : [
                            { description: 'Termly Tuition Fee', amountGHS: Math.round(billedGHS * 0.7) },
                            { description: 'ICT Computer Lab & Coding Levy', amountGHS: Math.round(billedGHS * 0.15) },
                            { description: 'PTA & Institutional Facility Levy', amountGHS: Math.round(billedGHS * 0.15) },
                        ];

                    const invNo = `INV-2026-${bulkTerm.replace(/\s+/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

                    const newInv: FeeInvoice = {
                        id: `inv-${Date.now()}-${idx}`,
                        invoiceNo: invNo,
                        studentId: st.id,
                        studentName: st.fullName,
                        level: st.level,
                        branchId: st.branchId || branches[0]?.id || 'br-accra',
                        term: bulkTerm,
                        academicYear: bulkAcademicYear,
                        items: invoiceItems as any,
                        billedAmountGHS: billedGHS,
                        paidAmountGHS: 0,
                        balanceGHS: billedGHS,
                        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
                        status: 'OVERDUE'
                    };

                    createdInvoices.push(newInv);
                    if (!levelStats[st.level]) levelStats[st.level] = { count: 0, totalGHS: 0 };
                    levelStats[st.level].count += 1;
                    levelStats[st.level].totalGHS += billedGHS;
                });

                setLiveInvoices(prev => [...createdInvoices, ...prev]);

                const breakdownArray = Object.entries(levelStats).map(([lvl, stat]) => ({
                    level: lvl,
                    count: stat.count,
                    totalGHS: stat.totalGHS
                }));

                const totalBilledSum = createdInvoices.reduce((acc, c) => acc + c.billedAmountGHS, 0);

                setBulkReport({
                    term: bulkTerm,
                    academicYear: bulkAcademicYear,
                    totalInvoices: createdInvoices.length,
                    totalAmountBilledGHS: totalBilledSum,
                    levelBreakdown: breakdownArray
                });
            }

            setBulkGenerating(false);
            setShowBulkInvoiceModal(false);

            showAlert({
                title: 'Bulk Invoices Generated! ⚡',
                message: apiRes.message || `Successfully generated term fee invoices for ${bulkClassLevel === 'ALL' ? 'entire campus' : bulkClassLevel}.\n\n• Term: ${bulkTerm} (${bulkAcademicYear})\n• Applied Fee Blueprints (Tuition, ICT, PTA, Exam)\n• ${bulkSendSMS ? 'MoMo Payment SMS Link Alerts Sent' : 'Published to Student Portal'}`,
                variant: 'success'
            });
        } catch (err: any) {
            setBulkGenerating(false);
            showAlert({
                title: 'Bulk Generation Error',
                message: err.message || 'Could not process bulk term billing.',
                variant: 'error'
            });
        }
    };

    // State for Mobile Money Simulator
    const [momoTxs, setMomoTxs] = useState<MomoTransaction[]>([]);
    const [simPhone, setSimPhone] = useState('');
    const [simAmount, setSimAmount] = useState(0);
    const [simChannel, setSimChannel] = useState<'MTN MoMo' | 'Telecel Cash' | 'AT Money'>('MTN MoMo');
    const [isSimulating, setIsSimulating] = useState(false);

    // State for Discounts & Scholarships
    const [discounts, setDiscounts] = useState<FeeDiscountRule[]>([]);
    const [scholarships, setScholarships] = useState<ScholarshipAward[]>([]);

    // State for Expenses
    const [expenses, setExpenses] = useState<SchoolExpense[]>([]);
    const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
    const [expTitle, setExpTitle] = useState('');
    const [expCategory, setExpCategory] = useState<SchoolExpense['category']>('UTILITIES');
    const [expAmount, setExpAmount] = useState<number>(0);
    const [expPaidTo, setExpPaidTo] = useState('');

    // State for Bulk Debt Reminder SMS
    const [smsSentNotice, setSmsSentNotice] = useState(false);

    // Filter Invoices
    const filteredInvoices = liveInvoices.filter((inv) => {
        const matchesSearch =
            inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.studentName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalBilled = liveInvoices.reduce((acc, curr) => acc + curr.billedAmountGHS, 0);
    const totalPaid = liveInvoices.reduce((acc, curr) => acc + curr.paidAmountGHS, 0);
    const totalBalance = liveInvoices.reduce((acc, curr) => acc + curr.balanceGHS, 0);
    const totalExpensesGHS = expenses.reduce((acc, curr) => acc + curr.amountGHS, 0);

    // Debtor Calculations
    const debtors = liveInvoices.filter((inv) => inv.balanceGHS > 0);

    // Handle Cashier Payment Record
    const handleCollectPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedInvoice || payAmount <= 0) return;
        onRecordPayment(selectedInvoice.id, payAmount, payMethod);

        const newReceipt: PaymentReceipt = {
            id: `rcp-${Date.now()}`,
            receiptNo: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            invoiceNo: selectedInvoice.invoiceNo,
            studentId: selectedInvoice.studentId,
            studentName: selectedInvoice.studentName,
            amountPaidGHS: payAmount,
            paymentMethod: payMethod as any,
            transactionRef: `REF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
            receivedBy: 'Cashier Desk 1',
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
            payerPhone,
            smsSent: true
        };

        setShowPayModal(false);
        setViewReceipt(newReceipt);
        showAlert({
            title: 'Payment Recorded Successfully',
            message: `GHS ${payAmount.toLocaleString()} payment collected for ${selectedInvoice.studentName} (${selectedInvoice.invoiceNo}).`,
            variant: 'success'
        });
    };

    // Handle Mobile Money Payment Simulation
    const handleTriggerMomo = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSimulating(true);
        setTimeout(() => {
            const newTx: MomoTransaction = {
                id: `tx-${Date.now()}`,
                reference: `MOMO-PAY-${Math.floor(100000 + Math.random() * 900000)}`,
                channel: simChannel,
                phone: simPhone,
                amountGHS: simAmount,
                invoiceNo: 'INV-2026-T3-001',
                studentName: 'Ezekiel Amankwah Owusu',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
                ussdCodePrompted: simChannel === 'MTN MoMo' ? '*170# (Approved via MoMo PIN)' : '*110#'
            };
            setMomoTxs([newTx, ...momoTxs]);
            setIsSimulating(false);
            showAlert({
                title: 'MoMo Payment Prompt Sent',
                message: `MoMo Push Prompt sent to ${simPhone}! Payment of GHS ${simAmount} approved via USSD PIN.`,
                variant: 'success'
            });
        }, 1500);
    };

    // Handle Add New Expense Entry
    const handleCreateExpense = (e: React.FormEvent) => {
        e.preventDefault();
        if (!expTitle || !expPaidTo) return;
        const newExp: SchoolExpense = {
            id: `exp-${Date.now()}`,
            expenseNo: `EXP-2026-07-${Math.floor(100 + Math.random() * 900)}`,
            title: expTitle,
            category: expCategory,
            amountGHS: expAmount,
            branchId: branches[0]?.id || 'br-accra',
            branchName: branches[0]?.name || 'Accra Central Campus',
            date: new Date().toISOString().substring(0, 10),
            paidTo: expPaidTo,
            paymentMethod: 'GCB Bank',
            referenceNo: `CHQ-${Math.floor(100000 + Math.random() * 900000)}`,
            approvedBy: 'Finance Lead',
            status: 'PAID'
        };
        setExpenses([newExp, ...expenses]);
        setShowAddExpenseModal(false);
        setExpTitle('');
        setExpPaidTo('');
        showAlert({
            title: 'Expense Logged',
            message: `Expense voucher ${newExp.expenseNo} (${expTitle}) recorded.`,
            variant: 'success'
        });
    };

    // Dispatch Debt SMS Reminders
    const handleSendDebtSms = () => {
        setSmsSentNotice(true);
        setTimeout(() => {
            showAlert({
                title: 'SMS Reminders Dispatched',
                message: `Automated MoMo Fee Payment Link & SMS Reminders sent to ${debtors.length} guardians with outstanding balances.`,
                variant: 'success'
            });
            setSmsSentNotice(false);
        }, 1200);
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            {/* Module Top Banner */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border border-sky-800/40 relative overflow-hidden">
                <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest block flex items-center gap-1.5 mb-0.5">
                        <DollarSign className="w-3.5 h-3.5" /> Institutional Financial Control & Cashiering
                    </span>
                    <h2 className="font-serif text-lg md:text-xl font-extrabold">
                        Finance, Fee Billing & Mobile Money Desk
                    </h2>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                        Multi-branch fee billing, Ghana Mobile Money gateway, receipts, scholarships, debtor recovery & expenses
                    </p>
                </div>

                <div className="flex items-center gap-2 relative z-10">
                    <ExportPrintButton
                        label="Export Financial Ledger"
                        variant="secondary"
                        onExportCSV={() => exportInvoicesCSV(invoices)}
                        onPrintPDF={() => {
                            const headers = ['Invoice No', 'Student Name', 'Class Level', 'Billed GHS', 'Paid GHS', 'Balance GHS', 'Status'];
                            const rows = invoices.map(i => [
                                i.invoiceNo,
                                i.studentName,
                                i.level,
                                `GHS ${i.billedAmountGHS.toLocaleString()}`,
                                `GHS ${i.paidAmountGHS.toLocaleString()}`,
                                `GHS ${i.balanceGHS.toLocaleString()}`,
                                i.status
                            ]);
                            printTableReport('Institutional Fee Ledger & Invoices Summary', 'Comprehensive student fee billing status across all campus branches', headers, rows);
                        }}
                    />
                    <button
                        onClick={() => setShowBulkInvoiceModal(true)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-emerald-800"
                    >
                        <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" /> Generate Bulk Term Invoices
                    </button>
                    <button
                        onClick={() => setShowAddStructureModal(true)}
                        className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-pink-700"
                    >
                        <Plus className="w-3.5 h-3.5" /> New Fee Structure
                    </button>
                    <button
                        onClick={() => setShowAddExpenseModal(true)}
                        className="px-3.5 py-2 bg-sky-800 hover:bg-sky-700 text-white font-bold text-xs rounded-xl border border-sky-600 shadow transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" /> Log Expense
                    </button>
                </div>
            </div>

            {/* Financial Overview Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Total Billed Fees</span>
                        <Receipt className="w-4 h-4 text-sky-600" />
                    </div>
                    <strong className="text-xl font-serif font-black text-slate-900 dark:text-white block mt-0.5">
                        ₵ {totalBilled.toLocaleString()}
                    </strong>
                    <span className="text-[10px] text-slate-500 font-semibold block">Academic Term 3 Revenue</span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <div className="flex justify-between items-center text-sky-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Fees Collected</span>
                        <CheckCircle className="w-4 h-4" />
                    </div>
                    <strong className="text-xl font-serif font-black text-sky-600 dark:text-sky-400 block mt-0.5">
                        ₵ {totalPaid.toLocaleString()}
                    </strong>
                    <span className="text-[10px] text-sky-600 font-semibold block">
                        {Math.round((totalPaid / (totalBilled || 1)) * 100)}% Collection Rate
                    </span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <div className="flex justify-between items-center text-amber-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Outstanding Debtors</span>
                        <AlertCircle className="w-4 h-4" />
                    </div>
                    <strong className="text-xl font-serif font-black text-amber-600 dark:text-amber-400 block mt-0.5">
                        ₵ {totalBalance.toLocaleString()}
                    </strong>
                    <span className="text-[10px] text-amber-600 font-semibold block">
                        {debtors.length} Students Pending Balance
                    </span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <div className="flex justify-between items-center text-rose-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Logged Expenses</span>
                        <TrendingUp className="w-4 h-4 text-rose-600" />
                    </div>
                    <strong className="text-2xl font-serif font-black text-rose-600 dark:text-rose-400 block">
                        ₵ {totalExpensesGHS.toLocaleString()}
                    </strong>
                    <span className="text-[11px] text-slate-500 font-semibold block">Operational Outflows</span>
                </div>
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {[
                    { id: 'invoices', label: 'Invoices & Ledger', icon: Receipt, count: filteredInvoices.length, desc: 'Billed Student Accounts' },
                    { id: 'structures', label: 'Fee Structures', icon: FileText, count: feeStructures.length, desc: 'Class Level Blueprints' },
                    { id: 'discounts', label: 'Discounts & Grants', icon: Percent, desc: 'Scholarships & Waivers' },
                    { id: 'debtors', label: 'Debtor Recovery', icon: AlertCircle, count: debtors.length, desc: 'Overdue Balances & Comms' },
                    { id: 'expenses', label: 'School Expenses', icon: TrendingUp, count: expenses.length, desc: 'Operational Outflows' },
                ].map((item) => {
                    const isActive = activeTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-sky-950 to-slate-900 border-sky-500 shadow-md text-white ring-2 ring-sky-500/20'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-100 dark:bg-slate-800 text-sky-600 dark:text-sky-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-sky-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                                    {item.count}
                                </span>
                            </div>
                            <h4 className={`font-bold text-xs truncate ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h4>
                            <p className={`text-[9px] truncate mt-0.5 ${isActive ? 'text-sky-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: INVOICES & PAYMENTS */}
            {activeTab === 'invoices' && (
                <div className="space-y-4">
                    {/* Bulk Invoicing Summary Report Banner */}
                    {bulkReport && (
                        <div className="p-4 bg-emerald-950 text-white rounded-2xl border border-emerald-800 shadow-md space-y-2">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-emerald-400" />
                                    <h4 className="font-serif font-bold text-sm">
                                        Bulk Invoicing Session Completed — {bulkReport.term} ({bulkReport.academicYear})
                                    </h4>
                                </div>
                                <button
                                    onClick={() => setBulkReport(null)}
                                    className="p-1 hover:bg-emerald-900 rounded-lg text-emerald-300 hover:text-white"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                                <div className="p-2.5 bg-emerald-900/60 rounded-xl">
                                    <span className="text-[10px] text-emerald-300 font-bold uppercase block">Invoices Issued</span>
                                    <strong className="text-base font-serif font-black">{bulkReport.totalInvoices} Students Billed</strong>
                                </div>
                                <div className="p-2.5 bg-emerald-900/60 rounded-xl">
                                    <span className="text-[10px] text-emerald-300 font-bold uppercase block">Total Revenue Billed</span>
                                    <strong className="text-base font-serif font-black font-mono">GHS {bulkReport.totalAmountBilledGHS.toLocaleString()}</strong>
                                </div>
                                <div className="p-2.5 bg-emerald-900/60 rounded-xl col-span-2">
                                    <span className="text-[10px] text-emerald-300 font-bold uppercase block mb-1">Class Level Distribution</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {bulkReport.levelBreakdown.map(b => (
                                            <span key={b.level} className="px-2 py-0.5 bg-emerald-800 text-emerald-100 rounded-md font-mono text-[10px] font-bold">
                                                {b.level}: {b.count} st. (GHS {b.totalGHS.toLocaleString()})
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Search and Filter Row */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="relative flex-1 max-w-md w-full">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search by invoice number or student name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold dark:text-white"
                            >
                                <option value="ALL">All Payment Statuses</option>
                                <option value="PAID">Paid in Full</option>
                                <option value="PARTIAL">Partial Payment</option>
                                <option value="OVERDUE">Overdue Balance</option>
                            </select>

                            <button
                                onClick={() => setShowBulkInvoiceModal(true)}
                                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow transition cursor-pointer whitespace-nowrap"
                            >
                                <Zap className="w-4 h-4 fill-amber-400 text-amber-400" /> 1-Click Term Billing
                            </button>
                        </div>
                    </div>

                    {/* Table of Invoices */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-sans">
                                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                                    <tr>
                                        <th className="p-3">Invoice No</th>
                                        <th className="p-3">Student Name</th>
                                        <th className="p-3">Class Level</th>
                                        <th className="p-3 text-right">Billed (GHS)</th>
                                        <th className="p-3 text-right">Paid (GHS)</th>
                                        <th className="p-3 text-right">Balance (GHS)</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {filteredInvoices.map((inv) => (
                                        <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="p-3 font-mono font-bold text-emerald-900 dark:text-emerald-400">{inv.invoiceNo}</td>
                                            <td className="p-3 font-bold text-slate-900 dark:text-white">{inv.studentName}</td>
                                            <td className="p-3 text-slate-600 dark:text-slate-400">{inv.level}</td>
                                            <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">₵ {inv.billedAmountGHS.toLocaleString()}</td>
                                            <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400 font-bold">₵ {inv.paidAmountGHS.toLocaleString()}</td>
                                            <td className="p-3 text-right font-mono text-amber-600 dark:text-amber-400 font-bold">₵ {inv.balanceGHS.toLocaleString()}</td>
                                            <td className="p-3">
                                                {inv.status === 'PAID' && (
                                                    <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 text-[10px] font-black px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        PAID IN FULL
                                                    </span>
                                                )}
                                                {inv.status === 'PARTIAL' && (
                                                    <span className="bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        PARTIAL
                                                    </span>
                                                )}
                                                {inv.status === 'OVERDUE' && (
                                                    <span className="bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300 text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        OVERDUE
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {inv.balanceGHS > 0 && (
                                                        <button
                                                            onClick={() => {
                                                                setSelectedInvoice(inv);
                                                                setPayAmount(inv.balanceGHS);
                                                                setShowPayModal(true);
                                                            }}
                                                            className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-[11px] cursor-pointer whitespace-nowrap"
                                                        >
                                                            Record Payment
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => setViewReceipt({
                                                            id: `rcp-${inv.id}`,
                                                            receiptNo: `REC-2026-${inv.invoiceNo.substring(inv.invoiceNo.length - 4)}`,
                                                            invoiceNo: inv.invoiceNo,
                                                            studentId: inv.studentId,
                                                            studentName: inv.studentName,
                                                            amountPaidGHS: inv.paidAmountGHS || inv.billedAmountGHS,
                                                            paymentMethod: 'MTN MoMo',
                                                            transactionRef: `REF-${inv.invoiceNo}`,
                                                            receivedBy: 'Main Cashier Desk',
                                                            timestamp: '2026-07-29 14:20:00',
                                                            smsSent: true
                                                        })}
                                                        className="px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg font-bold text-[11px] cursor-pointer whitespace-nowrap"
                                                    >
                                                        Receipt
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: FEE STRUCTURES */}
            {activeTab === 'structures' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Academic Fee Blueprints & Structure Templates</h3>
                            <p className="text-xs text-slate-500">Configured tuition and statutory fee breakdowns by level</p>
                        </div>
                        <button
                            onClick={() => setShowAddStructureModal(true)}
                            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                        >
                            <Plus className="w-4 h-4" /> Create Fee Structure
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {feeStructures.map((fs) => (
                            <div key={fs.id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">{fs.code}</span>
                                            <h4 className="font-serif font-bold text-slate-900 dark:text-white text-base mt-0.5">{fs.title}</h4>
                                            <span className="text-xs text-slate-500 font-semibold">{fs.level} • {fs.term} ({fs.academicYear})</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="bg-emerald-100 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-full">{fs.status}</span>
                                            <button
                                                onClick={() => {
                                                    setEditingStructureId(fs.id);
                                                    setNewStructureTitle(fs.title);
                                                    setNewStructureLevel(fs.level);
                                                    setStructureItems(fs.items.map(i => ({ name: i.name, category: i.category, amountGHS: i.amountGHS, isRequired: i.isRequired })));
                                                    setShowAddStructureModal(true);
                                                }}
                                                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-sky-700 dark:text-sky-400 rounded-lg transition-colors cursor-pointer"
                                                title="Edit Fee Blueprint"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteFeeStructure(fs.id)}
                                                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-lg transition-colors cursor-pointer"
                                                title="Delete Blueprint"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2 border-t border-b border-slate-100 dark:border-slate-800 py-3 text-xs">
                                        {fs.items && fs.items.map((item, idx) => (
                                            <div key={item.id || idx} className="flex justify-between items-center">
                                                <span className="text-slate-600 dark:text-slate-400 font-medium">{item.name}</span>
                                                <span className="font-mono font-bold text-slate-900 dark:text-white">₵ {Number(item.amountGHS || 0).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                                    <span className="font-bold text-slate-500">Total Billed per Student:</span>
                                    <strong className="font-serif text-lg font-black text-emerald-800 dark:text-emerald-400">₵ {Number(fs.totalAmountGHS || 0).toLocaleString()}</strong>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 4: DISCOUNTS & SCHOLARSHIPS */}
            {activeTab === 'discounts' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Percent className="w-5 h-5 text-emerald-600" />
                            Fee Discount Rules & Sibling Policies
                        </h3>

                        <div className="space-y-3">
                            {discounts.map((d) => (
                                <div key={d.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1 text-xs">
                                    <div className="flex justify-between items-center">
                                        <strong className="font-serif font-bold text-slate-900 dark:text-white text-sm">{d.title}</strong>
                                        <span className="bg-amber-100 text-amber-900 font-black text-xs px-2.5 py-0.5 rounded-full">
                                            {d.type === 'PERCENTAGE' ? `${d.value}% OFF` : `₵ ${d.value} OFF`}
                                        </span>
                                    </div>
                                    <p className="text-slate-600 dark:text-slate-400">{d.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Award className="w-5 h-5 text-amber-500" />
                            Active Student Scholarships & Grants
                        </h3>

                        <div className="space-y-3">
                            {scholarships.map((s) => (
                                <div key={s.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1 text-xs">
                                    <div className="flex justify-between items-center">
                                        <strong className="font-serif font-bold text-slate-900 dark:text-white text-sm">{s.studentName} ({s.level})</strong>
                                        <span className="bg-emerald-100 text-emerald-900 font-black text-xs px-2.5 py-0.5 rounded-full">
                                            {s.awardType === 'FULL' ? '100% Full Award' : `${s.percentageOrAmount}% Partial`}
                                        </span>
                                    </div>
                                    <p className="text-emerald-800 dark:text-emerald-400 font-bold">{s.title}</p>
                                    <span className="text-[11px] text-slate-500 block">Sponsor: {s.sponsorName}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 5: DEBTORS & RECOVERY */}
            {activeTab === 'debtors' && (
                <div className="space-y-4">
                    <div className="bg-amber-50 dark:bg-amber-950/40 p-4 rounded-2xl border border-amber-200 dark:border-amber-900/40 flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-base font-bold text-amber-900 dark:text-amber-300">Debtor Recovery & Outstanding Balances</h3>
                            <p className="text-xs text-amber-800 dark:text-amber-400">{debtors.length} students have unpaid balances totaling GHS {totalBalance.toLocaleString()}</p>
                        </div>
                        <button
                            onClick={handleSendDebtSms}
                            disabled={smsSentNotice}
                            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer transition-colors flex items-center gap-1.5"
                        >
                            <Send className="w-4 h-4" />
                            {smsSentNotice ? 'Dispatching SMS...' : 'Broadcast Payment Reminders'}
                        </button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3">Class Level</th>
                                    <th className="p-3 text-right">Billed</th>
                                    <th className="p-3 text-right">Paid</th>
                                    <th className="p-3 text-right">Debt Balance</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {debtors.map((d) => (
                                    <tr key={d.id}>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{d.studentName}</td>
                                        <td className="p-3 text-slate-600 dark:text-slate-400">{d.level}</td>
                                        <td className="p-3 text-right font-mono">₵ {d.billedAmountGHS.toLocaleString()}</td>
                                        <td className="p-3 text-right font-mono text-emerald-700">₵ {d.paidAmountGHS.toLocaleString()}</td>
                                        <td className="p-3 text-right font-mono font-bold text-rose-600">₵ {d.balanceGHS.toLocaleString()}</td>
                                        <td className="p-3">
                                            <span className="bg-rose-100 text-rose-900 font-bold text-[10px] px-2.5 py-1 rounded-full whitespace-nowrap">OVERDUE DEBT</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 6: EXPENSES */}
            {activeTab === 'expenses' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Institutional Expenditures & Utility Payments</h3>
                            <p className="text-xs text-slate-500">Track operating expenses, campus maintenance, and vendor vouchers</p>
                        </div>
                        <button
                            onClick={() => setShowAddExpenseModal(true)}
                            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                        >
                            <Plus className="w-4 h-4" /> Log Expense Voucher
                        </button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Voucher No</th>
                                    <th className="p-3">Expense Title</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Paid To</th>
                                    <th className="p-3 text-right">Amount (GHS)</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {expenses.map((exp) => (
                                    <tr key={exp.id}>
                                        <td className="p-3 font-mono font-bold text-emerald-900 dark:text-emerald-400">{exp.expenseNo}</td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{exp.title}</td>
                                        <td className="p-3 text-slate-600 dark:text-slate-400">{exp.category}</td>
                                        <td className="p-3 text-slate-700 dark:text-slate-300">{exp.paidTo}</td>
                                        <td className="p-3 text-right font-mono font-bold text-rose-600 dark:text-rose-400">₵ {exp.amountGHS.toLocaleString()}</td>
                                        <td className="p-3">
                                            <span className="bg-emerald-100 text-emerald-900 font-bold text-[10px] px-2.5 py-1 rounded-full whitespace-nowrap">{exp.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* CASHIER PAYMENT MODAL */}
            {showPayModal && selectedInvoice && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleCollectPayment} className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden font-sans border border-slate-100">
                        <div className="bg-emerald-950 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">Cashier Fee Payment Counter</h3>
                            <p className="text-xs text-emerald-300 mt-0.5">Issue payment receipt for {selectedInvoice.studentName}</p>
                        </div>
                        <div className="p-6 space-y-4 text-xs">
                            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                                <div className="flex justify-between font-bold">
                                    <span>Invoice:</span>
                                    <span className="font-mono text-emerald-900">{selectedInvoice.invoiceNo}</span>
                                </div>
                                <div className="flex justify-between font-bold text-amber-600">
                                    <span>Balance Due:</span>
                                    <span className="font-serif text-base">GHS {selectedInvoice.balanceGHS.toLocaleString()}</span>
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Amount Receiving (GHS) *</label>
                                <input
                                    type="number"
                                    required
                                    value={payAmount}
                                    onChange={(e) => setPayAmount(Number(e.target.value))}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm font-bold"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Payment Method Channel</label>
                                <select
                                    value={payMethod}
                                    onChange={(e) => setPayMethod(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                                >
                                    <option value="MTN MoMo">MTN Mobile Money (MoMo)</option>
                                    <option value="Telecel Cash">Telecel Cash</option>
                                    <option value="Cash Counter">Cash at Counter</option>
                                    <option value="Bank Transfer">Bank Transfer / Cheque</option>
                                </select>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowPayModal(false)} className="px-4 py-2 text-slate-600 rounded-xl font-bold">Cancel</button>
                            <button type="submit" className="px-5 py-2 bg-emerald-800 text-white rounded-xl font-bold shadow">Issue Digital Receipt</button>
                        </div>
                    </form>
                </div>
            )}

            {/* DIGITAL RECEIPT MODAL */}
            {viewReceipt && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden font-sans border border-slate-100 space-y-4">
                        <div className="bg-emerald-950 text-white p-6 text-center space-y-1">
                            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">DEEPER LIFE SCHOOLS GHANA</span>
                            <h3 className="font-serif text-xl font-extrabold">OFFICIAL FEE RECEIPT</h3>
                            <span className="text-xs text-emerald-200 font-mono block">{viewReceipt.receiptNo}</span>
                        </div>

                        <div className="p-6 space-y-3 text-xs">
                            <div className="flex justify-between py-1 border-b border-slate-100">
                                <span className="text-slate-500">Student Name:</span>
                                <strong className="text-slate-900 font-bold">{viewReceipt.studentName}</strong>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                                <span className="text-slate-500">Invoice No:</span>
                                <span className="font-mono text-emerald-900 font-bold">{viewReceipt.invoiceNo}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                                <span className="text-slate-500">Amount Paid:</span>
                                <strong className="font-serif text-lg text-emerald-700 font-black">GHS {viewReceipt.amountPaidGHS.toLocaleString()}</strong>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                                <span className="text-slate-500">Channel / Ref:</span>
                                <span className="font-mono">{viewReceipt.paymentMethod} • {viewReceipt.transactionRef}</span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="text-slate-500">Issued By:</span>
                                <span className="font-semibold">{viewReceipt.receivedBy} ({viewReceipt.timestamp})</span>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> SMS Receipt Sent
                            </span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        if (viewReceipt) {
                                            printFeeReceipt(viewReceipt);
                                        }
                                    }}
                                    className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer shadow"
                                >
                                    <Printer className="w-3.5 h-3.5" /> Print Official Receipt
                                </button>
                                <button onClick={() => setViewReceipt(null)} className="px-4 py-1.5 bg-emerald-900 text-white rounded-xl font-bold text-xs">Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ADD / EDIT FEE STRUCTURE MODAL */}
            {showAddStructureModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                    <form onSubmit={handleSaveFeeStructure} className="bg-white rounded-3xl max-w-xl w-full shadow-2xl p-6 space-y-5 font-sans text-xs my-8 border border-slate-100">
                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="font-serif text-lg font-bold text-slate-900">
                                    {editingStructureId ? 'Edit Class Fee Structure' : 'Configure Class Fee Blueprint'}
                                </h3>
                                <p className="text-slate-500 text-[11px]">Define line items, statutory levies & termly tuition for target grade</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAddStructureModal(false);
                                    setEditingStructureId(null);
                                }}
                                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Blueprint Title *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Primary 2 Term 3 Fee Structure"
                                    value={newStructureTitle}
                                    onChange={(e) => setNewStructureTitle(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Target Class Level *</label>
                                <select
                                    value={newStructureLevel}
                                    onChange={(e) => setNewStructureLevel(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
                                >
                                    <optgroup label="Early Childhood / Preschool">
                                        <option value="Creche">Creche</option>
                                        <option value="Nursery 1">Nursery 1</option>
                                        <option value="Nursery 2">Nursery 2</option>
                                        <option value="KG 1">KG 1</option>
                                        <option value="KG 2">KG 2</option>
                                    </optgroup>
                                    <optgroup label="Primary School">
                                        <option value="Primary 1">Primary 1</option>
                                        <option value="Primary 2">Primary 2</option>
                                        <option value="Primary 3">Primary 3</option>
                                        <option value="Primary 4">Primary 4</option>
                                        <option value="Primary 5">Primary 5</option>
                                        <option value="Primary 6">Primary 6</option>
                                    </optgroup>
                                    <optgroup label="Junior High School (JHS)">
                                        <option value="JHS 1">JHS 1</option>
                                        <option value="JHS 2">JHS 2</option>
                                        <option value="JHS 3">JHS 3</option>
                                    </optgroup>
                                </select>
                            </div>
                        </div>

                        {/* Itemized Breakdown Builder */}
                        <div className="space-y-3 pt-2">
                            <div className="flex justify-between items-center">
                                <label className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                                    <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                                    Fee Line Item Breakdown & Costs
                                </label>
                                <button
                                    type="button"
                                    onClick={handleAddItemRow}
                                    className="px-3 py-1 bg-emerald-100 text-emerald-900 font-bold rounded-lg hover:bg-emerald-200 transition-colors flex items-center gap-1 text-[11px]"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Add Fee Line Item
                                </button>
                            </div>

                            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                {structureItems.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                                        <input
                                            type="text"
                                            required
                                            placeholder="Item Name (e.g. Tuition, Exam Fee)"
                                            value={item.name}
                                            onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                                            className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                                        />
                                        <select
                                            value={item.category}
                                            onChange={(e) => handleItemChange(idx, 'category', e.target.value)}
                                            className="w-28 p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                                        >
                                            <option value="Tuition">Tuition</option>
                                            <option value="Facility">Facility</option>
                                            <option value="Exam">Exam</option>
                                            <option value="Transport">Transport</option>
                                            <option value="Levy">Levy</option>
                                            <option value="Other">Other</option>
                                        </select>
                                        <div className="relative w-28">
                                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs">₵</span>
                                            <input
                                                type="number"
                                                required
                                                min="0"
                                                value={item.amountGHS}
                                                onChange={(e) => handleItemChange(idx, 'amountGHS', Number(e.target.value))}
                                                className="w-full pl-6 pr-2 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveItemRow(idx)}
                                            disabled={structureItems.length <= 1}
                                            className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Calculated Total Display */}
                        <div className="bg-emerald-950 text-white p-4 rounded-2xl flex justify-between items-center shadow-inner">
                            <div>
                                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">Calculated Total Student Bill</span>
                                <span className="text-xs text-slate-300 font-medium">Sum of all {structureItems.length} fee components</span>
                            </div>
                            <strong className="font-serif text-2xl font-black text-emerald-300">
                                ₵ {calculatedModalTotal.toLocaleString()}
                            </strong>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAddStructureModal(false);
                                    setEditingStructureId(null);
                                }}
                                className="px-4 py-2.5 text-slate-600 rounded-xl font-bold hover:bg-slate-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold shadow-lg transition-all border-b-2 border-emerald-950 flex items-center gap-1.5"
                            >
                                <CheckCircle className="w-4 h-4" />
                                {editingStructureId ? 'Update Fee Structure' : 'Save & Publish Fee Structure'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ADD EXPENSE MODAL */}
            {showAddExpenseModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleCreateExpense} className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 font-sans text-xs">
                        <h3 className="font-serif text-lg font-bold text-slate-900">Log Operating Expense Voucher</h3>
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Expense Title / Description *</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. ECG Power Meter Top-up"
                                value={expTitle}
                                onChange={(e) => setExpTitle(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Expense Category</label>
                                <select
                                    value={expCategory}
                                    onChange={(e) => setExpCategory(e.target.value as any)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                                >
                                    <option value="UTILITIES">Utilities (ECG / GWCL)</option>
                                    <option value="FUEL_TRANSPORT">Fuel & Transport</option>
                                    <option value="TEACHING_SUPPLIES">Teaching Supplies</option>
                                    <option value="MAINTENANCE">Maintenance</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Amount (GHS) *</label>
                                <input
                                    type="number"
                                    required
                                    value={expAmount}
                                    onChange={(e) => setExpAmount(Number(e.target.value))}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold font-mono"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Vendor / Paid To *</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Electricity Company of Ghana"
                                value={expPaidTo}
                                onChange={(e) => setExpPaidTo(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setShowAddExpenseModal(false)} className="px-4 py-2 text-slate-600 rounded-xl font-bold">Cancel</button>
                            <button type="submit" className="px-5 py-2 bg-emerald-800 text-white rounded-xl font-bold shadow">Save Voucher</button>
                        </div>
                    </form>
                </div>
            )}

            {/* BULK TERM INVOICING UTILITY MODAL */}
            {showBulkInvoiceModal && (
                <div className="fixed inset-0 bg-slate-900/70 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white p-5 flex justify-between items-start border-b border-emerald-800">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1">
                                        <Zap className="w-3 h-3 fill-slate-950 text-slate-950" /> Bursar Automated Billing
                                    </span>
                                </div>
                                <h3 className="font-serif text-lg md:text-xl font-black mt-1">
                                    Generate Bulk Term Invoices Utility
                                </h3>
                                <p className="text-xs text-emerald-200 mt-0.5">
                                    Apply campus fee structure blueprints across enrolled students in 1 click
                                </p>
                            </div>
                            <button
                                onClick={() => setShowBulkInvoiceModal(false)}
                                className="p-1.5 hover:bg-emerald-800 rounded-xl text-emerald-300 hover:text-white transition cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body Form */}
                        <form onSubmit={handleGenerateBulkInvoices} className="p-6 space-y-5 font-sans text-xs">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Target Academic Term *
                                    </label>
                                    <select
                                        value={bulkTerm}
                                        onChange={(e) => setBulkTerm(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="Term 1">Term 1 (Sept - Dec)</option>
                                        <option value="Term 2">Term 2 (Jan - Apr)</option>
                                        <option value="Term 3">Term 3 (May - Aug)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Academic Session Year *
                                    </label>
                                    <select
                                        value={bulkAcademicYear}
                                        onChange={(e) => setBulkAcademicYear(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="2025/2026">2025 / 2026 Session</option>
                                        <option value="2026/2027">2026 / 2027 Session</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Target Class Level *
                                    </label>
                                    <select
                                        value={bulkClassLevel}
                                        onChange={(e) => setBulkClassLevel(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="ALL">All Enrolled Classes (Entire Campus)</option>
                                        {CLASS_LEVELS.map(lvl => (
                                            <option key={lvl} value={lvl}>{lvl}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Applied Blueprint Fee Matrix Breakdown Preview */}
                            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                        <Layers className="w-4 h-4 text-emerald-600" /> Active Campus Fee Blueprint Application
                                    </h4>
                                    <span className="text-[10px] font-bold text-slate-500 font-mono">
                                        {bulkClassLevel === 'ALL'
                                            ? `${feeStructures.length} Fee Structures Configured`
                                            : `Configured Blueprint for ${bulkClassLevel}`}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                                    {feeStructures
                                        .filter(fs => bulkClassLevel === 'ALL' || fs.level === bulkClassLevel)
                                        .map(fs => (
                                            <div key={fs.id} className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                                                <div>
                                                    <strong className="block font-bold text-slate-900 dark:text-white text-xs">{fs.level} Blueprint</strong>
                                                    <span className="text-[10px] text-slate-500">{fs.items.length} Fee Items (Tuition, ICT, PTA, Exam)</span>
                                                </div>
                                                <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 text-xs">
                                                    GHS {fs.totalAmountGHS.toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    {feeStructures.filter(fs => bulkClassLevel === 'ALL' || fs.level === bulkClassLevel).length === 0 && (
                                        <div className="col-span-2 p-3 text-center text-slate-500 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900">
                                            No explicit fee structure blueprint configured for {bulkClassLevel}. The default fallback amount of GHS {bulkFallbackAmount.toLocaleString()} will be applied.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Fallback & Guards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Default Fallback Fee (GHS)
                                    </label>
                                    <input
                                        type="number"
                                        value={bulkFallbackAmount}
                                        onChange={(e) => setBulkFallbackAmount(Number(e.target.value))}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
                                        placeholder="Used if level has no blueprint"
                                    />
                                    <span className="text-[10px] text-slate-400 block mt-0.5">Applied to classes without custom fee structure setup.</span>
                                </div>

                                <div className="space-y-2 pt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={bulkSkipExisting}
                                            onChange={(e) => setBulkSkipExisting(e.target.checked)}
                                            className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                                        />
                                        <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">
                                            Skip existing invoices (Duplicate Guard)
                                        </span>
                                    </label>

                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={bulkSendSMS}
                                            onChange={(e) => setBulkSendSMS(e.target.checked)}
                                            className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                                        />
                                        <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">
                                            Send MoMo Payment Link SMS to Parents
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowBulkInvoiceModal(false)}
                                    className="px-4 py-2.5 text-slate-600 dark:text-slate-400 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={bulkGenerating}
                                    className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-950 text-white rounded-xl font-extrabold shadow-lg transition-all border-b-2 border-emerald-950 flex items-center gap-2 cursor-pointer"
                                >
                                    {bulkGenerating ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" /> Generating Batch Invoices...
                                        </>
                                    ) : (
                                        <>
                                            <Zap className="w-4 h-4 fill-amber-300 text-amber-300" /> Execute 1-Click Bulk Invoicing
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
