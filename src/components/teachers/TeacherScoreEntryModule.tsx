import React, { useState, useEffect } from 'react';
import {
    FileCheck,
    CheckCircle2,
    Save,
    Search,
    Filter,
    Award,
    Sparkles,
    BookOpen,
    Users,
    AlertCircle,
    Download,
    Printer,
    Edit3,
    ArrowRight
} from 'lucide-react';
import { Student, AssessmentRecord, User } from '../../types';
import { useModal } from '../../context/ModalContext';
import { calculateWaecGrade } from '../../utils/validation';
import { printTableReport } from '../../utils/printUtils';

interface TeacherScoreEntryProps {
    students: Student[];
    assessments: AssessmentRecord[];
    onSaveAssessmentScore: (record: AssessmentRecord) => Promise<void> | void;
    currentUser: User;
}

export const TeacherScoreEntryModule: React.FC<TeacherScoreEntryProps> = ({
    students,
    assessments,
    onSaveAssessmentScore,
    currentUser,
}) => {
    const { showAlert } = useModal();
    const [selectedLevel, setSelectedLevel] = useState<string>('Primary 4');
    const [selectedStream, setSelectedStream] = useState<string>('Primary 4 Gold');
    const [selectedSubject, setSelectedSubject] = useState<string>('Mathematics');
    const [selectedTerm, setSelectedTerm] = useState<string>('Term 3');
    const [academicYear, setAcademicYear] = useState<string>('2025/2026');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

    // Scoped students matching teacher selection
    const classStudents = students.filter((s) => {
        const matchesLevel = !selectedLevel || s.level === selectedLevel;
        const matchesSearch =
            !searchTerm ||
            s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesLevel && matchesSearch;
    });

    // Local state for marksheets being edited
    const [scoreMap, setScoreMap] = useState<Record<string, AssessmentRecord>>({});

    // Initialize or load score entries into local state
    useEffect(() => {
        const newMap: Record<string, AssessmentRecord> = {};
        classStudents.forEach((student) => {
            const existing = assessments.find(
                (a) => a.studentId === student.id && a.subject === selectedSubject && a.term === selectedTerm
            );

            if (existing) {
                newMap[student.id] = { ...existing };
            } else {
                newMap[student.id] = {
                    id: `ass-${student.id}-${selectedSubject.toLowerCase().replace(/\s+/g, '-')}`,
                    studentId: student.id,
                    studentName: student.fullName,
                    classStream: student.classStream || selectedStream,
                    subject: selectedSubject,
                    term: selectedTerm,
                    academicYear,
                    classWorkScore: 8,
                    homeworkScore: 8,
                    projectScore: 8,
                    midTermScore: 8,
                    examScore: 48,
                    totalScore: 80,
                    grade: 'A1',
                    remarks: 'Excellent mastery of concepts',
                    teacherId: currentUser.id,
                    dateEntered: new Date().toISOString().split('T')[0],
                };
            }
        });
        setScoreMap(newMap);
    }, [selectedLevel, selectedSubject, selectedTerm, students.length, assessments]);

    // Handle live input change with bounds clamping
    const handleScoreChange = (
        studentId: string,
        field: keyof AssessmentRecord,
        rawVal: number,
        maxAllowed: number
    ) => {
        const clampedVal = Math.min(Math.max(0, isNaN(rawVal) ? 0 : rawVal), maxAllowed);

        setScoreMap((prev) => {
            const current = prev[studentId];
            if (!current) return prev;

            const updated = { ...current, [field]: clampedVal };

            // Recompute Total & WAEC Grade
            const cw = field === 'classWorkScore' ? clampedVal : updated.classWorkScore || 0;
            const hw = field === 'homeworkScore' ? clampedVal : updated.homeworkScore || 0;
            const proj = field === 'projectScore' ? clampedVal : updated.projectScore || 0;
            const mid = field === 'midTermScore' ? clampedVal : updated.midTermScore || 0;
            const exam = field === 'examScore' ? clampedVal : updated.examScore || 0;

            const total = cw + hw + proj + mid + exam;
            const { grade, remark } = calculateWaecGrade(total);

            updated.totalScore = total;
            updated.grade = grade;
            if (!updated.remarks || updated.remarks.startsWith('Excellent') || updated.remarks.startsWith('Very Good') || updated.remarks.startsWith('Credit') || updated.remarks.startsWith('Needs')) {
                updated.remarks = remark;
            }

            return { ...prev, [studentId]: updated };
        });
    };

    // Handle Teacher Remarks input
    const handleRemarksChange = (studentId: string, remarkText: string) => {
        setScoreMap((prev) => {
            const current = prev[studentId];
            if (!current) return prev;
            return { ...prev, [studentId]: { ...current, remarks: remarkText } };
        });
    };

    // Batch Save Marksheet to DB
    const handleSaveAllScores = async () => {
        setIsSaving(true);
        setSaveSuccessMsg(null);
        try {
            const recordsToSave = Object.values(scoreMap);
            for (const record of recordsToSave) {
                await onSaveAssessmentScore(record);
            }
            setSaveSuccessMsg(`Marksheet successfully saved! Updated ${recordsToSave.length} student grade entries.`);
            showAlert({
                title: 'Scores Saved & Synchronized',
                message: `Class assessment marks for ${selectedSubject} (${selectedTerm}) have been saved to database.`,
                variant: 'success',
            });
        } catch (err: any) {
            showAlert({
                title: 'Save Failed',
                message: err.message || 'Failed to save scores to database.',
                variant: 'error',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header Banner */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                            Teacher Grading Desk
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">{currentUser.fullName}</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <Edit3 className="w-6 h-6 text-pink-600" />
                        Score Entry & Continuous Assessment Marksheet
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Record homework, classwork, midterm, and final examination marks for your assigned class streams.
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => {
                            const entries = Object.values(scoreMap);
                            const headers = ['Student Name', 'Classwork (10)', 'Homework (10)', 'Project (10)', 'Midterm (10)', 'Exam (60)', 'Total', 'Grade', 'Remarks'];
                            const rows = classStudents.map(st => {
                                const e = scoreMap[st.id];
                                if (!e) return [st.fullName, '-', '-', '-', '-', '-', '-', '-', '-'];
                                return [
                                    st.fullName,
                                    e.classWorkScore,
                                    e.homeworkScore,
                                    e.projectScore,
                                    e.midTermScore,
                                    e.examScore,
                                    `${e.totalScore}%`,
                                    e.grade,
                                    e.remarks || ''
                                ];
                            });
                            printTableReport(
                                `${selectedSubject} Marksheet — ${selectedLevel}`,
                                `${selectedTerm} • ${academicYear} • Teacher: ${currentUser.fullName}`,
                                headers,
                                rows
                            );
                        }}
                        className="px-4 py-2.5 bg-slate-700 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer border-b-2 border-slate-900"
                    >
                        <Printer className="w-4 h-4" /> Print Marksheet
                    </button>
                    <button
                        onClick={handleSaveAllScores}
                        disabled={isSaving}
                        className="px-4 py-2.5 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white rounded-xl font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer border-b-2 border-pink-800"
                    >
                        <Save className="w-4 h-4" />
                        {isSaving ? 'Saving Scores...' : 'Save & Publish Marksheet'}
                    </button>
                </div>
            </div>

            {/* Success Alert Notice */}
            {saveSuccessMsg && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl flex items-center justify-between text-emerald-900 dark:text-emerald-200 font-medium">
                    <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{saveSuccessMsg}</span>
                    </div>
                    <button
                        onClick={() => setSaveSuccessMsg(null)}
                        className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Selector Toolbar */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Class Level</label>
                    <select
                        value={selectedLevel}
                        onChange={(e) => setSelectedLevel(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-bold"
                    >
                        <option value="Primary 1">Primary 1</option>
                        <option value="Primary 3">Primary 3</option>
                        <option value="Primary 4">Primary 4</option>
                        <option value="Primary 5">Primary 5</option>
                        <option value="JHS 1">JHS 1</option>
                        <option value="JHS 2">JHS 2</option>
                        <option value="JHS 3">JHS 3</option>
                    </select>
                </div>

                <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Subject Catalogue</label>
                    <select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-bold"
                    >
                        <option value="Mathematics">Mathematics</option>
                        <option value="English Language">English Language</option>
                        <option value="Integrated Science">Integrated Science</option>
                        <option value="Social Studies">Social Studies</option>
                        <option value="ICT / Computer Studies">ICT / Computer Studies</option>
                        <option value="Ghanaian Language (Twi)">Ghanaian Language (Twi)</option>
                        <option value="Creative Arts & Design">Creative Arts & Design</option>
                        <option value="Religious & Moral Education">Religious & Moral Education (RME)</option>
                    </select>
                </div>

                <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Academic Term</label>
                    <select
                        value={selectedTerm}
                        onChange={(e) => setSelectedTerm(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-bold"
                    >
                        <option value="Term 1">Term 1 (First Term)</option>
                        <option value="Term 2">Term 2 (Second Term)</option>
                        <option value="Term 3">Term 3 (Third Term)</option>
                    </select>
                </div>

                <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Academic Session</label>
                    <input
                        type="text"
                        disabled
                        value={academicYear}
                        className="w-full p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 rounded-xl font-mono font-bold"
                    />
                </div>

                <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Filter Student</label>
                    <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                            type="text"
                            placeholder="Student Name or Roll No..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-medium"
                        />
                    </div>
                </div>
            </div>

            {/* Assessment Breakdown Policy Info Bar */}
            <div className="bg-sky-50 dark:bg-sky-950/40 p-3.5 rounded-2xl border border-sky-200 dark:border-sky-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-sky-900 dark:text-sky-300 font-bold">
                    <BookOpen className="w-4 h-4 text-sky-600" />
                    <span>Active Continuous Assessment (CA) Weight Allocation:</span>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2.5 py-0.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg font-mono font-bold border border-sky-200 dark:border-sky-800">
                        Classwork: 10%
                    </span>
                    <span className="px-2.5 py-0.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg font-mono font-bold border border-sky-200 dark:border-sky-800">
                        Homework: 10%
                    </span>
                    <span className="px-2.5 py-0.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg font-mono font-bold border border-sky-200 dark:border-sky-800">
                        Project: 10%
                    </span>
                    <span className="px-2.5 py-0.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg font-mono font-bold border border-sky-200 dark:border-sky-800">
                        Midterm: 10%
                    </span>
                    <span className="px-2.5 py-0.5 bg-pink-100 dark:bg-pink-950 text-pink-900 dark:text-pink-300 rounded-lg font-mono font-bold border border-pink-300 dark:border-pink-800">
                        Final Exam: 60%
                    </span>
                </div>
            </div>

            {/* Marksheet Grid Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-sky-600" />
                        Class Roster — {selectedSubject} ({classStudents.length} Students)
                    </h3>
                    <span className="text-[11px] text-slate-500 font-semibold">
                        Automatic WAEC / GES Grading Engine Active
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-3">Admission No</th>
                                <th className="p-3">Student Name</th>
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
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {classStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="p-8 text-center text-slate-400 italic">
                                        No students found matching your selected class level.
                                    </td>
                                </tr>
                            ) : (
                                classStudents.map((st) => {
                                    const entry = scoreMap[st.id] || {
                                        classWorkScore: 0,
                                        homeworkScore: 0,
                                        projectScore: 0,
                                        midTermScore: 0,
                                        examScore: 0,
                                        totalScore: 0,
                                        grade: 'F9',
                                        remarks: '',
                                    };

                                    return (
                                        <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                            <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400">
                                                {st.admissionNo}
                                            </td>
                                            <td className="p-3 font-bold text-slate-900 dark:text-white">
                                                {st.fullName}
                                            </td>
                                            <td className="p-3 text-center">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={10}
                                                    value={entry.classWorkScore}
                                                    onChange={(e) => handleScoreChange(st.id, 'classWorkScore', parseFloat(e.target.value), 10)}
                                                    className="w-14 p-1.5 text-center font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                                                />
                                            </td>
                                            <td className="p-3 text-center">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={10}
                                                    value={entry.homeworkScore}
                                                    onChange={(e) => handleScoreChange(st.id, 'homeworkScore', parseFloat(e.target.value), 10)}
                                                    className="w-14 p-1.5 text-center font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                                                />
                                            </td>
                                            <td className="p-3 text-center">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={10}
                                                    value={entry.projectScore}
                                                    onChange={(e) => handleScoreChange(st.id, 'projectScore', parseFloat(e.target.value), 10)}
                                                    className="w-14 p-1.5 text-center font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                                                />
                                            </td>
                                            <td className="p-3 text-center">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={10}
                                                    value={entry.midTermScore}
                                                    onChange={(e) => handleScoreChange(st.id, 'midTermScore', parseFloat(e.target.value), 10)}
                                                    className="w-14 p-1.5 text-center font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                                                />
                                            </td>
                                            <td className="p-3 text-center">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={60}
                                                    value={entry.examScore}
                                                    onChange={(e) => handleScoreChange(st.id, 'examScore', parseFloat(e.target.value), 60)}
                                                    className="w-16 p-1.5 text-center font-mono font-black bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-800 text-pink-900 dark:text-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500"
                                                />
                                            </td>
                                            <td className="p-3 text-center font-mono font-black text-sm text-slate-900 dark:text-white">
                                                {entry.totalScore}%
                                            </td>
                                            <td className="p-3 text-center">
                                                <span className={`px-2.5 py-1 font-mono font-extrabold text-xs rounded-lg ${entry.totalScore >= 80
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : entry.totalScore >= 60
                                                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                                            : entry.totalScore >= 50
                                                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                                    }`}>
                                                    {entry.grade}
                                                </span>
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="text"
                                                    placeholder="Teacher remark..."
                                                    value={entry.remarks || ''}
                                                    onChange={(e) => handleRemarksChange(st.id, e.target.value)}
                                                    className="w-full p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs"
                                                />
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                    <button
                        onClick={handleSaveAllScores}
                        disabled={isSaving}
                        className="px-5 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-black rounded-xl shadow transition flex items-center gap-2 cursor-pointer border-b-2 border-pink-800"
                    >
                        <Save className="w-4 h-4" />
                        Save Marksheet to Database
                    </button>
                </div>
            </div>
        </div>
    );
};
