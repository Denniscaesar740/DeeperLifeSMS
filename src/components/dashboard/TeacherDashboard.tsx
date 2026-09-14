import React from 'react';
import {
    GraduationCap,
    Users,
    Calendar,
    FileCheck,
    CheckCircle2,
    Clock,
    AlertCircle,
    BookOpen,
    Plus,
    Award
} from 'lucide-react';
import { Student, AssessmentRecord } from '../../types';

interface TeacherDashboardProps {
    students: Student[];
    assessments: AssessmentRecord[];
    onNavigateToScores?: () => void;
}

export function TeacherDashboard({ students, assessments, onNavigateToScores }: TeacherDashboardProps) {
    const assignedClass = 'JHS 2B';
    const myStudents = students.filter((s) => s.classStream === '2B' || s.level === 'JHS 2');

    const todaySchedule = [
        { period: '08:00 AM - 08:45 AM', subject: 'Mathematics', classStream: 'JHS 2B', room: 'Classroom 2B', status: 'COMPLETED' },
        { period: '08:45 AM - 09:30 AM', subject: 'Mathematics', classStream: 'JHS 3A', room: 'Lab 1', status: 'IN_PROGRESS' },
        { period: '10:30 AM - 11:15 AM', subject: 'Further Math', classStream: 'JHS 2A', room: 'Classroom 2A', status: 'UPCOMING' },
        { period: '01:00 PM - 01:45 PM', subject: 'Integrated Science', classStream: 'JHS 2B', room: 'Lab 2', status: 'UPCOMING' },
    ];

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-sky-950 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-700/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <GraduationCap className="w-3.5 h-3.5 text-pink-400" /> Teacher Portal Dashboard
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        Welcome Back, Mr. Emmanuel Boakye!
                    </h1>
                    <p className="text-[11px] text-sky-100 mt-0.5 max-w-xl">
                        Form Tutor for <strong className="text-amber-300">JHS 2B</strong> • Adenta Main Campus • Term 3, 2026 Academic Session
                    </p>
                </div>

                <button
                    onClick={onNavigateToScores}
                    className="relative z-10 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-pink-700"
                >
                    <Plus className="w-3.5 h-3.5 text-pink-200" /> Enter Term Assessment Scores
                </button>
            </div>

            {/* Quick KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Form Class Students</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{myStudents.length || 38}</span>
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-0.5 block">JHS 2B Class Stream</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Classes Today</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">4 Periods</span>
                        <span className="text-[10px] text-amber-600 font-semibold mt-0.5 block">1 Completed • 1 Live</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <Calendar className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Scores Pending</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">12 Papers</span>
                        <span className="text-[10px] text-rose-500 font-semibold mt-0.5 block">Math Term 3 Exam</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                        <FileCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Today's Attendance</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">97.4%</span>
                        <span className="text-[10px] text-sky-600 font-semibold mt-0.5 block">37 Present • 1 Absent</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Today's Teaching Schedule & Class Roster */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Teaching Schedule */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Clock className="w-4 h-4 text-sky-600" /> Today's Teaching Schedule (Wednesday)
                        </h3>
                        <span className="text-[10px] font-semibold bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 px-2.5 py-0.5 rounded-full border border-sky-200 dark:border-sky-800">
                            4 Total Sessions
                        </span>
                    </div>

                    <div className="space-y-2.5">
                        {todaySchedule.map((item, idx) => (
                            <div
                                key={idx}
                                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${item.status === 'IN_PROGRESS'
                                    ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 shadow-sm'
                                    : item.status === 'COMPLETED'
                                        ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 opacity-75'
                                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                                    }`}
                            >
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">{item.period}</span>
                                        {item.status === 'IN_PROGRESS' && (
                                            <span className="text-[9px] bg-pink-600 text-white font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                                                Live Now
                                            </span>
                                        )}
                                    </div>
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                                        {item.subject} • <span className="text-sky-600 dark:text-sky-400 font-semibold">{item.classStream}</span>
                                    </h4>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Location: {item.room}</span>
                                </div>

                                <button className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-[11px] font-bold shadow">
                                    {item.status === 'COMPLETED' ? 'View Log' : 'Take Attendance'}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Quick Class Roster & Announcements */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-500" /> JHS 2B Top Performers
                    </h3>

                    <div className="space-y-2">
                        {myStudents.slice(0, 4).map((st, i) => (
                            <div key={st.id} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between border border-slate-100 dark:border-slate-700">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-sky-900 text-pink-300 font-bold flex items-center justify-center text-[10px]">
                                        #{i + 1}
                                    </div>
                                    <div>
                                        <h5 className="text-xs font-bold text-slate-900 dark:text-white">{st.fullName}</h5>
                                        <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono">Admission: {st.admissionNo}</span>
                                    </div>
                                </div>
                                <span className="text-[11px] font-black text-sky-600 dark:text-sky-400">92.4% Avg</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
