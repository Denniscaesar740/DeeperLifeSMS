import React, { useState } from 'react';
import {
    Clock,
    Calendar,
    Send,
    CheckCircle2,
    XCircle,
    FileSpreadsheet,
    UserCheck,
    FileText
} from 'lucide-react';
import { User } from '../../types';
import { useModal } from '../../context/ModalContext';

interface StaffPersonalLeaveAndAttendancePageProps {
    currentUser?: User;
}

export function StaffPersonalLeaveAndAttendancePage({
    currentUser,
}: StaffPersonalLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();
    const [isClockedIn, setIsClockedIn] = useState(false);
    const [clockInTime, setClockInTime] = useState<string | null>(null);

    const [leaveRequests, setLeaveRequests] = useState<any[]>([
        {
            id: 'SL-2026-004',
            leaveType: 'Annual Vacation Leave',
            startDate: '2026-10-01',
            endDate: '2026-10-10',
            days: 10,
            reason: 'Annual family holiday leave entitlement',
            status: 'APPROVED',
            approvedBy: 'HR Director / Super Admin',
            submittedDate: '2026-09-01'
        }
    ]);

    const [leaveType, setLeaveType] = useState('Annual Leave');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');

    const handleClockToggle = () => {
        if (!isClockedIn) {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setIsClockedIn(true);
            setClockInTime(timeStr);
            showAlert({
                title: 'Staff Clock-In Verified',
                message: `Attendance recorded at ${timeStr}. Enjoy your work day!`,
                variant: 'success'
            });
        } else {
            setIsClockedIn(false);
            setClockInTime(null);
            showAlert({
                title: 'Staff Clock-Out Recorded',
                message: `Duty shift ended. Have a great evening!`,
                variant: 'info'
            });
        }
    };

    const handleApplyLeave = (e: React.FormEvent) => {
        e.preventDefault();
        const created = {
            id: `SL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            leaveType,
            startDate,
            endDate,
            days: 5,
            reason,
            status: 'PENDING',
            approvedBy: 'HR Management',
            submittedDate: new Date().toISOString().split('T')[0]
        };
        setLeaveRequests([created, ...leaveRequests]);
        setReason('');
        showAlert({
            title: 'Leave Request Submitted',
            message: `Your ${leaveType} application (${created.id}) was sent to HR for signoff.`,
            variant: 'success'
        });
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                            Staff Self-Service Desk
                        </span>
                        <span className="text-xs text-emerald-300 font-mono">
                            User: {currentUser?.fullName || 'Staff Member'} ({currentUser?.role})
                        </span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        My Personal Staff Attendance & Leave Desk
                    </h1>
                    <p className="text-xs text-emerald-100 mt-0.5">
                        Clock in to duty, monitor monthly attendance history, and manage personal leave entitlements
                    </p>
                </div>

                <button
                    onClick={handleClockToggle}
                    className={`px-4 py-2.5 rounded-2xl font-extrabold text-xs shadow-lg flex items-center gap-2 transition-all cursor-pointer ${isClockedIn
                            ? 'bg-rose-600 hover:bg-rose-700 text-white border border-rose-400'
                            : 'bg-amber-400 hover:bg-amber-500 text-slate-950 border border-amber-300'
                        }`}
                >
                    <Clock className="w-4 h-4" />
                    {isClockedIn ? `Clock Out (In since ${clockInTime})` : 'Clock In to Duty'}
                </button>
            </div>

            {/* Leave Entitlement KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <span className="text-slate-400 font-bold text-[10px] uppercase">Annual Leave Allocation</span>
                    <strong className="text-xl font-black font-mono text-slate-900 dark:text-white block">21 Days / Year</strong>
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm space-y-1">
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase">Leave Balance Remaining</span>
                    <strong className="text-xl font-black font-mono text-emerald-800 dark:text-emerald-300 block">11 Days</strong>
                </div>
                <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800 shadow-sm space-y-1">
                    <span className="text-sky-700 dark:text-sky-400 font-bold text-[10px] uppercase">Sick Leave Entitlement</span>
                    <strong className="text-xl font-black font-mono text-sky-800 dark:text-sky-300 block">10 Days</strong>
                </div>
                <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800 shadow-sm space-y-1">
                    <span className="text-amber-700 dark:text-amber-400 font-bold text-[10px] uppercase">Attendance Score</span>
                    <strong className="text-xl font-black font-mono text-amber-800 dark:text-amber-300 block">98.5% Perfect</strong>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                {/* Left Column: Apply for Leave Form */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        Submit Staff Leave Application
                    </h3>

                    <form onSubmit={handleApplyLeave} className="space-y-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Leave Category *</label>
                            <select
                                value={leaveType}
                                onChange={(e) => setLeaveType(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-bold"
                            >
                                <option value="Annual Leave">Annual Vacation Leave</option>
                                <option value="Casual Leave">Casual / Emergency Leave</option>
                                <option value="Medical Sick Leave">Medical / Sick Leave</option>
                                <option value="Study / Exam Leave">Study / Exam Leave</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Start Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white font-bold"
                                />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">End Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white font-bold"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reason / Justification</label>
                            <textarea
                                rows={3}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Explain reason for leave request..."
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-2xl shadow-lg border-b-2 border-emerald-950 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Send className="w-4 h-4 text-amber-300" /> Submit Leave Application
                        </button>
                    </form>
                </div>

                {/* Right Column: Leave History Ledger */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        My Leave Applications History
                    </h3>

                    <div className="space-y-3">
                        {leaveRequests.map((lr) => (
                            <div key={lr.id} className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-center">
                                    <strong className="font-mono font-black text-slate-900 dark:text-white text-xs">{lr.id}</strong>
                                    <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] uppercase ${lr.status === 'APPROVED'
                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                                        }`}>
                                        {lr.status}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{lr.leaveType}</span>
                                    <span className="font-mono text-emerald-700 dark:text-emerald-400">{lr.startDate} to {lr.endDate}</span>
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">"{lr.reason}"</p>
                                <span className="text-[10px] text-slate-400 block text-right font-mono">Approver: {lr.approvedBy}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
