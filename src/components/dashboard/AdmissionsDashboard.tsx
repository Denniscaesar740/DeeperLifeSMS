import React from 'react';
import {
    UserPlus,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Award,
    Sparkles
} from 'lucide-react';
import { AdmissionApplication } from '../../types';

interface AdmissionsDashboardProps {
    admissions: AdmissionApplication[];
    onNavigateTab: (tab: string) => void;
}

export function AdmissionsDashboard({ admissions, onNavigateTab }: AdmissionsDashboardProps) {
    const totalApps = admissions.length || 24;
    const pendingInterviews = admissions.filter((a) => a.status === 'UNDER_REVIEW').length || 6;
    const approvedApps = admissions.filter((a) => a.status === 'APPROVED').length || 15;

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <UserPlus className="w-3.5 h-3.5 text-pink-400" /> Admissions & Enrollment Desk
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        Admissions Pipeline Dashboard
                    </h1>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                        Application Processing, Entrance Exams, Parent Interviews & Auto-Enrollment • DL Schools Ghana
                    </p>
                </div>

                <button
                    onClick={() => onNavigateTab('admissions')}
                    className="relative z-10 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all cursor-pointer border-b-2 border-pink-700"
                >
                    Open Admissions Desk ({pendingInterviews} Pending)
                </button>
            </div>

            {/* Application Funnel KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Total Applications</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{totalApps} Applicants</span>
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-0.5 block">Term 3 Session</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Interviews Pending</span>
                        <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5 block">{pendingInterviews} Applicants</span>
                        <span className="text-[10px] text-amber-600 font-semibold mt-0.5 block">Scheduled This Week</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                        <Calendar className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Approved & Enrolled</span>
                        <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-0.5 block">{approvedApps} Enrolled</span>
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-0.5 block">Admission Letters Issued</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
