import React, { useState } from 'react';
import {
    Building2,
    Users,
    UserCheck,
    Clock,
    FileSpreadsheet,
    CheckCircle2,
    Calendar,
    Check,
    X,
    FileText
} from 'lucide-react';
import { Student, User, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';
import { exportToCSV } from '../../utils/exportUtils';

interface BranchAdminLeaveAndAttendancePageProps {
    currentUser?: User;
    branches?: Branch[];
    students?: Student[];
}

export function BranchAdminLeaveAndAttendancePage({
    currentUser,
    branches = [],
    students = [],
}: BranchAdminLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();
    const [activeTab, setActiveTab] = useState<'attendance' | 'staff_leaves'>('attendance');

    const branchName = currentUser?.branchName || 'Accra Central Campus';

    // Mock Branch Staff Attendance List
    const [staffList] = useState([
        { id: 'STF-101', name: 'Mr. Emmanuel Boakye', role: 'Senior Teacher', clockIn: '07:15 AM', status: 'PRESENT' },
        { id: 'STF-102', name: 'Mrs. Grace Mensah', role: 'Science HOD', clockIn: '07:22 AM', status: 'PRESENT' },
        { id: 'STF-103', name: 'Mr. Kofi Asare', role: 'Math Teacher', clockIn: '07:45 AM', status: 'LATE' },
        { id: 'STF-104', name: 'Ms. Patience Dogbe', role: 'French Teacher', clockIn: '—', status: 'ON_LEAVE' },
    ]);

    const handleExportBranchAttendance = () => {
        const headers = ['Staff ID', 'Staff Full Name', 'Role / Department', 'Clock-In Time', 'Attendance Status'];
        const rows = staffList.map(s => [s.id, s.name, s.role, s.clockIn, s.status]);
        exportToCSV(`Branch_Staff_Attendance_${branchName.replace(/\s+/g, '_')}`, headers, rows);
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-sky-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-sky-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> Branch Operations
                        </span>
                        <span className="text-xs text-sky-200 font-mono">Campus: {branchName}</span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        Branch Attendance & Staff Leave Desk
                    </h1>
                    <p className="text-xs text-sky-100 mt-0.5">
                        Campus personnel attendance tracking, clock-in verification, and leave compliance management
                    </p>
                </div>

                <button
                    onClick={handleExportBranchAttendance}
                    className="px-4 py-2.5 bg-sky-400 hover:bg-sky-500 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg flex items-center gap-2 transition-all cursor-pointer border border-sky-300"
                >
                    <FileSpreadsheet className="w-4 h-4 text-slate-950" /> Export Campus Attendance CSV
                </button>
            </div>

            {/* Navigation Bar */}
            <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm gap-2 text-xs font-bold">
                <button
                    onClick={() => setActiveTab('attendance')}
                    className={`flex-1 py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'attendance'
                            ? 'bg-sky-800 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                >
                    <UserCheck className="w-4 h-4" /> Campus Staff Daily Attendance
                </button>
                <button
                    onClick={() => setActiveTab('staff_leaves')}
                    className={`flex-1 py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'staff_leaves'
                            ? 'bg-sky-800 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                >
                    <FileText className="w-4 h-4" /> Campus Staff Leave Register
                </button>
            </div>

            {/* Attendance View */}
            {activeTab === 'attendance' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs space-y-4">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                        <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                            {branchName} — Staff Daily Attendance Log
                        </h3>
                        <span className="text-slate-500 font-mono text-xs">Date: {new Date().toISOString().split('T')[0]}</span>
                    </div>

                    <div className="overflow-x-auto p-4 pt-0">
                        <table className="w-full text-left font-sans">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px]">
                                    <th className="p-3">Staff ID</th>
                                    <th className="p-3">Staff Member</th>
                                    <th className="p-3">Designation</th>
                                    <th className="p-3 font-mono text-center">Clock In Time</th>
                                    <th className="p-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {staffList.map((stf) => (
                                    <tr key={stf.id}>
                                        <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{stf.id}</td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{stf.name}</td>
                                        <td className="p-3 text-slate-700 dark:text-slate-300">{stf.role}</td>
                                        <td className="p-3 font-mono font-bold text-center text-slate-900 dark:text-white">{stf.clockIn}</td>
                                        <td className="p-3 text-center">
                                            <span className={`px-3 py-1 rounded-full font-black text-[10px] uppercase ${stf.status === 'PRESENT'
                                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                    : stf.status === 'LATE'
                                                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                                        : 'bg-sky-100 text-sky-800 border border-sky-300'
                                                }`}>
                                                {stf.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'staff_leaves' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        {branchName} — Staff Leave Register
                    </h3>
                    <p className="text-slate-500">Record of approved staff absences and leave entitlements for campus personnel</p>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center">
                            <div>
                                <strong className="text-slate-900 dark:text-white block font-bold text-sm">Ms. Patience Dogbe (French Teacher)</strong>
                                <span className="text-slate-500 text-xs">Approved Study / Exam Leave • 2026-08-05 to 2026-08-15</span>
                            </div>
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">
                                ACTIVE LEAVE
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
