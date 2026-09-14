import React, { useState } from 'react';
import {
    ShieldAlert,
    Building2,
    Users,
    UserCheck,
    Clock,
    FileSpreadsheet,
    CheckCircle2,
    Calendar,
    FileText,
    TrendingUp
} from 'lucide-react';
import { Student, User, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';
import { exportToCSV } from '../../utils/exportUtils';

interface SuperAdminLeaveAndAttendancePageProps {
    currentUser?: User;
    branches?: Branch[];
    students?: Student[];
}

export function SuperAdminLeaveAndAttendancePage({
    currentUser,
    branches = [],
    students = [],
}: SuperAdminLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();
    const [selectedBranchFilter, setSelectedBranchFilter] = useState('ALL');

    // Campus-wide attendance comparison data
    const campusAttendanceStats = [
        { campus: 'Accra Central Campus (Dansoman)', enrolled: 225, presentToday: 217, rate: '96.4%', staffOnDuty: '32/34' },
        { campus: 'Kumasi Campus (Ahodwo)', enrolled: 180, presentToday: 174, rate: '96.7%', staffOnDuty: '28/28' },
        { campus: 'Takoradi Campus (Beach Road)', enrolled: 140, presentToday: 133, rate: '95.0%', staffOnDuty: '20/22' },
        { campus: 'Cape Coast Campus (Pedu)', enrolled: 120, presentToday: 116, rate: '96.7%', staffOnDuty: '18/18' },
    ];

    const handleExportGlobalAttendanceCSV = () => {
        const headers = ['Campus Network Branch', 'Total Enrolled Students', 'Present Today', 'Attendance Rate', 'Staff On Duty'];
        const rows = campusAttendanceStats.map(c => [c.campus, c.enrolled, c.presentToday, c.rate, c.staffOnDuty]);
        exportToCSV('SuperAdmin_Global_Attendance_Report', headers, rows);
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-purple-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" /> Multi-Campus Headquarters
                        </span>
                        <span className="text-xs text-purple-200 font-mono">Executive Council</span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        Global Institutional Attendance & Leave Center
                    </h1>
                    <p className="text-xs text-purple-100 mt-0.5">
                        Consolidated attendance oversight across all 4 campuses in Ghana & staff leave governance
                    </p>
                </div>

                <button
                    onClick={handleExportGlobalAttendanceCSV}
                    className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg flex items-center gap-2 transition-all cursor-pointer border border-amber-300"
                >
                    <FileSpreadsheet className="w-4 h-4 text-slate-950" /> Export Global Attendance CSV
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <span className="text-slate-400 font-bold text-[10px] uppercase">Total Institutional Enrollment</span>
                    <strong className="text-xl font-black font-mono text-slate-900 dark:text-white block">665 Students</strong>
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm space-y-1">
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase">Global Attendance Rate</span>
                    <strong className="text-xl font-black font-mono text-emerald-800 dark:text-emerald-300 block">96.2%</strong>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-800 shadow-sm space-y-1">
                    <span className="text-purple-700 dark:text-purple-400 font-bold text-[10px] uppercase">Network Campuses</span>
                    <strong className="text-xl font-black font-mono text-purple-800 dark:text-purple-300 block">4 Active Campuses</strong>
                </div>
                <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800 shadow-sm space-y-1">
                    <span className="text-sky-700 dark:text-sky-400 font-bold text-[10px] uppercase">Total Network Staff</span>
                    <strong className="text-xl font-black font-mono text-sky-800 dark:text-sky-300 block">102 On Duty</strong>
                </div>
            </div>

            {/* Campus Comparison Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                    <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                        Multi-Campus Attendance & Staffing Benchmark Ledger
                    </h3>
                    <span className="text-slate-500 font-mono text-xs">Sync Status: Real-time</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px]">
                                <th className="p-3">Campus Branch</th>
                                <th className="p-3 font-mono text-center">Enrolled Students</th>
                                <th className="p-3 font-mono text-center">Present Today</th>
                                <th className="p-3 font-mono text-center">Attendance Rate</th>
                                <th className="p-3 font-mono text-center">Staff On Duty</th>
                                <th className="p-3 text-right">Operational Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {campusAttendanceStats.map((c, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-purple-600" /> {c.campus}
                                    </td>
                                    <td className="p-3 font-mono font-bold text-center text-slate-800 dark:text-slate-200">{c.enrolled}</td>
                                    <td className="p-3 font-mono font-bold text-center text-emerald-600 dark:text-emerald-400">{c.presentToday}</td>
                                    <td className="p-3 font-mono font-black text-center text-purple-700 dark:text-purple-300">{c.rate}</td>
                                    <td className="p-3 font-mono font-bold text-center text-slate-800 dark:text-slate-200">{c.staffOnDuty}</td>
                                    <td className="p-3 text-right">
                                        <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black rounded-lg text-[10px]">
                                            ✓ OPTIMAL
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
}
