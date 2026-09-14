import React, { useState } from 'react';
import {
    FileCheck, Award, CheckCircle2, Clock, AlertCircle,
    TrendingUp, Eye, Printer, ShieldCheck, BarChart3, Search
} from 'lucide-react';
import { Student, AssessmentRecord } from '../../types';
import { useModal } from '../../context/ModalContext';

interface HeadteacherResultsPageProps {
    students: Student[];
    assessments: AssessmentRecord[];
}

export function HeadteacherResultsPage({ students, assessments }: HeadteacherResultsPageProps) {
    const { showAlert } = useModal();
    const [selectedSubject, setSelectedSubject] = useState<string>('all');

    const subjects = ['all', ...Array.from(new Set(assessments.map(a => a.subject)))];
    const filtered = selectedSubject === 'all' ? assessments : assessments.filter(a => a.subject === selectedSubject);

    const avgScore = filtered.length > 0
        ? (filtered.reduce((s, a) => s + a.totalScore, 0) / filtered.length).toFixed(1)
        : '0';
    const passCount = filtered.filter(a => a.totalScore >= 50).length;
    const excellentCount = filtered.filter(a => a.totalScore >= 80).length;
    const failCount = filtered.filter(a => a.totalScore < 50).length;

    // Subject performance breakdown
    const subjectStats = Array.from(new Set(assessments.map(a => a.subject))).map(subject => {
        const subjectAssessments = assessments.filter(a => a.subject === subject);
        const avg = subjectAssessments.reduce((s, a) => s + a.totalScore, 0) / subjectAssessments.length;
        const highest = Math.max(...subjectAssessments.map(a => a.totalScore));
        const lowest = Math.min(...subjectAssessments.map(a => a.totalScore));
        return { subject, avg: avg.toFixed(1), highest, lowest, count: subjectAssessments.length };
    });

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-700 dark:text-emerald-400';
        if (score >= 60) return 'text-blue-700 dark:text-blue-400';
        if (score >= 50) return 'text-amber-700 dark:text-amber-400';
        return 'text-red-600 dark:text-red-400';
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Clean Header */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
                        Academic Results & Quality Review
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Term 3 • Examination result verification, grade distribution, and report card publishing.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => showAlert({
                            title: 'Results Published',
                            message: 'Publishing official terminal report cards to Parent & Student portals...',
                            variant: 'success'
                        })}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs rounded-xl shadow-sm transition cursor-pointer flex items-center gap-1.5"
                    >
                        <CheckCircle2 className="w-4 h-4" /> Approve & Publish Results
                    </button>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Class Average</span>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">{avgScore}%</span>
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block flex items-center gap-1 font-medium">
                        <TrendingUp className="w-3 h-3" /> Across {filtered.length} entries
                    </span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Exceeding Standard (&ge; 80%)</span>
                    <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 block">{excellentCount}</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Grade A / Distinction level</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Passing Marks (&ge; 50%)</span>
                    <span className="text-2xl font-bold text-blue-700 dark:text-blue-400 mt-1 block">{passCount}</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Satisfactory academic standard</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Intervention Required (&lt; 50%)</span>
                    <span className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1 block">{failCount}</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Requires remedial support</span>
                </div>
            </div>

            {/* Subject Breakdown */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-emerald-800 dark:text-emerald-400" /> Subject Average Breakdown
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {subjectStats.map(s => (
                        <div key={s.subject} className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                            <span className="font-semibold text-slate-900 dark:text-white block">{s.subject}</span>
                            <div className="flex justify-between items-center text-slate-500 pt-1">
                                <span>Average Score:</span>
                                <strong className="font-mono text-slate-900 dark:text-white font-bold">{s.avg}%</strong>
                            </div>
                            <div className="flex justify-between text-[11px] text-slate-400">
                                <span>Range: {s.lowest}% - {s.highest}%</span>
                                <span>{s.count} records</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Results Filter & Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">Detailed Score Ledger</h3>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500 font-medium">Filter Subject:</span>
                        <select
                            value={selectedSubject}
                            onChange={e => setSelectedSubject(e.target.value)}
                            className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg font-medium"
                        >
                            {subjects.map(s => (
                                <option key={s} value={s}>{s === 'all' ? 'All Subjects' : s}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="p-3">Student Name</th>
                                <th className="p-3">Subject</th>
                                <th className="p-3 text-center">CW (10)</th>
                                <th className="p-3 text-center">HW (10)</th>
                                <th className="p-3 text-center">Project (10)</th>
                                <th className="p-3 text-center">Mid (10)</th>
                                <th className="p-3 text-center">Exam (60)</th>
                                <th className="p-3 text-center">Total (100)</th>
                                <th className="p-3 text-center">Grade</th>
                                <th className="p-3">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filtered.map(r => (
                                <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{r.studentName}</td>
                                    <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">{r.subject}</td>
                                    <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">{r.classWorkScore}</td>
                                    <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">{r.homeworkScore}</td>
                                    <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">{r.projectScore}</td>
                                    <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">{r.midTermScore}</td>
                                    <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">{r.examScore}</td>
                                    <td className={`p-3 text-center font-mono font-bold ${getScoreColor(r.totalScore)}`}>
                                        {r.totalScore}
                                    </td>
                                    <td className="p-3 text-center">
                                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold font-mono rounded text-[11px] border border-slate-200 dark:border-slate-700">
                                            {r.grade}
                                        </span>
                                    </td>
                                    <td className="p-3 text-slate-500 italic max-w-xs truncate">{r.remarks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
