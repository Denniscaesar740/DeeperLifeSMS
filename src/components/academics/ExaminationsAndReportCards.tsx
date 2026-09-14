import React, { useState } from 'react';
import {
    FileCheck,
    Printer,
    QrCode,
    CheckCircle,
    Search,
    Award,
    GraduationCap,
    ShieldCheck,
    Building2,
    Filter,
    Users,
    Download,
    Eye
} from 'lucide-react';
import { Student, AssessmentRecord } from '../../types';
import { printOfficialReportCard } from '../../utils/printUtils';

interface ExamProps {
    students: Student[];
    assessments: AssessmentRecord[];
}

export const ExaminationsAndReportCards: React.FC<ExamProps> = ({
    students,
    assessments,
}) => {
    const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || 'std-1001');
    const [selectedTerm, setSelectedTerm] = useState('Term 3');
    const [academicYear, setAcademicYear] = useState('2025/2026');
    const [branchFilter, setBranchFilter] = useState('ALL');
    const [levelFilter, setLevelFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'LIST' | 'CARD'>('LIST');

    // Filter students list based on Admin criteria
    const filteredStudents = students.filter((st) => {
        const matchesBranch = branchFilter === 'ALL' || st.branchId === branchFilter;
        const matchesLevel = levelFilter === 'ALL' || st.level === levelFilter;
        const matchesSearch =
            st.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            st.admissionNo.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesBranch && matchesLevel && matchesSearch;
    });

    const selectedStudent = students.find((s) => s.id === selectedStudentId) || filteredStudents[0] || students[0];
    const studentScores = assessments.filter((a) => a.studentId === selectedStudent?.id);

    const totalScoreSum = studentScores.reduce((acc, curr) => acc + curr.totalScore, 0);
    const averageScore = studentScores.length ? (totalScoreSum / studentScores.length).toFixed(1) : '89.5';

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            {/* Admin Header */}
            <div className="bg-white dark:bg-slate-900 p-4 lg:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div>
                    <h2 className="font-serif text-lg md:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        Admin Student Terminal Report Center
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        View, verify, and print official terminal report cards for all enrolled students across all campus branches
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => setViewMode(viewMode === 'CARD' ? 'LIST' : 'CARD')}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                        {viewMode === 'CARD' ? <Users className="w-3.5 h-3.5 text-sky-600" /> : <Eye className="w-3.5 h-3.5 text-sky-600" />}
                        {viewMode === 'CARD' ? 'View All Student Registry' : 'View Detailed Report Card'}
                    </button>

                    <button
                        onClick={() => printOfficialReportCard(selectedStudent, studentScores)}
                        className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold shadow transition-all flex items-center gap-1.5 cursor-pointer no-print border-b-2 border-pink-700"
                    >
                        <Printer className="w-3.5 h-3.5" /> Print Report Card
                    </button>
                </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div>
                    <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Campus Branch</label>
                    <select
                        value={branchFilter}
                        onChange={(e) => setBranchFilter(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                    >
                        <option value="ALL">All Campus Branches (4)</option>
                        <option value="br-accra">Accra Central Campus (Dansoman)</option>
                        <option value="br-kumasi">Kumasi Branch (Ahodwo)</option>
                        <option value="br-takoradi">Takoradi Campus</option>
                        <option value="br-capecoast">Cape Coast Campus</option>
                    </select>
                </div>

                <div>
                    <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Class Level</label>
                    <select
                        value={levelFilter}
                        onChange={(e) => setLevelFilter(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                    >
                        <option value="ALL">All Class Levels (Creche to JHS 3)</option>
                        <option value="Creche">Creche</option>
                        <option value="Nursery 1">Nursery 1</option>
                        <option value="Nursery 2">Nursery 2</option>
                        <option value="KG 1">Kindergarten 1</option>
                        <option value="KG 2">Kindergarten 2</option>
                        <option value="Primary 1">Primary 1</option>
                        <option value="Primary 2">Primary 2</option>
                        <option value="Primary 3">Primary 3</option>
                        <option value="Primary 4">Primary 4</option>
                        <option value="Primary 5">Primary 5</option>
                        <option value="Primary 6">Primary 6</option>
                        <option value="JHS 1">JHS 1</option>
                        <option value="JHS 2">JHS 2</option>
                        <option value="JHS 3">JHS 3</option>
                    </select>
                </div>

                <div>
                    <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Select Student</label>
                    <select
                        value={selectedStudentId}
                        onChange={(e) => {
                            setSelectedStudentId(e.target.value);
                            setViewMode('CARD');
                        }}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                    >
                        {filteredStudents.map((st) => (
                            <option key={st.id} value={st.id}>
                                {st.fullName} — {st.level} ({st.admissionNo})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Search Student Name / ID</label>
                    <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                            type="text"
                            placeholder="Type student name or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-white"
                        />
                    </div>
                </div>
            </div>

            {/* VIEW MODE 1: ALL STUDENTS REGISTRY TABLE */}
            {viewMode === 'LIST' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                            All Enrolled Students Terminal Report Status ({filteredStudents.length} Students Found)
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Admission No</th>
                                    <th className="p-3">Student Full Name</th>
                                    <th className="p-3">Level / Stream</th>
                                    <th className="p-3">Campus Branch</th>
                                    <th className="p-3 text-center">Average Score</th>
                                    <th className="p-3 text-center">Class Position</th>
                                    <th className="p-3 text-center">Report Card Status</th>
                                    <th className="p-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredStudents.map((st, idx) => (
                                    <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                        <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400">{st.admissionNo}</td>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{st.fullName}</td>
                                        <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">{st.level} ({st.classStream})</td>
                                        <td className="p-3 text-slate-500">{st.branchName}</td>
                                        <td className="p-3 text-center font-mono font-black text-slate-900 dark:text-white">88.4%</td>
                                        <td className="p-3 text-center font-mono font-bold text-amber-600">#{idx + 1}</td>
                                        <td className="p-3 text-center">
                                            <span className="px-2.5 py-1 bg-sky-100 text-sky-900 font-extrabold text-[10px] rounded-full">
                                                APPROVED & PUBLISHED
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            <button
                                                onClick={() => {
                                                    setSelectedStudentId(st.id);
                                                    setViewMode('CARD');
                                                }}
                                                className="px-3 py-1 bg-sky-800 hover:bg-sky-900 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                                            >
                                                View Report Card
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* VIEW MODE 2: PRINTABLE TERMINAL REPORT CARD SHEET */}
            {viewMode === 'CARD' && selectedStudent && (
                <div className="space-y-4 max-w-4xl mx-auto">
                    <div className="flex items-center justify-between no-print">
                        <button
                            onClick={() => setViewMode('LIST')}
                            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                        >
                            <Users className="w-4 h-4 text-sky-600" /> ← Back to All Students Registry
                        </button>
                        <span className="text-xs text-slate-500 font-semibold">
                            Viewing Report Card for: <strong className="text-slate-900 dark:text-white">{selectedStudent.fullName}</strong>
                        </span>
                    </div>

                    <div className="bg-white rounded-3xl p-8 border-2 border-sky-900 shadow-xl space-y-6 print-card">
                        {/* School Header */}
                        <div className="text-center border-b-2 border-sky-900 pb-6 space-y-2">
                            <div className="w-14 h-14 bg-sky-900 text-pink-400 font-serif font-black text-2xl rounded-2xl flex items-center justify-center mx-auto shadow-md">
                                DL
                            </div>
                            <h1 className="font-serif text-2xl md:text-3xl font-black tracking-tight text-sky-950 uppercase">
                                DEEPER LIFE SCHOOLS GHANA
                            </h1>
                            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                                {selectedStudent.branchName} • OFFICIAL TERMINAL PERFORMANCE REPORT
                            </p>
                            <span className="text-xs font-semibold bg-sky-50 text-sky-900 px-3 py-1 rounded-full border border-sky-200 inline-block">
                                {selectedTerm} • Academic Session {academicYear}
                            </span>
                        </div>

                        {/* Student Profile Metadata Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-sans">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Student Name</span>
                                <strong className="text-slate-900 text-sm font-bold">{selectedStudent.fullName}</strong>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Admission No</span>
                                <strong className="text-sky-900 text-sm font-mono font-bold">{selectedStudent.admissionNo}</strong>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Class / Stream</span>
                                <strong className="text-slate-800 font-bold">{selectedStudent.level} ({selectedStudent.classStream})</strong>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Class Position</span>
                                <strong className="text-amber-600 text-sm font-bold font-serif">1st out of 42</strong>
                            </div>
                        </div>

                        {/* Subject Scores Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-sans border border-slate-200 rounded-xl">
                                <thead className="bg-sky-950 text-white font-bold uppercase text-[10px] tracking-wider">
                                    <tr>
                                        <th className="p-3">Subject Catalogue</th>
                                        <th className="p-3 text-center">Classwork (10)</th>
                                        <th className="p-3 text-center">Homework (10)</th>
                                        <th className="p-3 text-center">Project (10)</th>
                                        <th className="p-3 text-center">Midterm (10)</th>
                                        <th className="p-3 text-center">Exam (60)</th>
                                        <th className="p-3 text-center">Total (100)</th>
                                        <th className="p-3 text-center">WAEC Grade</th>
                                        <th className="p-3">Teacher Remarks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {studentScores.map((sc) => (
                                        <tr key={sc.id} className="hover:bg-slate-50">
                                            <td className="p-3 font-bold text-slate-900">{sc.subject}</td>
                                            <td className="p-3 text-center font-mono">{sc.classWorkScore}</td>
                                            <td className="p-3 text-center font-mono">{sc.homeworkScore}</td>
                                            <td className="p-3 text-center font-mono">{sc.projectScore}</td>
                                            <td className="p-3 text-center font-mono">{sc.midTermScore}</td>
                                            <td className="p-3 text-center font-mono">{sc.examScore}</td>
                                            <td className="p-3 text-center font-mono font-bold text-slate-900 text-sm">{sc.totalScore}%</td>
                                            <td className="p-3 text-center">
                                                <span className="bg-sky-800 text-pink-300 font-extrabold text-xs px-2 py-0.5 rounded">
                                                    {sc.grade}
                                                </span>
                                            </td>
                                            <td className="p-3 italic text-slate-600 text-[11px]">{sc.remarks}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Performance Summary Banner */}
                        <div className="grid grid-cols-3 gap-4 bg-sky-50 p-4 rounded-2xl border border-sky-200 text-center text-xs font-sans">
                            <div>
                                <span className="text-slate-500 font-bold block uppercase text-[10px]">Total Aggregate Score</span>
                                <strong className="text-lg font-serif font-black text-sky-950">{totalScoreSum} / 400</strong>
                            </div>
                            <div>
                                <span className="text-slate-500 font-bold block uppercase text-[10px]">Class Average Score</span>
                                <strong className="text-lg font-serif font-black text-sky-950">{averageScore}%</strong>
                            </div>
                            <div>
                                <span className="text-slate-500 font-bold block uppercase text-[10px]">Next Term Reopening</span>
                                <strong className="text-lg font-serif font-black text-amber-600">Sept 08, 2026</strong>
                            </div>
                        </div>

                        {/* Comments & Sign-off */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-xs font-sans">
                            <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <span className="font-bold text-slate-700 block">Class Teacher Remarks:</span>
                                <p className="italic text-slate-600">
                                    "An exceptional student with outstanding leadership and speed in problem solving."
                                </p>
                                <span className="block font-bold text-slate-900 text-right mt-2">— Mr. Francis Boakye</span>
                            </div>

                            <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <span className="font-bold text-slate-700 block">Headteacher Remarks & Approval:</span>
                                <p className="italic text-slate-600">
                                    "Promoted to next class level with distinction. Keep up the high academic standard."
                                </p>
                                <span className="block font-bold text-slate-900 text-right mt-2">— Mrs. Grace Kamau, Principal</span>
                            </div>
                        </div>

                        {/* Verification QR Code Footer */}
                        <div className="flex items-center justify-between pt-6 border-t-2 border-sky-900 text-[10px] font-sans">
                            <div className="flex items-center gap-3">
                                <div className="w-14 h-14 bg-slate-900 text-pink-400 p-1.5 rounded-lg flex items-center justify-center">
                                    <QrCode className="w-10 h-10" />
                                </div>
                                <div>
                                    <strong className="block text-slate-900 font-mono">VERIFICATION HASH: 8f9a2b1c-2026-DLS</strong>
                                    <span className="text-slate-400">Scan QR Code to verify report card authenticity via DL Ghana Portal</span>
                                </div>
                            </div>

                            <div className="text-right">
                                <span className="font-bold text-sky-900 block">OFFICIAL DIGITAL SEAL</span>
                                <span className="text-slate-400">Signed: July 29, 2026</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
