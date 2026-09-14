import React, { useState } from 'react';
import {
    Users, GraduationCap, TrendingUp, TrendingDown, Search,
    CheckCircle2, AlertCircle, Award, BookOpen, UserCheck,
    BarChart3, Filter, Eye
} from 'lucide-react';
import { Student, Branch } from '../../types';

interface HeadteacherStudentBodyPageProps {
    students: Student[];
    branches: Branch[];
}

export function HeadteacherStudentBodyPage({ students, branches }: HeadteacherStudentBodyPageProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterLevel, setFilterLevel] = useState<string>('all');

    const levels = ['all', 'Creche', 'Nursery 1', 'Nursery 2', 'KG 1', 'KG 2', 'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6', 'JHS 1', 'JHS 2', 'JHS 3'];

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesLevel = filterLevel === 'all' || s.level === filterLevel;
        return matchesSearch && matchesLevel;
    });

    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'ACTIVE').length;
    const avgAttendance = students.length > 0
        ? (students.reduce((sum, s) => sum + s.attendancePercent, 0) / students.length).toFixed(1)
        : '0';
    const totalOwing = students.reduce((sum, s) => sum + s.feesBalance, 0);
    const maleCount = students.filter(s => s.gender === 'Male').length;
    const femaleCount = students.filter(s => s.gender === 'Female').length;

    // Group by level
    const levelGroups: Record<string, Student[]> = {};
    students.forEach(s => {
        if (!levelGroups[s.level]) levelGroups[s.level] = [];
        levelGroups[s.level].push(s);
    });

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-950 via-orange-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-amber-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <GraduationCap className="w-3.5 h-3.5" /> Headteacher Student Overview
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            School Student Body — Academic Profile
                        </h1>
                        <p className="text-[11px] text-amber-200 mt-0.5">
                            Enrolment Analytics, Performance Overview & Welfare Monitoring • Term 3, 2025/2026
                        </p>
                    </div>
                </div>
            </div>

            {/* Academic Overview Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Enrolled</span>
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white block mt-1">{totalStudents}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                        <TrendingUp className="w-3 h-3" /> +12 this term
                    </span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Active</span>
                    <span className="text-2xl font-extrabold text-emerald-600 block mt-1">{activeStudents}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Currently attending</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Male</span>
                    <span className="text-2xl font-extrabold text-blue-600 block mt-1">{maleCount}</span>
                    <span className="text-[10px] text-blue-600 font-semibold block mt-1">{totalStudents > 0 ? Math.round((maleCount / totalStudents) * 100) : 0}% of body</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Female</span>
                    <span className="text-2xl font-extrabold text-pink-600 block mt-1">{femaleCount}</span>
                    <span className="text-[10px] text-pink-600 font-semibold block mt-1">{totalStudents > 0 ? Math.round((femaleCount / totalStudents) * 100) : 0}% of body</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Avg Attendance</span>
                    <span className="text-2xl font-extrabold text-indigo-600 block mt-1">{avgAttendance}%</span>
                    <span className="text-[10px] text-indigo-600 font-semibold block mt-1">School average</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Fees Owing</span>
                    <span className="text-2xl font-extrabold text-red-600 block mt-1">GHS {totalOwing.toLocaleString()}</span>
                    <span className="text-[10px] text-red-600 font-semibold block mt-1">{students.filter(s => s.feesBalance > 0).length} students</span>
                </div>
            </div>

            {/* Class Distribution */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                    <BarChart3 className="w-4 h-4 text-amber-600" /> Enrolment by Class Level
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                    {Object.entries(levelGroups).map(([level, group]) => (
                        <div key={level} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700">
                            <span className="text-[10px] font-bold text-slate-500 uppercase block">{level}</span>
                            <span className="text-lg font-extrabold text-slate-900 dark:text-white block mt-1">{group.length}</span>
                            <span className="text-[10px] text-slate-400 block">students</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Search & Filter */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by student name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                </div>
                <select
                    value={filterLevel}
                    onChange={(e) => setFilterLevel(e.target.value)}
                    className="px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                >
                    {levels.map(l => (
                        <option key={l} value={l}>{l === 'all' ? 'All Levels' : l}</option>
                    ))}
                </select>
            </div>

            {/* Student Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">#</th>
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">Student</th>
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">Level / Class</th>
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">Gender</th>
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">Attendance</th>
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">Fee Status</th>
                                <th className="text-left p-4 text-[10px] font-extrabold text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, idx) => (
                                <tr key={student.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="p-4 text-xs font-mono text-slate-400">{idx + 1}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <img src={student.photoUrl} alt="" className="w-9 h-9 rounded-lg object-cover" />
                                            <div>
                                                <span className="text-xs font-bold text-slate-900 dark:text-white block">{student.fullName}</span>
                                                <span className="text-[10px] text-slate-400">{student.admissionNo}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{student.level}</span>
                                        <span className="text-[10px] text-slate-400 block">{student.classStream}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${student.gender === 'Male' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                                            }`}>{student.gender}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-xs font-bold ${student.attendancePercent >= 95 ? 'text-emerald-600' :
                                            student.attendancePercent >= 85 ? 'text-amber-600' : 'text-red-600'
                                            }`}>{student.attendancePercent}%</span>
                                    </td>
                                    <td className="p-4">
                                        {student.feesBalance === 0 ? (
                                            <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                                                <CheckCircle2 className="w-3 h-3" /> Paid
                                            </span>
                                        ) : (
                                            <span className="text-[10px] font-bold text-red-600">
                                                GHS {student.feesBalance} owing
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${student.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                            }`}>{student.status}</span>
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
