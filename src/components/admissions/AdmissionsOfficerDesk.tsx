import React, { useState } from 'react';
import {
    UserPlus,
    Search,
    CheckCircle,
    XCircle,
    Clock,
    Calendar,
    FileText,
    Check,
    ArrowRight,
    Users,
    Sparkles,
    Filter,
    Printer
} from 'lucide-react';
import { AdmissionApplication, EducationLevel, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';

interface AdmissionsOfficerDeskProps {
    admissions: AdmissionApplication[];
    branches: Branch[];
    onApproveApplication: (appId: string) => void;
    onRejectApplication: (appId: string) => void;
    onScheduleInterview: (appId: string, dateStr: string) => void;
    onSubmitNewApplication: (app: AdmissionApplication) => void;
}

export const AdmissionsOfficerDesk: React.FC<AdmissionsOfficerDeskProps> = ({
    admissions,
    branches,
    onApproveApplication,
    onRejectApplication,
    onScheduleInterview,
    onSubmitNewApplication,
}) => {
    const { showAlert, showConfirm } = useModal();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    const filtered = admissions.filter((a) => {
        const matchesSearch =
            a.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.applicationNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.parentName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const pendingCount = admissions.filter(a => a.status === 'SUBMITTED').length;
    const interviewCount = admissions.filter(a => a.status === 'INTERVIEW_SCHEDULED').length;
    const approvedCount = admissions.filter(a => a.status === 'APPROVED').length;

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header Banner */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-bold text-[10px] uppercase tracking-wider">
                            Admissions Officer Desk
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Enrolment & Testing Center</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <UserPlus className="w-6 h-6 text-purple-600" />
                        Student Admissions & Entrance Assessment Portal
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Manage prospective student applications, schedule entrance interviews, and process admissions approvals.
                    </p>
                </div>
            </div>

            {/* KPI Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center font-bold text-lg">
                        {pendingCount}
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-slate-500 block">Pending Applications</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Awaiting Assessment</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center font-bold text-lg">
                        {interviewCount}
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-slate-500 block">Scheduled Tests</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Entrance Interviews</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center font-bold text-lg">
                        {approvedCount}
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-slate-500 block">Enrolled Students</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Admissions Cleared</span>
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        placeholder="Search applicant name, reference number, or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                >
                    <option value="ALL">All Application Statuses</option>
                    <option value="SUBMITTED">Submitted Applications</option>
                    <option value="INTERVIEW_SCHEDULED">Interview Test Scheduled</option>
                    <option value="APPROVED">Approved & Enrolled</option>
                    <option value="REJECTED">Rejected Applications</option>
                </select>
            </div>

            {/* Application Desk Roster */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-600" />
                        Applicant Directory ({filtered.length} Applications)
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-3">Reference No</th>
                                <th className="p-3">Applicant Name</th>
                                <th className="p-3">Grade Level</th>
                                <th className="p-3">Campus Branch</th>
                                <th className="p-3">Guardian Details</th>
                                <th className="p-3 text-center">Status</th>
                                <th className="p-3 text-right">Officer Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                                        No applicant records found for the selected filter.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((app) => (
                                    <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="p-3 font-mono font-bold text-purple-700 dark:text-purple-400">
                                            {app.applicationNo}
                                        </td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                                            {app.applicantName}
                                        </td>
                                        <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                                            {app.intendedLevel}
                                        </td>
                                        <td className="p-3 text-slate-600 dark:text-slate-400">
                                            {app.branchName}
                                        </td>
                                        <td className="p-3">
                                            <span className="font-bold text-slate-900 dark:text-white block">{app.parentName}</span>
                                            <span className="text-[10px] text-slate-500">{app.parentPhone}</span>
                                        </td>
                                        <td className="p-3 text-center">
                                            <span className={`px-2.5 py-1 font-mono font-bold text-[10px] rounded-full uppercase ${app.status === 'APPROVED'
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                    : app.status === 'INTERVIEW_SCHEDULED'
                                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                        : app.status === 'REJECTED'
                                                            ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                                }`}>
                                                {app.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {app.status !== 'APPROVED' && (
                                                    <button
                                                        onClick={() => onApproveApplication(app.id)}
                                                        className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                                                    >
                                                        Enroll
                                                    </button>
                                                )}
                                                {app.status === 'SUBMITTED' && (
                                                    <button
                                                        onClick={() => onScheduleInterview(app.id, new Date().toISOString().split('T')[0])}
                                                        className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                                                    >
                                                        Schedule Test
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
        </div>
    );
};
