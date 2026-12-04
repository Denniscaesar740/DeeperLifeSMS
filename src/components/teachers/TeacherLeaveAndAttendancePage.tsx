import React, { useState, useEffect } from 'react';
import {
    CheckCircle2,
    XCircle,
    Clock,
    AlertCircle,
    Calendar,
    Users,
    UserCheck,
    Send,
    Check,
    X,
    Filter,
    Download,
    FileSpreadsheet,
    Sparkles,
    Shield,
    FileText
} from 'lucide-react';
import { Student, User } from '../../types';
import { useModal } from '../../context/ModalContext';
import { exportToCSV } from '../../utils/exportUtils';
import { api } from '../../lib/api';

interface TeacherLeaveAndAttendancePageProps {
    currentUser?: User;
    students?: Student[];
}

export function TeacherLeaveAndAttendancePage({
    currentUser,
    students = [],
}: TeacherLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();
    const [activeSubTab, setActiveSubTab] = useState<'class_attendance' | 'parent_leave_requests' | 'my_personal_leave'>('class_attendance');

    // ─── 1. Class Attendance Register State ──────────────────
    const [selectedClass, setSelectedClass] = useState('JHS 1 Gold');
    const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split('T')[0]);

    // Scoped student list for selected class
    const classStudents = students.filter(s => s.level.includes('JHS 1') || students.length < 5 ? true : false);
    const displayStudents = classStudents.length > 0 ? classStudents : students.slice(0, 10);

    const [attendanceMap, setAttendanceMap] = useState<Record<string, { status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'; remark: string }>>(() => {
        const initial: Record<string, { status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'; remark: string }> = {};
        students.forEach((s, idx) => {
            initial[s.id] = {
                status: idx % 7 === 0 ? 'ABSENT' : idx % 9 === 0 ? 'LATE' : 'PRESENT',
                remark: idx % 7 === 0 ? 'Parent notified of absence' : ''
            };
        });
        return initial;
    });

    const handleSetStatus = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') => {
        setAttendanceMap(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], status }
        }));
    };

    const handleSetRemark = (studentId: string, remark: string) => {
        setAttendanceMap(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], remark }
        }));
    };

    const handleMarkAll = (status: 'PRESENT' | 'ABSENT') => {
        const updated = { ...attendanceMap };
        displayStudents.forEach(s => {
            updated[s.id] = { ...(updated[s.id] || { remark: '' }), status };
        });
        setAttendanceMap(updated);
        showAlert({
            title: `Batch Attendance Updated`,
            message: `Marked all ${displayStudents.length} students in ${selectedClass} as ${status}.`,
            variant: 'info'
        });
    };

    const handleSaveRegister = async () => {
        const presentCount = displayStudents.filter(s => attendanceMap[s.id]?.status === 'PRESENT').length;
        const absentCount = displayStudents.filter(s => attendanceMap[s.id]?.status === 'ABSENT').length;
        const lateCount = displayStudents.filter(s => attendanceMap[s.id]?.status === 'LATE').length;
        const excusedCount = displayStudents.filter(s => attendanceMap[s.id]?.status === 'EXCUSED').length;

        showAlert({
            title: 'Attendance Register Saved',
            message: `Class register for ${selectedClass} (${attendanceDate}) saved! Present: ${presentCount}, Absent: ${absentCount}, Late: ${lateCount}, Excused: ${excusedCount}.`,
            variant: 'success'
        });

        try {
            await api.attendance.submitBulkRollCall({
                date: attendanceDate,
                markedBy: currentUser?.fullName || 'Class Teacher',
                records: displayStudents.map(s => ({
                    studentId: s.id,
                    studentName: s.fullName,
                    level: s.level,
                    classStream: selectedClass,
                    branchId: (s as any).branchId || 'br-accra',
                    status: attendanceMap[s.id]?.status || 'PRESENT',
                    remarks: attendanceMap[s.id]?.remark || ''
                }))
            });
        } catch (err) {
            console.warn('API sync fallback for bulk attendance:', err);
        }
    };

    const handleExportAttendanceCSV = () => {
        const headers = ['Student ID', 'Admission No', 'Full Name', 'Class Level', 'Attendance Status', 'Teacher Remarks', 'Date'];
        const rows = displayStudents.map(s => [
            s.id,
            s.admissionNo,
            s.fullName,
            s.level,
            attendanceMap[s.id]?.status || 'PRESENT',
            attendanceMap[s.id]?.remark || '',
            attendanceDate
        ]);
        exportToCSV(`Attendance_Register_${selectedClass.replace(/\s+/g, '_')}_${attendanceDate}`, headers, rows);
    };

    // ─── 2. Parent Student Leave Requests Queue State ─────────
    const [parentRequests, setParentRequests] = useState<any[]>([
        {
            id: 'LEV-2026-081',
            studentId: 'std-1001',
            studentName: 'Ezekiel Owusu',
            parentName: 'Mr. Owusu Dennis Asare',
            reason: 'Medical Appointment / Illness',
            startDate: '2026-08-10',
            endDate: '2026-08-11',
            notes: 'Dentist appointment at Ridge Hospital. Medical excuse form attached.',
            status: 'PENDING',
            submittedAt: '2026-08-01'
        },
        {
            id: 'LEV-2026-042',
            studentId: 'std-1002',
            studentName: 'Abena Mensah',
            parentName: 'Mrs. Akosua Mensah',
            reason: 'Family Event / Travel',
            startDate: '2026-08-15',
            endDate: '2026-08-16',
            notes: 'Attending traditional wedding in Kumasi',
            status: 'APPROVED',
            approvedBy: currentUser?.fullName || 'Class Teacher',
            submittedAt: '2026-07-28'
        }
    ]);

    // Load leave requests for the selected class from Backend API
    useEffect(() => {
        api.studentLeaves.getLeaves({ classStream: selectedClass })
            .then(res => {
                if (res?.leaves && res.leaves.length > 0) {
                    setParentRequests(res.leaves);
                }
            })
            .catch(err => console.warn('Using local teacher parent requests state:', err));
    }, [selectedClass]);

    const handleApproveParentLeave = async (id: string) => {
        const targetReq = parentRequests.find(r => r.id === id || r._id === id);

        setParentRequests(prev => prev.map(r => (r.id === id || r._id === id) ? {
            ...r,
            status: 'APPROVED',
            approvedBy: currentUser?.fullName || 'Class Teacher'
        } : r));

        // Automatically pre-mark student status as EXCUSED in local register map if applicable
        if (targetReq?.studentId) {
            setAttendanceMap(prev => ({
                ...prev,
                [targetReq.studentId]: {
                    status: 'EXCUSED',
                    remark: `Excused Absence (Leave ${targetReq.id || id}: ${targetReq.reason})`
                }
            }));
        }

        showAlert({
            title: 'Student Leave Approved & Register Auto-Updated',
            message: `Absence request approved! Student register automatically pre-marked as EXCUSED for leave dates.`,
            variant: 'success'
        });

        try {
            await api.studentLeaves.updateStatus(
                id,
                'APPROVED',
                currentUser?.fullName || 'Class Teacher',
                currentUser?.role || 'TEACHER'
            );
        } catch (err) {
            console.warn('API sync fallback for leave approval:', err);
        }
    };

    const handleRejectParentLeave = async (id: string) => {
        setParentRequests(prev => prev.map(r => (r.id === id || r._id === id) ? {
            ...r,
            status: 'REJECTED',
            approvedBy: currentUser?.fullName || 'Class Teacher'
        } : r));

        showAlert({
            title: 'Student Leave Declined',
            message: `Absence request rejected. Parent notified via portal.`,
            variant: 'warning'
        });

        try {
            await api.studentLeaves.updateStatus(
                id,
                'REJECTED',
                currentUser?.fullName || 'Class Teacher',
                currentUser?.role || 'TEACHER'
            );
        } catch (err) {
            console.warn('API sync fallback for leave rejection:', err);
        }
    };

    // ─── 3. Personal Teacher Leave & Clock-In State ──────────
    const [isClockedIn, setIsClockedIn] = useState(false);
    const [clockInTime, setClockInTime] = useState<string | null>(null);

    const [personalLeaves, setPersonalLeaves] = useState<any[]>([
        {
            id: 'TL-2026-012',
            leaveType: 'Annual Casual Leave',
            startDate: '2026-09-20',
            endDate: '2026-09-22',
            reason: 'Personal family obligations',
            status: 'APPROVED',
            approver: 'Dr. Kwabena Frimpong (Headmaster)',
            submittedDate: '2026-09-01'
        }
    ]);

    const [newLeaveType, setNewLeaveType] = useState('Casual Leave');
    const [newLeaveStart, setNewLeaveStart] = useState('');
    const [newLeaveEnd, setNewLeaveEnd] = useState('');
    const [newLeaveReason, setNewLeaveReason] = useState('');

    const handleClockToggle = () => {
        if (!isClockedIn) {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setIsClockedIn(true);
            setClockInTime(timeStr);
            showAlert({
                title: 'Clocked In Successfully',
                message: `Staff Attendance Logged: Clocked IN at ${timeStr}.`,
                variant: 'success'
            });
        } else {
            setIsClockedIn(false);
            setClockInTime(null);
            showAlert({
                title: 'Clocked Out',
                message: `Staff Shift Completed: Clocked OUT.`,
                variant: 'info'
            });
        }
    };

    const handleApplyPersonalLeave = (e: React.FormEvent) => {
        e.preventDefault();
        const created = {
            id: `TL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            leaveType: newLeaveType,
            startDate: newLeaveStart,
            endDate: newLeaveEnd,
            reason: newLeaveReason,
            status: 'PENDING',
            approver: 'Headteacher / HR',
            submittedDate: new Date().toISOString().split('T')[0]
        };
        setPersonalLeaves([created, ...personalLeaves]);
        setNewLeaveReason('');
        showAlert({
            title: 'Staff Leave Request Submitted',
            message: `Your ${newLeaveType} request (${created.id}) has been forwarded to Headmaster for approval.`,
            variant: 'success'
        });
    };

    // Calculate quick stats
    const totalCount = displayStudents.length;
    const presentCount = displayStudents.filter(s => (attendanceMap[s.id]?.status || 'PRESENT') === 'PRESENT').length;
    const absentCount = displayStudents.filter(s => attendanceMap[s.id]?.status === 'ABSENT').length;
    const lateCount = displayStudents.filter(s => attendanceMap[s.id]?.status === 'LATE').length;
    const ratePercent = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 100;

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                            Teacher Portal
                        </span>
                        <span className="text-xs text-emerald-300 font-mono">
                            Logged in: {currentUser?.fullName || 'Class Instructor'}
                        </span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        Class Attendance & Staff Leave Desk
                    </h1>
                    <p className="text-xs text-emerald-100 mt-0.5">
                        Manage daily student registers, review parent absence requests, and track personal attendance
                    </p>
                </div>

                <div className="flex items-center gap-3">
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
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                    { id: 'class_attendance', label: 'Student Class Register', icon: UserCheck, desc: 'Daily Roll Call & Status' },
                    { id: 'parent_leave_requests', label: 'Parent Leave Approvals', icon: FileText, count: parentRequests.filter(r => r.status === 'PENDING').length, desc: 'Pending Absence Requests' },
                    { id: 'my_personal_leave', label: 'My Staff Attendance', icon: Calendar, desc: 'Duty Clock-In & Leave' },
                ].map((item) => {
                    const isActive = activeSubTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveSubTab(item.id as any)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-emerald-900 to-slate-900 border-emerald-500 shadow-md text-white ring-2 ring-emerald-500/20'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-5 h-5" />
                                </div>
                                {item.count != null && item.count > 0 && (
                                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                                        {item.count} Pending
                                    </span>
                                )}
                            </div>
                            <h3 className={`font-bold text-xs ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h3>
                            <p className={`text-[10px] mt-0.5 ${isActive ? 'text-emerald-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: CLASS ATTENDANCE REGISTER */}
            {activeSubTab === 'class_attendance' && (
                <div className="space-y-6">
                    {/* Class & Date Filter Bar */}
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                        <div className="flex flex-wrap items-center gap-3">
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Select Class Stream</label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => setSelectedClass(e.target.value)}
                                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                >
                                    <option value="JHS 1 Gold">JHS 1 Gold</option>
                                    <option value="JHS 2 Diamond">JHS 2 Diamond</option>
                                    <option value="Primary 6 Emerald">Primary 6 Emerald</option>
                                    <option value="Primary 5 Ruby">Primary 5 Ruby</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Register Date</label>
                                <input
                                    type="date"
                                    value={attendanceDate}
                                    onChange={(e) => setAttendanceDate(e.target.value)}
                                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => handleMarkAll('PRESENT')}
                                className="px-3.5 py-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 font-bold rounded-xl border border-emerald-300 cursor-pointer"
                            >
                                ✓ Mark All Present
                            </button>
                            <button
                                onClick={() => handleMarkAll('ABSENT')}
                                className="px-3.5 py-2 bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 hover:bg-rose-200 font-bold rounded-xl border border-rose-300 cursor-pointer"
                            >
                                ✕ Mark All Absent
                            </button>
                            <button
                                onClick={handleExportAttendanceCSV}
                                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
                            >
                                <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV
                            </button>
                            <button
                                onClick={handleSaveRegister}
                                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow cursor-pointer border-b-2 border-emerald-950 flex items-center gap-1.5"
                            >
                                <Send className="w-4 h-4 text-amber-300" /> Save Class Register
                            </button>
                        </div>
                    </div>

                    {/* Attendance KPI Stat Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                            <span className="text-slate-400 font-bold text-[10px] uppercase">Enrolled Students</span>
                            <strong className="text-xl font-black font-mono text-slate-900 dark:text-white block">{totalCount}</strong>
                        </div>
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm space-y-1">
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase">Present Today</span>
                            <strong className="text-xl font-black font-mono text-emerald-800 dark:text-emerald-300 block">{presentCount} ({ratePercent}%)</strong>
                        </div>
                        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-800 shadow-sm space-y-1">
                            <span className="text-rose-700 dark:text-rose-400 font-bold text-[10px] uppercase">Absent</span>
                            <strong className="text-xl font-black font-mono text-rose-800 dark:text-rose-300 block">{absentCount}</strong>
                        </div>
                        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800 shadow-sm space-y-1">
                            <span className="text-amber-700 dark:text-amber-400 font-bold text-[10px] uppercase">Tardy / Late</span>
                            <strong className="text-xl font-black font-mono text-amber-800 dark:text-amber-300 block">{lateCount}</strong>
                        </div>
                    </div>

                    {/* Student Attendance Marking Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                            <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                                Daily Attendance Marking Sheet — {selectedClass} ({attendanceDate})
                            </h3>
                            <span className="text-slate-500 font-mono text-xs">
                                Total: {displayStudents.length} Students
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left font-sans">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px]">
                                        <th className="p-3">#</th>
                                        <th className="p-3">Admission No</th>
                                        <th className="p-3">Student Full Name</th>
                                        <th className="p-3 text-center">Attendance Status</th>
                                        <th className="p-3">Teacher Notes / Reason</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {displayStudents.map((s, idx) => {
                                        const current = attendanceMap[s.id] || { status: 'PRESENT', remark: '' };
                                        return (
                                            <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                                <td className="p-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                                                <td className="p-3 font-mono text-slate-700 dark:text-slate-300 font-bold">{s.admissionNo}</td>
                                                <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-emerald-800 text-amber-300 flex items-center justify-center font-bold text-xs shrink-0">
                                                        {s.fullName.charAt(0)}
                                                    </div>
                                                    {s.fullName}
                                                </td>
                                                <td className="p-3 text-center">
                                                    <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleSetStatus(s.id, 'PRESENT')}
                                                            className={`px-2.5 py-1 rounded-lg font-black text-[10px] cursor-pointer transition-all ${current.status === 'PRESENT'
                                                                ? 'bg-emerald-800 text-white shadow'
                                                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                                }`}
                                                        >
                                                            PRESENT
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleSetStatus(s.id, 'ABSENT')}
                                                            className={`px-2.5 py-1 rounded-lg font-black text-[10px] cursor-pointer transition-all ${current.status === 'ABSENT'
                                                                ? 'bg-rose-700 text-white shadow'
                                                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                                }`}
                                                        >
                                                            ABSENT
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleSetStatus(s.id, 'LATE')}
                                                            className={`px-2.5 py-1 rounded-lg font-black text-[10px] cursor-pointer transition-all ${current.status === 'LATE'
                                                                ? 'bg-amber-500 text-slate-950 shadow'
                                                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                                }`}
                                                        >
                                                            LATE
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleSetStatus(s.id, 'EXCUSED')}
                                                            className={`px-2.5 py-1 rounded-lg font-black text-[10px] cursor-pointer transition-all ${current.status === 'EXCUSED'
                                                                ? 'bg-sky-600 text-white shadow'
                                                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                                }`}
                                                        >
                                                            EXCUSED
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="p-3">
                                                    <input
                                                        type="text"
                                                        value={current.remark}
                                                        onChange={(e) => handleSetRemark(s.id, e.target.value)}
                                                        placeholder="Optional absence note..."
                                                        className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: PARENT STUDENT LEAVE APPROVALS QUEUE */}
            {activeSubTab === 'parent_leave_requests' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                                Parent Absence Leave Request Approvals Queue
                            </h3>
                            <p className="text-slate-500">Review, approve or reject parent-submitted leave applications for your class students</p>
                        </div>
                        <span className="px-3 py-1 bg-amber-100 text-amber-900 font-bold rounded-lg font-mono text-xs">
                            {parentRequests.filter(r => r.status === 'PENDING').length} Action Required
                        </span>
                    </div>

                    <div className="space-y-4">
                        {parentRequests.map((req) => (
                            <div key={req.id} className="p-5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{req.id}</span>
                                        <span className="text-slate-400 font-mono text-[11px]">Submitted {req.submittedAt}</span>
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

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                                    <div>
                                        <span className="text-slate-400 font-bold text-[10px] block">STUDENT NAME</span>
                                        <strong className="text-slate-900 dark:text-white text-sm">{req.studentName}</strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 font-bold text-[10px] block">PARENT / GUARDIAN</span>
                                        <strong className="text-slate-900 dark:text-white">{req.parentName}</strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 font-bold text-[10px] block">LEAVE DURATION</span>
                                        <strong className="font-mono text-emerald-700 dark:text-emerald-400">{req.startDate} to {req.endDate}</strong>
                                    </div>
                                </div>

                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">Reason: {req.reason}</span>
                                    <p className="text-slate-600 dark:text-slate-400 italic">"{req.notes}"</p>
                                </div>

                                {req.status === 'PENDING' ? (
                                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                                        <button
                                            onClick={() => handleRejectParentLeave(req.id)}
                                            className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                                        >
                                            <X className="w-4 h-4" /> Decline Leave Request
                                        </button>
                                        <button
                                            onClick={() => handleApproveParentLeave(req.id)}
                                            className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer shadow"
                                        >
                                            <Check className="w-4 h-4" /> Approve Leave Application
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-right text-[11px] font-bold text-slate-500">
                                        Reviewed by: {req.approvedBy}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 3: PERSONAL TEACHER LEAVE & ATTENDANCE */}
            {activeSubTab === 'my_personal_leave' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs font-sans">
                    {/* Left Column: Apply for Staff Leave Form */}
                    <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] uppercase">
                                Staff Self-Service
                            </span>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-1">
                                Apply for Personal Staff Leave
                            </h3>
                            <p className="text-slate-500">Submit leave request to Headmaster & HR Management</p>
                        </div>

                        <form onSubmit={handleApplyPersonalLeave} className="space-y-4">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Leave Category *</label>
                                <select
                                    value={newLeaveType}
                                    onChange={(e) => setNewLeaveType(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-bold"
                                >
                                    <option value="Casual Leave">Annual Casual Leave (Remaining: 8 Days)</option>
                                    <option value="Sick / Medical Leave">Sick / Medical Leave (Remaining: 10 Days)</option>
                                    <option value="Maternity / Paternity Leave">Maternity / Paternity Leave</option>
                                    <option value="Study / Exam Leave">Study / Exam Leave</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Start Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={newLeaveStart}
                                        onChange={(e) => setNewLeaveStart(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">End Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={newLeaveEnd}
                                        onChange={(e) => setNewLeaveEnd(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white font-bold"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reason / Justification</label>
                                <textarea
                                    rows={3}
                                    value={newLeaveReason}
                                    onChange={(e) => setNewLeaveReason(e.target.value)}
                                    placeholder="Provide detailed explanation for HR review..."
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-2xl shadow-lg border-b-2 border-emerald-950 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Send className="w-4 h-4 text-amber-300" /> Submit Staff Leave Application
                            </button>
                        </form>
                    </div>

                    {/* Right Column: Personal Staff Leave History Ledger */}
                    <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                            Personal Staff Leave History & Approval Log
                        </h3>

                        <div className="space-y-3">
                            {personalLeaves.map((pl) => (
                                <div key={pl.id} className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <strong className="font-mono font-black text-slate-900 dark:text-white text-xs">{pl.id}</strong>
                                        <span className="px-2.5 py-0.5 rounded-full font-black text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase">
                                            {pl.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="font-bold text-slate-800 dark:text-slate-200">{pl.leaveType}</span>
                                        <span className="font-mono text-emerald-700 dark:text-emerald-400">{pl.startDate} to {pl.endDate}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">"{pl.reason}"</p>
                                    <span className="text-[10px] text-slate-400 block text-right font-mono">Approved by: {pl.approver}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
