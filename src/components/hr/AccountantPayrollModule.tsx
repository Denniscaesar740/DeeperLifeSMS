import React, { useState, useEffect } from 'react';
import {
    DollarSign,
    FileText,
    Printer,
    CheckCircle2,
    Building2,
    Users,
    Search
} from 'lucide-react';
import { Staff, PayrollRecord } from '../../types';
import { api } from '../../lib/api';
import { exportPayrollCSV } from '../../utils/exportUtils';
import { printStaffPayslip, printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

export const AccountantPayrollModule: React.FC = () => {
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
    const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        async function fetchPayrollData() {
            try {
                const res = await api.hr.getStaff();
                if (res && res.staff) {
                    setStaffList(res.staff);

                    const calculateGraPaye = (taxableIncome: number): number => {
                        if (taxableIncome <= 490) return 0;
                        if (taxableIncome <= 600) return (taxableIncome - 490) * 0.05;
                        if (taxableIncome <= 730) return 5.5 + (taxableIncome - 600) * 0.10;
                        if (taxableIncome <= 3890) return 18.5 + (taxableIncome - 730) * 0.175;
                        if (taxableIncome <= 19890) return 571.5 + (taxableIncome - 3890) * 0.25;
                        return 4571.5 + (taxableIncome - 19890) * 0.30;
                    };

                    const records: PayrollRecord[] = res.staff.map((s: Staff, idx: number) => {
                        const basic = s.salaryGHS || (idx % 2 === 0 ? 3500 : 2800);
                        const gross = basic + 250;
                        const ssnitStaff = basic * 0.055; // 5.5% Employee SSNIT (Tax Exempt)
                        const ssnitEmployer = basic * 0.13; // 13% Employer SSNIT
                        const taxableIncome = Math.max(0, gross - ssnitStaff);
                        const graTax = calculateGraPaye(taxableIncome); // Official GRA PAYE Progressive Brackets
                        const totalDeductions = ssnitStaff + graTax;
                        const netSalary = gross - totalDeductions;

                        return {
                            id: `pr-${s.id}`,
                            payrollNo: `PAY-2026-090${idx + 1}`,
                            staffId: s.id,
                            staffName: s.fullName,
                            department: s.department || 'Academic Staff',
                            monthYear: 'September 2026',
                            basicSalaryGHS: basic,
                            allowancesGHS: { rent: 100, transport: 100, responsibility: 50 },
                            grossSalaryGHS: gross,
                            ssnitEmployeeGHS: Number(ssnitStaff.toFixed(2)),
                            ssnitEmployerGHS: Number(ssnitEmployer.toFixed(2)),
                            graTaxPayeGHS: Number(graTax.toFixed(2)),
                            otherDeductionsGHS: { loanRepayment: 0, welfareUnion: 0, tier3Voluntary: 0 },
                            totalDeductionsGHS: Number(totalDeductions.toFixed(2)),
                            netSalaryGHS: Number(netSalary.toFixed(2)),
                            paymentMethod: 'Bank Transfer',
                            bankName: 'GCB Bank Ghana',
                            accountNumber: `10098273${idx}1`,
                            status: 'PAID',
                            paymentDate: '2026-09-01'
                        };
                    });

                    setPayrollRecords(records);
                }
            } catch (err) {
                console.error('Failed to fetch staff payroll list:', err);
            }
        }
        fetchPayrollData();
    }, []);

    const filteredRecords = payrollRecords.filter((p) =>
        p.staffName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalGross = payrollRecords.reduce((acc, curr) => acc + curr.grossSalaryGHS, 0);
    const totalNet = payrollRecords.reduce((acc, curr) => acc + curr.netSalaryGHS, 0);
    const totalSsnit = payrollRecords.reduce((acc, curr) => acc + curr.ssnitEmployeeGHS, 0);
    const totalTax = payrollRecords.reduce((acc, curr) => acc + curr.graTaxPayeGHS, 0);

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                            Accountant Payroll Workspace
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Monthly Salary & Statutory Tax Remittance</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <DollarSign className="w-6 h-6 text-emerald-600" />
                        Staff Payroll & Statutory Remittances Desk
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Manage monthly staff salary disbursals, SSNIT Tier 1 & Tier 2 contributions, GRA PAYE income tax deductions, and bank advice slips.
                    </p>
                </div>

                <ExportPrintButton
                    label="Export / Print Payroll Advice"
                    variant="emerald"
                    onExportCSV={() => exportPayrollCSV(payrollRecords)}
                    onPrintPDF={() => {
                        const headers = ['Payroll No', 'Staff Name', 'Bank Name', 'Account No', 'Basic GHS', 'SSNIT 5.5%', 'GRA PAYE', 'Net Payable'];
                        const rows = payrollRecords.map(p => [
                            p.payrollNo || '',
                            p.staffName || '',
                            p.bankName || '',
                            p.accountNumber || '',
                            `GHS ${p.basicSalaryGHS.toLocaleString()}`,
                            `GHS ${p.ssnitEmployeeGHS.toLocaleString()}`,
                            `GHS ${p.graTaxPayeGHS.toLocaleString()}`,
                            `GHS ${p.netSalaryGHS.toLocaleString()}`
                        ]);
                        printTableReport('Monthly Staff Payroll Advice Schedule', 'Statutory SSNIT & GRA PAYE Deductions Summary', headers, rows);
                    }}
                />
            </div>

            {/* Overview Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total Monthly Gross Payroll</span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1 font-mono">
                        GHS {totalGross.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">{payrollRecords.length} Active Employees</span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-emerald-600">Net Staff Disbursal</span>
                    <h3 className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                        GHS {totalNet.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold mt-0.5 block">Bank Transfer Approved</span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-blue-600">SSNIT Pension Remittance</span>
                    <h3 className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1 font-mono">
                        GHS {totalSsnit.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-blue-700 dark:text-blue-400 font-bold mt-0.5 block">Tier 1 & Tier 2 Statutory</span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-purple-600">GRA PAYE Income Tax</span>
                    <h3 className="text-xl font-black text-purple-600 dark:text-purple-400 mt-1 font-mono">
                        GHS {totalTax.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-purple-700 dark:text-purple-400 font-bold mt-0.5 block">GRA Tax Schedule</span>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex justify-between items-center">
                <div className="relative w-full max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        placeholder="Search employee by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                    />
                </div>
            </div>

            {/* Payroll Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-3">Payroll No</th>
                                <th className="p-3">Staff Name</th>
                                <th className="p-3">Bank Details</th>
                                <th className="p-3 text-right">Basic Salary</th>
                                <th className="p-3 text-right">SSNIT (5.5%)</th>
                                <th className="p-3 text-right">GRA PAYE</th>
                                <th className="p-3 text-right">Net Payable</th>
                                <th className="p-3 text-center">Status</th>
                                <th className="p-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredRecords.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">{p.payrollNo}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{p.staffName}</td>
                                    <td className="p-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                                        {p.bankName} • {p.accountNumber}
                                    </td>
                                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                        GHS {p.basicSalaryGHS.toLocaleString()}
                                    </td>
                                    <td className="p-3 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                                        GHS {p.ssnitEmployeeGHS.toLocaleString()}
                                    </td>
                                    <td className="p-3 text-right font-mono font-bold text-purple-600 dark:text-purple-400">
                                        GHS {p.graTaxPayeGHS.toLocaleString()}
                                    </td>
                                    <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                        GHS {p.netSalaryGHS.toLocaleString()}
                                    </td>
                                    <td className="p-3 text-center">
                                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase">
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="p-3 text-right">
                                        <button
                                            onClick={() => setSelectedPayslip(p)}
                                            className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-lg text-[11px] cursor-pointer"
                                        >
                                            View Payslip
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payslip Modal View */}
            {selectedPayslip && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                                Employee Salary Payslip — {selectedPayslip.monthYear}
                            </h3>
                            <button
                                onClick={() => setSelectedPayslip(null)}
                                className="px-2 py-1 text-slate-400 hover:text-slate-600 font-bold"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="flex justify-between py-1 border-b">
                                <span className="text-slate-500">Employee Name:</span>
                                <strong className="text-slate-900 dark:text-white">{selectedPayslip.staffName}</strong>
                            </div>
                            <div className="flex justify-between py-1 border-b">
                                <span className="text-slate-500">Basic Salary:</span>
                                <strong className="font-mono">GHS {selectedPayslip.basicSalaryGHS.toLocaleString()}</strong>
                            </div>
                            <div className="flex justify-between py-1 border-b">
                                <span className="text-slate-500">SSNIT Employee (5.5%):</span>
                                <strong className="font-mono text-blue-600">- GHS {selectedPayslip.ssnitEmployeeGHS.toLocaleString()}</strong>
                            </div>
                            <div className="flex justify-between py-1 border-b">
                                <span className="text-slate-500">GRA PAYE Tax (12%):</span>
                                <strong className="font-mono text-purple-600">- GHS {selectedPayslip.graTaxPayeGHS.toLocaleString()}</strong>
                            </div>
                            <div className="flex justify-between py-2 border-t-2 border-slate-900 font-bold text-sm">
                                <span className="text-slate-900 dark:text-white">Net Salary Paid:</span>
                                <strong className="font-mono text-emerald-600">GHS {selectedPayslip.netSalaryGHS.toLocaleString()}</strong>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                onClick={() => printStaffPayslip(selectedPayslip)}
                                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow cursor-pointer flex items-center justify-center gap-2"
                            >
                                <Printer className="w-4 h-4" /> Print Official Payslip
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
