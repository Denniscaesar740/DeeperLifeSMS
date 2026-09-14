import React, { useState } from 'react';
import {
    ShoppingBag,
    FileCheck,
    DollarSign,
    CheckCircle2,
    Clock,
    Plus,
    Building2,
    Shield
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';

interface VendorBill {
    id: string;
    poNumber: string;
    supplierName: string;
    description: string;
    amountGHS: number;
    grnStatus: 'MATCHED' | 'PENDING_INSPECTION';
    paymentStatus: 'UNPAID' | 'PAID';
    dueDate: string;
}

export const AccountantProcurementModule: React.FC = () => {
    const { showAlert } = useModal();
    const [bills, setBills] = useState<VendorBill[]>([
        {
            id: 'bill-1',
            poNumber: 'PO-2026-089',
            supplierName: 'Kingdom Books & Stationery Ltd',
            description: 'Supply of Term 3 A4 Exercise Books & Examination Answer Booklets',
            amountGHS: 14500,
            grnStatus: 'MATCHED',
            paymentStatus: 'UNPAID',
            dueDate: '2026-09-20'
        }
    ]);

    const handleDisbursePayment = (billId: string) => {
        setBills(bills.map(b => b.id === billId ? { ...b, paymentStatus: 'PAID' } : b));
        showAlert({
            title: 'Vendor Payment Voucher Disbursed',
            message: 'Payment voucher generated and bank transfer initiated.',
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider">
                            Accounts Payable & Vendor Ledger
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-300">Accountant Desk</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-white mt-1 flex items-center gap-2">
                        <ShoppingBag className="w-6 h-6 text-emerald-400" />
                        Accountant Procurement Vouchers & 3-Way Matching Desk
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Verify Purchase Orders against Goods Received Notes (GRN), match supplier invoices, and disburse payment vouchers.
                    </p>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-emerald-600" />
                    Supplier Invoices & 3-Way Matching Queue
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">PO Reference</th>
                                <th className="p-3">Supplier Name</th>
                                <th className="p-3">Description</th>
                                <th className="p-3 text-right">Invoice Amount</th>
                                <th className="p-3 text-center">GRN 3-Way Match</th>
                                <th className="p-3 text-center">Disbursement</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {bills.map((b) => (
                                <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-slate-600 dark:text-slate-400">{b.poNumber}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{b.supplierName}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{b.description}</td>
                                    <td className="p-3 text-right font-mono font-bold text-emerald-600">GHS {b.amountGHS.toLocaleString()}</td>
                                    <td className="p-3 text-center">
                                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-emerald-100 text-emerald-800">
                                            {b.grnStatus}
                                        </span>
                                    </td>
                                    <td className="p-3 text-center">
                                        {b.paymentStatus === 'PAID' ? (
                                            <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-blue-100 text-blue-800">
                                                PAID
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleDisbursePayment(b.id)}
                                                className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] rounded-lg shadow transition cursor-pointer"
                                            >
                                                Disburse Voucher
                                            </button>
                                        )}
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
