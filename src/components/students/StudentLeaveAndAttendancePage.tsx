import React, { useState } from 'react';
import {
    CheckCircle2,
    Calendar,
    Clock,
    UserCheck,
    Send,
    Award
} from 'lucide-react';
import { AssessmentRecord, Student } from '../../types';
import { useModal } from '../../context/ModalContext';

interface StudentLeaveAndAttendancePageProps {
    studentInfo?: Student;
}

export function StudentLeaveAndAttendancePage({
    studentInfo,
}: StudentLeaveAndAttendancePageProps) {
    const { showAlert } = useModal();

    const info = studentInfo || {
        fullName: 'Ezekiel Owusu',
        admissionNo: 'DLS-2026-9041',
        level: 'JHS 1 Gold',
        attendancePercent: 96.7
    };

    const attendanceLog = [
        { date: '2026-08-01', status: 'PRESENT', subjectPeriod: 'Full Day (8 Periods)' },
        { date: '2026-08-02', status: 'PRESENT', subjectPeriod: 'Full Day (8 Periods)' },
        { date: '2026-08-03', status: 'PRESENT', subjectPeriod: 'Full Day (8 Periods)' },
        { date: '2026-08-04', status: 'PRESENT', subjectPeriod: 'Full Day (8 Periods)' },
        { date: '2026-08-05', status: 'EXCUSED', subjectPeriod: 'Medical Appointment (Excused)' },
        { date: '2026-08-08', status: 'PRESENT', subjectPeriod: 'Full Day (8 Periods)' },
        { date: '2026-08-09', status: 'PRESENT', subjectPeriod: 'Full Day (8 Periods)' },
    ];

    return (
        <div className="space-y-6 font-sans">
            {/* Header Hero Card */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                            Student Academic Desk
                        </span>
                        <span className="text-xs text-emerald-300 font-mono">
                            Admission No: {info.admissionNo}
                        </span>
                    </div>
                    <h1 className="font-serif text-2xl font-black mt-1 text-white">
                        My Attendance & Excused Absence Record
                    </h1>
                    <p className="text-xs text-emerald-100 mt-0.5">
                        Track your daily class attendance record, punctuality rate, and teacher excused absence approvals
                    </p>
                </div>
            </div>

            {/* Attendance Score Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">Overall Term Attendance</span>
                    <strong className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400 block">{info.attendancePercent || 96.7}%</strong>
                    <p className="text-slate-500 text-[11px]">Met 90%+ mandatory WAEC academic attendance threshold</p>
                </div>

                <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">Days Present</span>
                    <strong className="text-3xl font-black font-mono text-slate-900 dark:text-white block">58 / 60 Days</strong>
                    <p className="text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">✓ 2 Days Excused Absence</p>
                </div>

                <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">Punctuality Recognition</span>
                    <strong className="text-xl font-black text-amber-600 block flex items-center gap-1.5 mt-1">
                        <Award className="w-5 h-5" /> Gold Punctuality Badge
                    </strong>
                    <p className="text-slate-500 text-[11px]">Awarded for consistent 07:30 AM morning assembly attendance</p>
                </div>
            </div>

            {/* Attendance Log Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                    <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                        Daily Attendance Verification Register Log
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px]">
                                <th className="p-3">Date</th>
                                <th className="p-3">Session Description</th>
                                <th className="p-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {attendanceLog.map((log, idx) => (
                                <tr key={idx}>
                                    <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{log.date}</td>
                                    <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">{log.subjectPeriod}</td>
                                    <td className="p-3 text-center">
                                        <span className={`px-3 py-1 rounded-full font-black text-[10px] uppercase ${log.status === 'PRESENT'
                                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                : 'bg-sky-100 text-sky-800 border border-sky-300'
                                            }`}>
                                            {log.status}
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
