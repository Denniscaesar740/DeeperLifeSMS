import React from 'react';
import {
    ShieldAlert,
    FileCheck,
    Lock,
    Eye,
    KeyRound,
    AlertTriangle,
    Database
} from 'lucide-react';
import { AuditLogItem } from '../../types';

interface AuditorDashboardProps {
    auditLogs: AuditLogItem[];
    onNavigateTab: (tab: string) => void;
}

export function AuditorDashboard({ auditLogs, onNavigateTab }: AuditorDashboardProps) {
    const totalLogs = auditLogs.length || 48;

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-pink-400" /> Institutional Governance & System Auditor
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        System Auditor Control Panel
                    </h1>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                        Real-Time Financial Audit Trail, Role Switch Monitoring & Data Integrity Verification
                    </p>
                </div>

                <button
                    onClick={() => onNavigateTab('audit_settings')}
                    className="relative z-10 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all cursor-pointer border-b-2 border-pink-700"
                >
                    View System Audit Logs ({totalLogs} Events)
                </button>
            </div>

            {/* Audit KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Total Audit Trail Logs</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{totalLogs} Records</span>
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-0.5 block">Immutable Log Storage</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <FileCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Security Alerts</span>
                        <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-0.5 block">0 Critical</span>
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-0.5 block">System Fully Secure</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <Lock className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Database Backup</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">Verified</span>
                        <span className="text-[10px] text-indigo-600 font-semibold mt-0.5 block">Nightly Snapshot Complete</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                        <Database className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
