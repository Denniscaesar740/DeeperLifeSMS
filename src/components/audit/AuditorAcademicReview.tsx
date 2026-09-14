import React, { useState } from 'react';
import {
    ShieldCheck,
    Award,
    Search,
    Printer,
    Lock
} from 'lucide-react';
import { Student, AssessmentRecord } from '../../types';

import { exportToCSV } from '../../utils/exportUtils';
import { printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

interface AuditorAcademicProps {
    students?: Student[];
    assessments?: AssessmentRecord[];
}

export const AuditorAcademicReview: React.FC<AuditorAcademicProps> = ({
    students = [],
    assessments = []
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAssessments = assessments.filter((a) =>
        a.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.subject.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Read-Only Audit Governance
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-300">Academic Audit & Broadsheet Inspection</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-white mt-1 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-amber-400" />
                        Examinations Broadsheet & Grading Policy Audit
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Inspect terminal broadsheets, WAEC grade distribution, score tamper prevention logs, and academic report card integrity.
                    </p>
                </div>

                <ExportPrintButton
                    label="Export Broadsheet Audit Log"
                    variant="amber"
                    onExportCSV={() => {
                        const headers = ['Student Name', 'Subject', 'Class Work', 'Mid-Term', 'Exam Score', 'Total Score', 'Grade', 'Remarks'];
                        const rows = assessments.map(a => [
                            a.studentName || '',
                            a.subject || '',
                            a.classWorkScore || 0,
                            a.midTermScore || 0,
                            a.examScore || 0,
                            a.totalScore || 0,
                            a.grade || '',
                            a.remarks || ''
                        ]);
                        exportToCSV('Academic_Broadsheet_Audit_Register', headers, rows);
                    }}
                    onPrintPDF={() => {
                        const headers = ['Student Name', 'Subject', 'Class Work', 'Exam Score', 'Total Score', 'Grade', 'Remarks'];
                        const rows = assessments.map(a => [
                            a.studentName || '',
                            a.subject || '',
                            a.classWorkScore || 0,
                            a.examScore || 0,
                            a.totalScore || 0,
                            a.grade || '',
                            a.remarks || ''
                        ]);
                        printTableReport('Academic Broadsheet & Examination Grading Audit', 'Read-Only Academic Audit Register Review', headers, rows);
                    }}
                />
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total Recorded Assessments</span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1 font-mono">
                        {assessments.length}
                    </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-emerald-600">Distinction Grades (A1 - B3)</span>
                    <h3 className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                        {assessments.filter(a => ['A1', 'B2', 'B3'].includes(a.grade)).length}
                    </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-blue-600">Students Evaluated</span>
                    <h3 className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1 font-mono">
                        {students.length}
                    </h3>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="relative w-full max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        placeholder="Search broadsheet by student name or subject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Student Name</th>
                                <th className="p-3">Subject</th>
                                <th className="p-3 text-center">Class Work (10)</th>
                                <th className="p-3 text-center">Mid-Term (10)</th>
                                <th className="p-3 text-center">Exam Score (60)</th>
                                <th className="p-3 text-center">Total Score (100)</th>
                                <th className="p-3 text-center">WAEC Grade</th>
                                <th className="p-3 text-center">Remark</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredAssessments.map((a) => (
                                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{a.studentName}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{a.subject}</td>
                                    <td className="p-3 text-center font-mono font-bold">{a.classWorkScore}</td>
                                    <td className="p-3 text-center font-mono font-bold">{a.midTermScore}</td>
                                    <td className="p-3 text-center font-mono font-bold">{a.examScore}</td>
                                    <td className="p-3 text-center font-mono font-black text-emerald-600">{a.totalScore}</td>
                                    <td className="p-3 text-center font-bold">
                                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-slate-900 dark:text-white">
                                            {a.grade}
                                        </span>
                                    </td>
                                    <td className="p-3 text-center text-slate-500 font-semibold">{a.remarks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
