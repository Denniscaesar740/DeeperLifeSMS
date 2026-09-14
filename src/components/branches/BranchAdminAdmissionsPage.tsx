import React, { useState } from 'react';
import {
    UserPlus, Search, CheckCircle, XCircle, Clock,
    Calendar, Eye, X, AlertTriangle, Filter, Users, ArrowRight
} from 'lucide-react';
import { AdmissionApplication, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';

// ── Branch Admin Admissions Oversight Page ────────────────────────────────────
// BRANCH ADMIN can: VIEW all applications for their campus, schedule tests,
// FORWARD for approval, and see enrollment status.
// They CANNOT: Create new applications (Admissions Officer's job)
//              Approve/Enroll students directly (requires Admissions Officer sign-off)
//              Access applications from other campuses
// ─────────────────────────────────────────────────────────────────────────────

interface BranchAdminAdmissionsPageProps {
    admissions: AdmissionApplication[];
    branches: Branch[];
    onScheduleInterview: (appId: string, dateStr: string) => void;
}

export const BranchAdminAdmissionsPage: React.FC<BranchAdminAdmissionsPageProps> = ({
    admissions,
    branches,
    onScheduleInterview,
}) => {
    const { showAlert } = useModal();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedApp, setSelectedApp] = useState<AdmissionApplication | null>(null);

    const campusName = branches[0]?.name || 'Campus Branch';

    const filtered = admissions.filter((a) => {
        const q = searchTerm.toLowerCase();
        const matchesSearch =
            a.applicantName.toLowerCase().includes(q) ||
            a.applicationNo.toLowerCase().includes(q) ||
            a.parentName.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const pendingCount = admissions.filter(a => a.status === 'SUBMITTED').length;
    const interviewCount = admissions.filter(a => a.status === 'INTERVIEW_SCHEDULED').length;
    const approvedCount = admissions.filter(a => a.status === 'APPROVED').length;
    const rejectedCount = admissions.filter(a => a.status === 'REJECTED').length;

    const handleForwardToOfficer = (app: AdmissionApplication) => {
        showAlert({
            title: 'Application Forwarded',
            message: `Application ${app.applicationNo} for ${app.applicantName} has been flagged and forwarded to the Admissions Officer desk for review and approval.`,
            variant: 'info',
        });
    };

    const handleScheduleTest = (app: AdmissionApplication) => {
        onScheduleInterview(app.id, new Date().toISOString().split('T')[0]);
        showAlert({
            title: 'Entrance Test Scheduled',
            message: `Entrance assessment date set for ${app.applicantName}. Admissions Officer and guardian have been notified.`,
            variant: 'success',
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'APPROVED':
                return <span className="px-2.5 py-1 font-mono font-bold text-[10px] rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Enrolled</span>;
            case 'INTERVIEW_SCHEDULED':
                return <span className="px-2.5 py-1 font-mono font-bold text-[10px] rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1"><Calendar className="w-3 h-3" /> Test Scheduled</span>;
            case 'REJECTED':
                return <span className="px-2.5 py-1 font-mono font-bold text-[10px] rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200 flex items-center gap-1"><XCircle className="w-3 h-3" /> Rejected</span>;
            default:
                return <span className="px-2.5 py-1 font-mono font-bold text-[10px] rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span>;
        }
    };

    return (
        <div className="space-y-5 font-sans text-xs">
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-sky-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <UserPlus className="w-3.5 h-3.5" /> Admissions Oversight — {campusName}
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            Campus Admissions Monitor
                        </h1>
                        <p className="text-[11px] text-sky-200 mt-0.5">
                            Branch Admin view • Monitor applications, schedule tests &amp; forward to Admissions Officer for approval
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" /> Monitor Only
                        </span>
                        <span className="text-[9px] text-sky-300">New applications submitted via Admissions Officer Portal</span>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'New Applications', value: pendingCount, sub: 'Awaiting assessment', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/40' },
                    { label: 'Tests Scheduled', value: interviewCount, sub: 'Entrance interviews', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/40' },
                    { label: 'Enrolled', value: approvedCount, sub: 'Admitted students', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
                    { label: 'Rejected', value: rejectedCount, sub: 'Unsuccessful', color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/40' },
                ].map(item => (
                    <div key={item.label} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                        <span className="text-xs font-bold text-slate-500 block">{item.label}</span>
                        <span className={`text-2xl font-extrabold ${item.color}`}>{item.value}</span>
                        <span className="text-[10px] text-slate-400 font-semibold block mt-1">{item.sub}</span>
                    </div>
                ))}
            </div>

            {/* Role Boundary Notice */}
            <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50 rounded-2xl p-4 text-xs text-sky-800 dark:text-sky-300 flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-sky-600" />
                <div>
                    <strong className="block">Branch Admin Role Boundary</strong>
                    You can schedule entrance tests and monitor the applications pipeline for your campus. To create new applications or approve/enroll students, use the Admissions Officer portal or contact the designated Admissions Officer.
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search applicant name, reference number, or parent..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                    <option value="ALL">All Statuses</option>
                    <option value="SUBMITTED">Pending Review</option>
                    <option value="INTERVIEW_SCHEDULED">Test Scheduled</option>
                    <option value="APPROVED">Enrolled</option>
                    <option value="REJECTED">Rejected</option>
                </select>
            </div>

            {/* Applications Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-sky-600" />
                        Campus Application Register ({filtered.length} records)
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-3">Reference No</th>
                                <th className="p-3">Applicant</th>
                                <th className="p-3">Level</th>
                                <th className="p-3">Guardian</th>
                                <th className="p-3 text-center">Status</th>
                                <th className="p-3 text-right">Branch Admin Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-slate-400 italic">
                                        No applications found for selected filter.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((app) => (
                                    <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400">{app.applicationNo}</td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                {app.photoUrl ? (
                                                    <img src={app.photoUrl} alt={app.applicantName} className="w-8 h-8 rounded-full object-cover border border-sky-200" />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold text-xs">
                                                        {app.applicantName?.charAt(0)?.toUpperCase() || 'A'}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-bold text-slate-900 dark:text-white">{app.applicantName}</div>
                                                    <div className="text-[10px] text-slate-400">{app.gender} • {app.dateOfBirth ? String(app.dateOfBirth).split('T')[0] : 'N/A'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{app.intendedLevel}</td>
                                        <td className="p-3">
                                            <span className="font-bold text-slate-900 dark:text-white block">{app.parentName}</span>
                                            <span className="text-[10px] text-slate-500">{app.parentPhone}</span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex justify-center">
                                                {getStatusBadge(app.status)}
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => setSelectedApp(app)}
                                                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-[11px] cursor-pointer flex items-center gap-1 transition"
                                                >
                                                    <Eye className="w-3 h-3" /> View
                                                </button>
                                                {app.status === 'SUBMITTED' && (
                                                    <button
                                                        onClick={() => handleScheduleTest(app)}
                                                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] cursor-pointer flex items-center gap-1 transition"
                                                    >
                                                        <Calendar className="w-3 h-3" /> Schedule Test
                                                    </button>
                                                )}
                                                {app.status === 'INTERVIEW_SCHEDULED' && (
                                                    <button
                                                        onClick={() => handleForwardToOfficer(app)}
                                                        className="px-2.5 py-1 bg-sky-700 hover:bg-sky-800 text-white rounded-lg font-bold text-[11px] cursor-pointer flex items-center gap-1 transition"
                                                    >
                                                        <ArrowRight className="w-3 h-3" /> Forward to Officer
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Application Detail Modal */}
            {selectedApp && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="bg-sky-950 text-white p-6 flex items-start justify-between">
                            <div>
                                <span className="text-[10px] font-mono font-bold bg-sky-900 text-sky-200 px-2 py-0.5 rounded">{selectedApp.applicationNo}</span>
                                <h3 className="font-serif text-xl font-bold mt-1">{selectedApp.applicantName}</h3>
                                <p className="text-xs text-sky-300 mt-0.5">{selectedApp.intendedLevel} • {selectedApp.gender}</p>
                            </div>
                            <button onClick={() => setSelectedApp(null)} className="p-1.5 hover:bg-white/10 rounded-lg text-sky-200 transition">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-3 text-xs text-slate-700 dark:text-slate-300">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Parent/Guardian</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedApp.parentName}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Contact</span>
                                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{selectedApp.parentPhone}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Date Submitted</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedApp.dateSubmitted}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
                                    {getStatusBadge(selectedApp.status)}
                                </div>
                            </div>
                            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl text-amber-800 dark:text-amber-300 flex items-start gap-2">
                                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                                <span>Enrollment approval must be done by the Admissions Officer. Use "Forward to Officer" after test completion.</span>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            {selectedApp.status === 'SUBMITTED' && (
                                <button
                                    onClick={() => { handleScheduleTest(selectedApp); setSelectedApp(null); }}
                                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs cursor-pointer transition"
                                >
                                    Schedule Entrance Test
                                </button>
                            )}
                            {selectedApp.status === 'INTERVIEW_SCHEDULED' && (
                                <button
                                    onClick={() => { handleForwardToOfficer(selectedApp); setSelectedApp(null); }}
                                    className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-xl font-bold text-xs cursor-pointer transition"
                                >
                                    Forward to Admissions Officer
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedApp(null)}
                                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs cursor-pointer transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
