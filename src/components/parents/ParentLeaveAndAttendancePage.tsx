import React, { useState, useEffect } from 'react';
import {
    Calendar,
    Send,
    CheckCircle2,
    XCircle,
    Clock,
    UserCheck,
    AlertCircle,
    FileSpreadsheet,
    HeartPulse
} from 'lucide-react';
import { Student, User } from '../../types';
import { useModal } from '../../context/ModalContext';
import { api } from '../../lib/api';

interface ParentLeaveAndAttendancePageProps {
    currentUser?: User;
    students?: Student[];
}

export function ParentLeaveAndAttendancePage({
    currentUser,
    students = [],
}: ParentLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();
    const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'std-1001');

    const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0] || {
        id: 'std-1001',
        fullName: 'Ezekiel Owusu',
        admissionNo: 'DLS-2026-9041',
        level: 'JHS 1 Gold',
        attendancePercent: 96.7
    };

    // Parent leave request state
    const [leaveRequests, setLeaveRequests] = useState<any[]>([
        {
            id: 'LEV-2026-081',
            reason: 'Medical Appointment / Illness',
            startDate: '2026-08-10',
            endDate: '2026-08-11',
            notes: 'Dentist appointment at Ridge Hospital',
            status: 'APPROVED',
            approvedBy: 'Mr. Emmanuel Boakye (Class Teacher)',
            submittedAt: '2026-08-01'
        }
    ]);

    // Load leave requests from backend API
    useEffect(() => {
        if (!selectedStudent?.id) return;
        api.studentLeaves.getLeaves({ studentId: selectedStudent.id })
            .then(res => {
                if (res?.leaves && res.leaves.length > 0) {
                    setLeaveRequests(res.leaves);
                }
            })
            .catch(err => console.warn('Using local parent leave state:', err));
    }, [selectedStudentId]);

    const [reason, setReason] = useState('Medical Appointment / Doctor Checkup');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [notes, setNotes] = useState('');

    const handleSubmitLeave = async (e: React.FormEvent) => {
        e.preventDefault();
        const createdLocally = {
            id: `LEV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            reason,
            startDate,
            endDate,
            notes,
            status: 'PENDING',
            submittedAt: new Date().toISOString().split('T')[0]
        };

        setLeaveRequests(prev => [createdLocally, ...prev]);
        setNotes('');

        showAlert({
            title: 'Student Leave Request Submitted',
            message: `Absence request submitted for ${selectedStudent.fullName}. Class teacher notified and pending approval.`,
            variant: 'success'
        });

        try {
            const res = await api.studentLeaves.submitRequest({
                studentId: selectedStudent.id,
                studentName: selectedStudent.fullName,
                admissionNo: selectedStudent.admissionNo,
                classStream: selectedStudent.level,
                level: selectedStudent.level,
                branchId: (selectedStudent as any).branchId || 'br-accra',
                parentName: currentUser?.fullName || 'Parent',
                parentPhone: currentUser?.phone || '',
                reason,
                startDate,
                endDate,
                notes
            });

            if (res?.leave) {
                setLeaveRequests(prev => prev.map(r => r.id === createdLocally.id ? res.leave : r));
            }
        } catch (err) {
            console.warn('API sync fallback for student leave request:', err);
        }
    };

    const handleCancelRequest = (id: string) => {
        setLeaveRequests(prev => prev.filter(r => r.id !== id));
        showAlert({
            title: 'Request Cancelled',
            message: `Leave application ${id} cancelled.`,
            variant: 'info'
        });
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                            Parent Portal Desk
                        </span>
                        <span className="text-xs text-emerald-300 font-mono">
                            Guardian: {currentUser?.fullName || 'Parent'}
                        </span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        Student Attendance & Leave Application Portal
                    </h1>
                    <p className="text-xs text-emerald-100 mt-0.5">
                        Track child attendance history, submit absence notifications, and view teacher approval responses
                    </p>
                </div>

                {students.length > 1 && (
                    <select
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        className="p-2.5 bg-emerald-900 text-white font-bold rounded-xl border border-emerald-700 text-xs"
                    >
                        {students.map(s => (
                            <option key={s.id} value={s.id}>{s.fullName} ({s.level})</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Attendance KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <span className="text-slate-400 font-bold text-[10px] uppercase">Child Name</span>
                    <strong className="text-sm font-extrabold text-slate-900 dark:text-white block truncate">{selectedStudent.fullName}</strong>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                    <span className="text-slate-400 font-bold text-[10px] uppercase">Class Level</span>
                    <strong className="text-sm font-extrabold text-slate-900 dark:text-white block">{selectedStudent.level}</strong>
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm space-y-1">
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase">Attendance Score</span>
                    <strong className="text-xl font-black font-mono text-emerald-800 dark:text-emerald-300 block">{selectedStudent.attendancePercent || 96.7}%</strong>
                </div>
                <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800 shadow-sm space-y-1">
                    <span className="text-sky-700 dark:text-sky-400 font-bold text-[10px] uppercase">Status</span>
                    <strong className="text-sm font-black text-sky-800 dark:text-sky-300 block">✓ Excellent Record</strong>
                </div>
            </div>

            {/* Form and Ledger Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                {/* Leave Application Form */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        Submit Student Absence Request
                    </h3>

                    <form onSubmit={handleSubmitLeave} className="space-y-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reason Category *</label>
                            <select
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-bold"
                            >
                                <option value="Medical Appointment / Doctor Checkup">Medical Appointment / Doctor Checkup</option>
                                <option value="Family Event / Travel">Family Event / Travel</option>
                                <option value="Bereavement / Funeral">Bereavement / Funeral</option>
                                <option value="Religious / Cultural Observance">Religious / Cultural Observance</option>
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
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Return Date *</label>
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
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Explanatory Notes / Details</label>
                            <textarea
                                rows={3}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Provide brief explanation for teacher..."
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-2xl shadow-lg border-b-2 border-emerald-950 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Send className="w-4 h-4 text-amber-300" /> Submit Absence Request
                        </button>
                    </form>
                </div>

                {/* Leave Applications History */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        Leave Applications & Approval Status Ledger
                    </h3>

                    <div className="space-y-3">
                        {leaveRequests.map((req) => (
                            <div key={req.id} className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-center">
                                    <strong className="font-mono font-black text-slate-900 dark:text-white text-xs">{req.id}</strong>
                                    <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] uppercase ${req.status === 'APPROVED'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                                        }`}>
                                        {req.status === 'APPROVED' ? '✓ APPROVED BY TEACHER' : '⏳ PENDING REVIEW'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{req.reason}</span>
                                    <span className="font-mono text-emerald-700 dark:text-emerald-400">{req.startDate} to {req.endDate}</span>
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">"{req.notes}"</p>

                                {req.status === 'PENDING' && (
                                    <div className="flex justify-end pt-1">
                                        <button
                                            onClick={() => handleCancelRequest(req.id)}
                                            className="text-[10px] text-rose-600 font-bold hover:underline cursor-pointer"
                                        >
                                            Cancel Application
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
