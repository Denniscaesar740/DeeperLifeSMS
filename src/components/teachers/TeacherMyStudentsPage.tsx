import React, { useState } from 'react';
import {
    Users, Search, BookOpen, CheckCircle2, AlertCircle,
    Phone, Mail, Award, TrendingUp, FileText, Eye
} from 'lucide-react';
import { Student, AssessmentRecord, User } from '../../types';

interface TeacherMyStudentsPageProps {
    students: Student[];
    assessments: AssessmentRecord[];
    currentUser?: User;
}

export function TeacherMyStudentsPage({ students, assessments, currentUser }: TeacherMyStudentsPageProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

    // Teacher's assigned class list
    const assignedClasses = (currentUser?.classesAssigned && currentUser.classesAssigned.length > 0)
        ? currentUser.classesAssigned
        : ['JHS 1 Gold'];

    const classStudents = students.filter(s =>
        assignedClasses.some(ac =>
            s.classStream === ac || s.level === ac || ac.includes(s.level) || s.classStream?.includes(ac)
        )
    );
    const filtered = classStudents.filter(s =>
        s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const avgAttendance = classStudents.length > 0
        ? (classStudents.reduce((sum, s) => sum + s.attendancePercent, 0) / classStudents.length).toFixed(1)
        : '0';

    const getStudentAssessments = (studentId: string) =>
        assessments.filter(a => a.studentId === studentId);

    const getGradeColor = (grade: string) => {
        if (grade.startsWith('A')) return 'text-emerald-600 bg-emerald-50';
        if (grade.startsWith('B')) return 'text-blue-600 bg-blue-50';
        if (grade.startsWith('C')) return 'text-amber-600 bg-amber-50';
        return 'text-red-600 bg-red-50';
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-blue-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-blue-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Users className="w-3.5 h-3.5" /> My Assigned Students
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            {assignedClasses.join(', ')} — Class Register
                        </h1>
                        <p className="text-[11px] text-blue-200 mt-0.5">
                            {currentUser?.fullName || 'Assigned Teacher'} • Form Teacher • Term 3, 2025/2026 Academic Session
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <div className="bg-blue-800/50 rounded-xl px-3 py-1 text-center border border-blue-700/50">
                            <span className="text-lg font-black text-white block leading-tight">{classStudents.length}</span>
                            <span className="text-[9px] text-blue-300 font-bold uppercase">Pupils</span>
                        </div>
                        <div className="bg-emerald-800/50 rounded-xl px-3 py-1 text-center border border-emerald-700/50">
                            <span className="text-lg font-black text-emerald-300 block leading-tight">{avgAttendance}%</span>
                            <span className="text-[9px] text-emerald-300 font-bold uppercase">Avg Attendance</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Total Students</span>
                            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{classStudents.length}</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Fully Paid Fees</span>
                            <span className="text-2xl font-extrabold text-emerald-600">{classStudents.filter(s => s.feesBalance === 0).length}</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Owing Balance</span>
                            <span className="text-2xl font-extrabold text-amber-600">{classStudents.filter(s => s.feesBalance > 0).length}</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Subjects Taught</span>
                            <span className="text-2xl font-extrabold text-indigo-600">2</span>
                            <span className="text-[10px] text-slate-400 block">Math & ICT</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                            <BookOpen className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search student by name or admission number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Student List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filtered.map((student, idx) => {
                    const studentAssessments = getStudentAssessments(student.id);
                    const avgScore = studentAssessments.length > 0
                        ? Math.round(studentAssessments.reduce((sum, a) => sum + a.totalScore, 0) / studentAssessments.length)
                        : null;

                    return (
                        <div
                            key={student.id}
                            className={`bg-white dark:bg-slate-900 rounded-2xl border shadow-sm p-5 hover:shadow-md transition-all cursor-pointer ${selectedStudent?.id === student.id
                                ? 'border-blue-500 ring-2 ring-blue-200'
                                : 'border-slate-200 dark:border-slate-800'
                                }`}
                            onClick={() => setSelectedStudent(selectedStudent?.id === student.id ? null : student)}
                        >
                            <div className="flex items-start gap-4">
                                <div className="relative">
                                    <img
                                        src={student.photoUrl}
                                        alt={student.fullName}
                                        className="w-14 h-14 rounded-xl object-cover ring-2 ring-slate-100 dark:ring-slate-800"
                                    />
                                    <span className="absolute -bottom-1 -right-1 text-[10px] font-black bg-slate-900 text-white px-1.5 py-0.5 rounded">
                                        #{idx + 1}
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{student.fullName}</h3>
                                    <p className="text-[11px] text-slate-500 mt-0.5">{student.admissionNo} • {student.gender} • Age {student.age}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${student.attendancePercent >= 95 ? 'bg-emerald-50 text-emerald-700' :
                                            student.attendancePercent >= 85 ? 'bg-amber-50 text-amber-700' :
                                                'bg-red-50 text-red-700'
                                            }`}>
                                            {student.attendancePercent}% Attendance
                                        </span>
                                        {avgScore !== null && (
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${avgScore >= 80 ? 'bg-emerald-50 text-emerald-700' :
                                                avgScore >= 60 ? 'bg-blue-50 text-blue-700' :
                                                    'bg-amber-50 text-amber-700'
                                                }`}>
                                                Avg Score: {avgScore}%
                                            </span>
                                        )}
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${student.feesBalance === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                                            }`}>
                                            {student.feesBalance === 0 ? '✓ Fees Paid' : `GHS ${student.feesBalance} Owing`}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Detail */}
                            {selectedStudent?.id === student.id && (
                                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="flex items-center gap-2 text-xs text-slate-600">
                                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                                            <span>{student.parentPhone}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-slate-600">
                                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                                            <span className="truncate">{student.parentEmail}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        <strong>Parent/Guardian:</strong> {student.parentName}
                                    </p>
                                    {student.medicalNotes && (
                                        <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
                                            <strong>Medical:</strong> {student.medicalNotes}
                                        </p>
                                    )}
                                    {studentAssessments.length > 0 && (
                                        <div className="space-y-1.5">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">Subject Scores:</span>
                                            {studentAssessments.map(a => (
                                                <div key={a.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2">
                                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{a.subject}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white">{a.totalScore}/100</span>
                                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getGradeColor(a.grade)}`}>{a.grade}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-semibold">No students found in your class</p>
                </div>
            )}
        </div>
    );
}
