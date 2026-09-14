import React from 'react';
import {
    FileCheck, Award, TrendingUp, CheckCircle2, Clock,
    AlertCircle, Building2, Printer, BarChart3
} from 'lucide-react';
import { Student, AssessmentRecord } from '../../types';
import { printTableReport } from '../../utils/printUtils';

interface BranchAdminExamsPageProps {
    students: Student[];
    assessments: AssessmentRecord[];
}

export function BranchAdminExamsPage({ students, assessments }: BranchAdminExamsPageProps) {
    const totalRecords = assessments.length;
    const avgScore = totalRecords > 0
        ? (assessments.reduce((s, a) => s + a.totalScore, 0) / totalRecords).toFixed(1)
        : '0';
    const passRate = totalRecords > 0
        ? Math.round((assessments.filter(a => a.totalScore >= 50).length / totalRecords) * 100)
        : 0;

    const subjectGroups: Record<string, AssessmentRecord[]> = {};
    assessments.forEach(a => {
        if (!subjectGroups[a.subject]) subjectGroups[a.subject] = [];
        subjectGroups[a.subject].push(a);
    });

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        Campus Examination Results & Reports
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Term 3 • Branch examination records, student score verification, and report card readiness.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => printTableReport(
                            'Branch Examination Report',
                            'Term 3 Examination Scores Summary',
                            ['Student Name', 'Subject', 'Class Score', 'Exam Score', 'Total Score', 'Grade'],
                            assessments.map(a => [
                                a.studentName || 'Student',
                                a.subject,
                                (a.classWorkScore + a.homeworkScore + a.projectScore + a.midTermScore),
                                a.examScore,
                                a.totalScore + '%',
                                a.grade
                            ])
                        )}
                        className="px-4 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer border-b-2 border-pink-700"
                    >
                        <Printer className="w-4 h-4" /> Print Batch Report Cards
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Total Score Entries</span>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">{totalRecords}</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Campus records</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Campus Average</span>
                    <span className="text-2xl font-bold text-sky-700 dark:text-sky-400 mt-1 block">{avgScore}%</span>
                    <span className="text-[11px] text-sky-600 font-medium flex items-center gap-1 mt-1">
                        <TrendingUp className="w-3 h-3" /> Campus performance
                    </span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Pass Rate</span>
                    <span className="text-2xl font-bold text-blue-700 dark:text-blue-400 mt-1 block">{passRate}%</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Above 50% mark</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Report Card Status</span>
                    <span className="text-2xl font-bold text-amber-600 mt-1 block">Pending</span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" /> Awaiting Headteacher signature
                    </span>
                </div>
            </div>

            {/* Subject Results */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-sky-600 dark:text-sky-400" /> Subject-Wise Campus Results
                </h2>
                <div className="space-y-4">
                    {Object.entries(subjectGroups).map(([subject, records]) => {
                        const subjectAvg = (records.reduce((s, r) => s + r.totalScore, 0) / records.length).toFixed(1);
                        const highest = Math.max(...records.map(r => r.totalScore));
                        const lowest = Math.min(...records.map(r => r.totalScore));

                        return (
                            <div key={subject} className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-100 dark:border-slate-800 space-y-3">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{subject}</h3>
                                        <p className="text-[11px] text-slate-500">{records.length} students scored</p>
                                    </div>
                                    <div className="flex gap-6 text-xs">
                                        <div className="text-center">
                                            <span className="text-[10px] text-slate-400 block">Avg</span>
                                            <span className="font-bold font-mono text-slate-900 dark:text-white">{subjectAvg}%</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="text-[10px] text-slate-400 block">Highest</span>
                                            <span className="font-bold font-mono text-sky-700 dark:text-sky-400">{highest}%</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="text-[10px] text-slate-400 block">Lowest</span>
                                            <span className="font-bold font-mono text-red-600 dark:text-red-400">{lowest}%</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                                    {records.map(record => (
                                        <div key={record.id} className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-lg px-3 py-2 border border-slate-200/80 dark:border-slate-700 text-xs">
                                            <span className="font-medium text-slate-800 dark:text-slate-200">{record.studentName}</span>
                                            <div className="flex items-center gap-3">
                                                <span className="font-mono font-bold text-slate-900 dark:text-white">{record.totalScore}/100</span>
                                                <span className="px-2 py-0.5 rounded font-mono font-semibold text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                                                    {record.grade}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
