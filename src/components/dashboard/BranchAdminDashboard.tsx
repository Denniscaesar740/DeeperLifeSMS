import React from 'react';
import {
    Building2,
    Users,
    UserCheck,
    Home,
    AlertCircle,
    TrendingUp,
    CheckCircle2,
    Calendar,
    Clock
} from 'lucide-react';
import { Branch, Student } from '../../types';

interface BranchAdminDashboardProps {
    branches: Branch[];
    students: Student[];
    onNavigateTab: (tab: string) => void;
}

export function BranchAdminDashboard({ branches, students, onNavigateTab }: BranchAdminDashboardProps) {
    const campus = branches[0] || { name: 'Your Campus', capacity: 0 };
    const studentCount = students.length;
    const capacity = (campus as any).capacity || 0;
    const utilPercent = capacity > 0 ? Math.round((studentCount / capacity) * 100) : 0;

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Campus Header */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <Building2 className="w-3.5 h-3.5 text-pink-400" /> Campus Branch Administrator Portal
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        {campus.name} Operations Dashboard
                    </h1>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                        Managing Campus Infrastructure, Staff Directory, Student Admissions & Branch Health • DL Schools Ghana
                    </p>
                </div>

                <button
                    onClick={() => onNavigateTab('operations')}
                    className="relative z-10 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all cursor-pointer border-b-2 border-pink-700"
                >
                    Manage Campus Facilities & Maintenance
                </button>
            </div>

            {/* Campus KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Campus Enrolled Pupils</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{studentCount}{capacity > 0 ? ` / ${capacity}` : ''}</span>
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-0.5 block">{capacity > 0 ? `${utilPercent}% Capacity Utilization` : 'Enrolled in campus'}</span>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Active Campus Staff</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">0 Teachers</span>
                        <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">Syncing with HR directory</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <UserCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Facility Requisitions</span>
                        <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5 block">0 Pending</span>
                        <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">No open maintenance tickets</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                        <Home className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Term Fee Revenue</span>
                        <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-0.5 block">GHS 0.00</span>
                        <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">{campus.name} Ledger</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
