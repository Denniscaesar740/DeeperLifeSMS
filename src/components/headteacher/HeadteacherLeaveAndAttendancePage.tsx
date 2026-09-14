import React, { useState } from 'react';
import {
    Users,
    UserCheck,
    Clock,
    FileSpreadsheet,
    CheckCircle2,
    XCircle,
    Calendar,
    Check,
    X,
    Filter,
    Shield,
    FileText,
    TrendingUp
} from 'lucide-react';
import { Student, User } from '../../types';
import { useModal } from '../../context/ModalContext';
import { exportToCSV } from '../../utils/exportUtils';

interface HeadteacherLeaveAndAttendancePageProps {
    currentUser?: User;
    students?: Student[];
}

export function HeadteacherLeaveAndAttendancePage({
    currentUser,
    students = [],
}: HeadteacherLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();
    const [activeTab, setActiveTab] = useState<'overview' | 'staff_leave_queue' | 'student_leave_oversight'>('overview');

    // Class attendance breakdown mock data
    const classBreakdown = [
        { classStream: 'JHS 3 Gold', teacher: 'Mr. Emmanuel Boakye', enrolled: 38, present: 37, absent: 1, rate: '97.4%' },
        { classStream: 'JHS 2 Diamond', teacher: 'Mrs. Grace Mensah', enrolled: 42, present: 40, absent: 2, rate: '95.2%' },
        { classStream: 'JHS 1 Ruby', teacher: 'Mr. Kofi Asare', enrolled: 36, present: 35, absent: 1, rate: '97.2%' },
        { classStream: 'Primary 6 Emerald', teacher: 'Ms. Patience Dogbe', enrolled: 40, present: 38, absent: 2, rate: '95.0%' },
        { classStream: 'Primary 5 Sapphire', teacher: 'Mr. Samuel Osei', enrolled: 35, present: 33, absent: 2, rate: '94.3%' },
        { classStream: 'Primary 4 Topaz', teacher: 'Mrs. Hannah Appiah', enrolled: 34, present: 34, absent: 0, rate: '100.0%' },
    ];

    // Staff leave requests pending Headmaster approval
    const [staffLeaveRequests, setStaffLeaveRequests] = useState<any[]>([
        {
            id: 'TL-2026-012',
            staffName: 'Mr. Emmanuel Boakye',
            role: 'JHS 3 Class Teacher',
            leaveType: 'Annual Casual Leave',
            startDate: '2026-09-20',
            endDate: '2026-09-22',
            reason: 'Attending WAEC Examiner Workshop in Accra',
            status: 'PENDING',
            submittedDate: '2026-09-01'
        },
        {
            id: 'TL-2026-009',
            staffName: 'Mrs. Grace Mensah',
            role: 'Science Teacher',
            leaveType: 'Medical Sick Leave',
            startDate: '2026-08-10',
            endDate: '2026-08-12',
            reason: 'Doctor Checkup at KBTH Hospital',
            status: 'APPROVED',
            approvedBy: currentUser?.fullName || 'Dr. Kwabena Frimpong (Headmaster)',
            submittedDate: '2026-08-01'
        }
    ]);

    // Student Leave Requests across school
    const [studentLeaves] = useState<any[]>([
        {
            id: 'LEV-2026-081',
            studentName: 'Ezekiel Owusu',
            classStream: 'JHS 1 Gold',
            parentName: 'Mr. Owusu Dennis Asare',
            reason: 'Medical Appointment',
            startDate: '2026-08-10',
            endDate: '2026-08-11',
            status: 'APPROVED'
        },
        {
            id: 'LEV-2026-042',
            studentName: 'Abena Mensah',
            classStream: 'JHS 2 Diamond',
            parentName: 'Mrs. Akosua Mensah',
            reason: 'Family Event',
            startDate: '2026-08-15',
            endDate: '2026-08-16',
            status: 'APPROVED'
        }
    ]);

    const handleApproveStaffLeave = (id: string) => {
        setStaffLeaveRequests(prev => prev.map(r => r.id === id ? {
            ...r,
            status: 'APPROVED',
            approvedBy: currentUser?.fullName || 'Dr. Kwabena Frimpong (Headmaster)'
        } : r));
        showAlert({
            title: 'Staff Leave Approved',
            message: `Staff leave application ${id} has been officially approved by the Headmaster.`,
            variant: 'success'
        });
    };

    const handleRejectStaffLeave = (id: string) => {
        setStaffLeaveRequests(prev => prev.map(r => r.id === id ? {
            ...r,
            status: 'REJECTED',
            approvedBy: currentUser?.fullName || 'Dr. Kwabena Frimpong (Headmaster)'
        } : r));
        showAlert({
            title: 'Staff Leave Declined',
            message: `Staff leave application ${id} has been rejected. Staff member notified.`,
            variant: 'warning'
        });
    };

    const handleExportSummaryCSV = () => {
        const headers = ['Class Stream', 'Class Teacher', 'Enrolled Students', 'Present Today', 'Absent Today', 'Attendance Rate'];
        const rows = classBreakdown.map(c => [
            c.classStream,
            c.teacher,
            c.enrolled,
            c.present,
            c.absent,
            c.rate
        ]);
        exportToCSV('Headteacher_School_Attendance_Report', headers, rows);
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                            Headteacher Supervision
                        </span>
                        <span className="text-xs text-emerald-300 font-mono">
                            Executive Oversight: {currentUser?.fullName || 'Dr. Kwabena Frimpong'}
                        </span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        Attendance Oversight & Staff Leave Desk
                    </h1>
                    <p className="text-xs text-emerald-100 mt-0.5">
                        School-wide student attendance analytics, class register verification, and staff leave approvals
                    </p>
                </div>

                <button
                    onClick={handleExportSummaryCSV}
                    className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg flex items-center gap-2 transition-all cursor-pointer border border-amber-300"
                >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-950" /> Export Attendance Summary CSV
                </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm gap-2 text-xs font-bold">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`flex-1 py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'overview'
                            ? 'bg-emerald-800 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                >
                    <TrendingUp className="w-4 h-4" /> School Attendance Analytics
                </button>
                <button
                    onClick={() => setActiveTab('staff_leave_queue')}
                    className={`flex-1 py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'staff_leave_queue'
                            ? 'bg-emerald-800 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                >
                    <FileText className="w-4 h-4" /> Staff Leave Approvals Desk ({staffLeaveRequests.filter(r => r.status === 'PENDING').length})
                </button>
                <button
                    onClick={() => setActiveTab('student_leave_oversight')}
                    className={`flex-1 py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'student_leave_oversight'
                            ? 'bg-emerald-800 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                >
                    <Users className="w-4 h-4" /> Student Absence Register Oversight
                </button>
            </div>

            {/* TAB 1: SCHOOL ATTENDANCE ANALYTICS */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Executive KPI Stat Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                            <span className="text-slate-400 font-bold text-[10px] uppercase">Total Student Body</span>
                            <strong className="text-xl font-black font-mono text-slate-900 dark:text-white block">225 Students</strong>
                        </div>
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm space-y-1">
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase">Present Today</span>
                            <strong className="text-xl font-black font-mono text-emerald-800 dark:text-emerald-300 block">217 (96.4%)</strong>
                        </div>
                        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-800 shadow-sm space-y-1">
                            <span className="text-rose-700 dark:text-rose-400 font-bold text-[10px] uppercase">Absent Today</span>
                            <strong className="text-xl font-black font-mono text-rose-800 dark:text-rose-300 block">8 Students</strong>
                        </div>
                        <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800 shadow-sm space-y-1">
                            <span className="text-sky-700 dark:text-sky-400 font-bold text-[10px] uppercase">Staff On Duty</span>
                            <strong className="text-xl font-black font-mono text-sky-800 dark:text-sky-300 block">32 / 34 Staff</strong>
                        </div>
                    </div>

                    {/* Class-by-Class Attendance Breakdown Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                            <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                                Campus Class Stream Attendance Register Summary
                            </h3>
                            <span className="text-slate-500 font-mono text-xs">Today's Date: {new Date().toISOString().split('T')[0]}</span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left font-sans">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px]">
                                        <th className="p-3">Class Stream</th>
                                        <th className="p-3">Assigned Class Teacher</th>
                                        <th className="p-3 font-mono text-center">Enrolled</th>
                                        <th className="p-3 font-mono text-center">Present</th>
                                        <th className="p-3 font-mono text-center">Absent</th>
                                        <th className="p-3 font-mono text-center">Attendance Rate</th>
                                        <th className="p-3 text-right">Verification</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {classBreakdown.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                            <td className="p-3 font-bold text-slate-900 dark:text-white">{item.classStream}</td>
                                            <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">{item.teacher}</td>
                                            <td className="p-3 font-mono font-bold text-center text-slate-800 dark:text-slate-200">{item.enrolled}</td>
                                            <td className="p-3 font-mono font-bold text-center text-emerald-600 dark:text-emerald-400">{item.present}</td>
                                            <td className="p-3 font-mono font-bold text-center text-rose-600 dark:text-rose-400">{item.absent}</td>
                                            <td className="p-3 font-mono font-black text-center text-emerald-700 dark:text-emerald-300">{item.rate}</td>
                                            <td className="p-3 text-right">
                                                <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black rounded-lg text-[10px]">
                                                    ✓ REGISTER VERIFIED
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: STAFF LEAVE APPROVALS QUEUE */}
            {activeTab === 'staff_leave_queue' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                    <div>
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                            Staff Leave Request Applications (Headmaster Approvals)
                        </h3>
                        <p className="text-slate-500">Review teacher leave applications, check lesson substitution plans, and approve/decline</p>
                    </div>

                    <div className="space-y-4">
                        {staffLeaveRequests.map((req) => (
                            <div key={req.id} className="p-5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <strong className="font-mono font-black text-slate-900 dark:text-white text-sm">{req.id}</strong>
                                        <span className="text-slate-400 font-mono text-[11px]">Submitted {req.submittedDate}</span>
                                    </div>

                                    <span className={`px-3 py-1 rounded-full font-black text-[10px] uppercase ${req.status === 'APPROVED'
                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                            : req.status === 'REJECTED'
                                                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                                : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                                        }`}>
                                        {req.status === 'APPROVED' ? '✓ APPROVED' : req.status === 'REJECTED' ? '✕ REJECTED' : '⏳ PENDING REVIEW'}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div>
                                        <span className="text-slate-400 font-bold text-[10px] block">STAFF MEMBER</span>
                                        <strong className="text-slate-900 dark:text-white text-sm">{req.staffName}</strong>
                                        <span className="text-slate-500 block text-[11px]">{req.role}</span>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 font-bold text-[10px] block">LEAVE CATEGORY</span>
                                        <strong className="text-emerald-700 dark:text-emerald-400">{req.leaveType}</strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 font-bold text-[10px] block">PROPOSED DATES</span>
                                        <strong className="font-mono text-slate-900 dark:text-white">{req.startDate} to {req.endDate}</strong>
                                    </div>
                                </div>

                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">Reason / Description:</span>
                                    <p className="text-slate-600 dark:text-slate-400 italic">"{req.reason}"</p>
                                </div>

                                {req.status === 'PENDING' ? (
                                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                                        <button
                                            onClick={() => handleRejectStaffLeave(req.id)}
                                            className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                                        >
                                            <X className="w-4 h-4" /> Decline Leave Request
                                        </button>
                                        <button
                                            onClick={() => handleApproveStaffLeave(req.id)}
                                            className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer shadow"
                                        >
                                            <Check className="w-4 h-4 text-amber-300" /> Approve Staff Leave
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-right text-[11px] font-bold text-slate-500">
                                        Authorized by: {req.approvedBy}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 3: STUDENT LEAVE OVERSIGHT */}
            {activeTab === 'student_leave_oversight' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        Student Absence Leave Applications Master Oversight
                    </h3>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left font-sans">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px]">
                                    <th className="p-3">Leave ID</th>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3">Class Stream</th>
                                    <th className="p-3">Parent Name</th>
                                    <th className="p-3">Leave Category</th>
                                    <th className="p-3">Dates</th>
                                    <th className="p-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {studentLeaves.map((sl) => (
                                    <tr key={sl.id}>
                                        <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{sl.id}</td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{sl.studentName}</td>
                                        <td className="p-3 text-slate-700 dark:text-slate-300">{sl.classStream}</td>
                                        <td className="p-3 text-slate-600 dark:text-slate-400">{sl.parentName}</td>
                                        <td className="p-3 text-slate-700 dark:text-slate-300">{sl.reason}</td>
                                        <td className="p-3 font-mono text-emerald-700 dark:text-emerald-400">{sl.startDate} to {sl.endDate}</td>
                                        <td className="p-3 text-center">
                                            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-black rounded-full text-[10px]">
                                                {sl.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
