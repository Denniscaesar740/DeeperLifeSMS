import React from 'react';
import {
    GraduationCap,
    Users,
    FileCheck,
    Award,
    CheckCircle2,
    Clock,
    AlertTriangle,
    BookOpen,
    ShieldCheck,
    Send,
    UserCheck,
    FileText
} from 'lucide-react';
import { Student, AssessmentRecord, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';

interface HeadteacherDashboardProps {
    students: Student[];
    assessments: AssessmentRecord[];
    branches: Branch[];
    onNavigateTab: (tab: string) => void;
}

export function HeadteacherDashboard({ students, assessments, branches, onNavigateTab }: HeadteacherDashboardProps) {
    const { showAlert } = useModal();
    const activeBranch = branches[0] || { name: 'Your Campus' };
    const totalStudentsInCampus = students.length;
    const avgAttendanceRate = students.length > 0
        ? `${(students.reduce((s, st) => s + (Number(st.attendancePercent) || 0), 0) / students.length).toFixed(1)}%`
        : '0.0%';

    // Live subject pass rates computed from assessments
    const subjectMap = new Map<string, { total: number; passed: number }>();
    assessments.forEach((a) => {
        const subj = a.subject || 'General';
        const anyA = a as any;
        const score = typeof anyA.totalScore === 'number'
            ? anyA.totalScore
            : Number(anyA.classScore || 0) + Number(anyA.examScore || 0);
        const cur = subjectMap.get(subj) || { total: 0, passed: 0 };
        cur.total += 1;
        if (score >= 50) cur.passed += 1;
        subjectMap.set(subj, cur);
    });
    const subjectRates = Array.from(subjectMap.entries()).map(([subject, stat]) => ({
        subject,
        rate: stat.total > 0 ? Math.round((stat.passed / stat.total) * 100) : 0,
    }));
    const pendingReportCards = 0;
    const teacherSubmissions: { teacher: string; subject: string; status: string; date: string }[] = [];

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Headteacher Top Banner */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                    <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                        <GraduationCap className="w-3.5 h-3.5 text-pink-400" /> Academic Supervision & Headteacher Portal
                    </div>
                    <h1 className="text-lg lg:text-xl font-serif font-black">
                        Headteacher Executive Dashboard
                    </h1>
                    <p className="text-[11px] text-sky-200 mt-0.5 max-w-xl">
                        Overseeing Academic Standards, NaCCA Curriculum Delivery, Teacher Appraisals & Terminal Report Approvals • {activeBranch.name}
                    </p>
                </div>

                <div className="flex gap-2 relative z-10">
                    <button
                        onClick={() => onNavigateTab('examinations')}
                        className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-pink-700"
                    >
                        <ShieldCheck className="w-3.5 h-3.5 text-pink-200" /> Approve Terminal Reports ({pendingReportCards})
                    </button>
                </div>
            </div>

            {/* Academic KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Campus Enrolled Students</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{totalStudentsInCampus} Pupils</span>
                        <span className="text-[10px] text-sky-600 font-semibold mt-0.5 block">Primary & JHS Divisions</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Student Attendance Avg</span>
                        <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5 block">{avgAttendanceRate}</span>
                        <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">From live SIS records</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center">
                        <UserCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Pending Score Approvals</span>
                        <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5 block">{pendingReportCards} Subjects</span>
                        <span className="text-[10px] text-amber-600 font-semibold mt-0.5 block">Requires Sign-off</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                        <FileCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">BECE Target Aggregate</span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">Aggregate 9.2</span>
                        <span className="text-[10px] text-indigo-600 font-semibold mt-0.5 block">NaCCA Assessment Standard</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                        <Award className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Approval Pipeline & Department Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <FileText className="w-4 h-4 text-emerald-600" /> Teacher Score Sheet Submissions
                        </h3>
                        <span className="text-[11px] text-slate-500 font-medium">Term 3 Approval Queue</span>
                    </div>

                    <div className="space-y-2.5">
                        {teacherSubmissions.length === 0 ? (
                            <div className="p-6 text-center bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-slate-500">
                                No score sheet submissions pending approval.
                            </div>
                        ) : (
                            teacherSubmissions.map((sub, idx) => (
                            <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                                <div>
                                    <h4 className="font-bold text-slate-900 dark:text-white text-xs">{sub.teacher}</h4>
                                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold block text-[11px]">{sub.subject}</span>
                                    <span className="text-[10px] text-slate-400">Submitted: {sub.date}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {sub.status === 'APPROVED' ? (
                                        <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold rounded-full text-[10px]">
                                            ✓ Approved
                                        </span>
                                    ) : (
                                        <button
                                            onClick={() => showAlert({
                                                title: 'Score Sheet Approved',
                                                message: `Approved score sheet for ${sub.teacher}`,
                                                variant: 'success'
                                            })}
                                            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-lg shadow cursor-pointer text-[11px]"
                                        >
                                            Review & Sign
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" /> Subject Department Pass Rates
                    </h3>

                    <div className="space-y-2.5 text-xs">
                        {subjectRates.length === 0 ? (
                            <div className="p-6 text-center bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-slate-500">
                                No assessment records available yet.
                            </div>
                        ) : (
                            subjectRates.map((sr) => (
                                <div key={sr.subject} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                                    <div className="flex justify-between font-bold text-slate-900 dark:text-white text-[11px]">
                                        <span>{sr.subject}</span>
                                        <span className="text-emerald-600 font-mono">{sr.rate}% Pass Rate</span>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                                        <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, sr.rate)}%` }}></div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
