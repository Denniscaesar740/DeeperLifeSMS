import React, { useState } from 'react';
import {
    GraduationCap,
    BookOpen,
    Calendar,
    Award,
    CheckCircle2,
    Clock,
    FileText,
    Receipt,
    Download,
    Upload,
    HelpCircle,
    Printer,
    Search,
    UserCheck,
    Bell,
    Check,
    AlertCircle,
    Book,
    FileCode,
    Sparkles,
    User,
    Shield,
    Phone,
    HeartPulse,
    ChevronRight,
    Play,
    FileSpreadsheet
} from 'lucide-react';
import { AssessmentRecord, Student } from '../../types';
import { useModal } from '../../context/ModalContext';
import { printOfficialReportCard } from '../../utils/printUtils';
import { exportAcademicTranscriptCSV } from '../../utils/exportUtils';

export type StudentSubTab =
    | 'overview'
    | 'dashboard'
    | 'subjects'
    | 'timetable'
    | 'assignments'
    | 'results'
    | 'reportcard'
    | 'attendance'
    | 'library'
    | 'announcements'
    | 'profile';

interface StudentDashboardProps {
    student?: Student;
    assessments?: AssessmentRecord[];
    activeTab?: StudentSubTab;
}

export function StudentDashboard({
    student,
    assessments = [],
    activeTab = 'overview',
}: StudentDashboardProps) {
    const { showAlert } = useModal();
    const studentInfo: Student = student || {
        id: '',
        admissionNo: '',
        fullName: 'Student Portal',
        gender: 'Male',
        dateOfBirth: '',
        age: 0,
        level: 'Primary 1',
        classStream: 'N/A',
        branchId: '',
        branchName: '',
        photoUrl: '',
        status: 'ACTIVE',
        admissionDate: '',
        parentName: '',
        parentPhone: '',
        parentEmail: '',
        emergencyPhone: '',
        feesBilled: 0,
        feesPaid: 0,
        feesBalance: 0,
        attendancePercent: 0,
    };

    // State for interactive Quiz Simulator
    const [selectedQuizAns, setSelectedQuizAns] = useState<Record<number, string>>({});
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [quizScore, setQuizScore] = useState(0);

    // State for Assignment Submit Modal
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<string>('');
    const [submissionFile, setSubmissionFile] = useState<string>('');

    // State for Library Search
    const [libSearch, setLibSearch] = useState('');

    const subjectsList = [
        { code: 'MTH-101', title: 'Core Mathematics', teacher: 'Mr. Francis Boakye', periods: 6, progress: 85, room: 'Lab 2' },
        { code: 'ENG-101', title: 'English Language & Literature', teacher: 'Mrs. Deborah Adjei', periods: 5, progress: 90, room: 'Class 1A' },
        { code: 'SCI-101', title: 'Integrated Science', teacher: 'Mrs. Deborah Adjei', periods: 5, progress: 80, room: 'Science Lab 1' },
        { code: 'SOC-101', title: 'Social Studies', teacher: 'Mr. Emmanuel Mensah', periods: 4, progress: 75, room: 'Class 1A' },
        { code: 'ICT-101', title: 'ICT & Scratch Coding', teacher: 'Mr. Francis Boakye', periods: 4, progress: 95, room: 'Computer Lab' },
        { code: 'RME-101', title: 'Religious & Moral Education (RME)', teacher: 'Pastor Emmanuel Mensah', periods: 3, progress: 92, room: 'Main Hall' },
        { code: 'FRN-101', title: 'BECE French Language', teacher: 'Mme. Claire Dubois', periods: 3, progress: 70, room: 'Lang Lab' },
        { code: 'TWI-101', title: 'Ghanaian Language (Twi)', teacher: 'Oheneba Kwame Osei', periods: 3, progress: 88, room: 'Class 1A' },
        { code: 'CTE-101', title: 'Career Technology & Basic Design', teacher: 'Mr. Seth Appiah', periods: 4, progress: 82, room: 'Design Workshop' },
    ];

    const weeklyTimetable = [
        { day: 'Monday', slots: [{ time: '08:00 - 08:45 AM', subject: 'Core Mathematics', room: 'Lab 2', teacher: 'Mr. Boakye' }, { time: '08:45 - 09:30 AM', subject: 'English Language', room: 'Class 1A', teacher: 'Mrs. Adjei' }, { time: '10:00 - 10:45 AM', subject: 'Integrated Science', room: 'Sci Lab 1', teacher: 'Mrs. Adjei' }, { time: '11:00 - 11:45 AM', subject: 'ICT & Coding', room: 'Comp Lab', teacher: 'Mr. Boakye' }] },
        { day: 'Tuesday', slots: [{ time: '08:00 - 08:45 AM', subject: 'Social Studies', room: 'Class 1A', teacher: 'Mr. Mensah' }, { time: '08:45 - 09:30 AM', subject: 'BECE French', room: 'Lang Lab', teacher: 'Mme. Dubois' }, { time: '10:00 - 10:45 AM', subject: 'Core Mathematics', room: 'Lab 2', teacher: 'Mr. Boakye' }, { time: '11:00 - 11:45 AM', subject: 'RME', room: 'Main Hall', teacher: 'Pastor Mensah' }] },
        { day: 'Wednesday', slots: [{ time: '08:00 - 08:45 AM', subject: 'Integrated Science', room: 'Sci Lab 1', teacher: 'Mrs. Adjei' }, { time: '08:45 - 09:30 AM', subject: 'Career Technology', room: 'Design Shop', teacher: 'Mr. Appiah' }, { time: '10:00 - 10:45 AM', subject: 'English Language', room: 'Class 1A', teacher: 'Mrs. Adjei' }, { time: '11:00 - 11:45 AM', subject: 'Ghanaian Language (Twi)', room: 'Class 1A', teacher: 'Oheneba Osei' }] },
        { day: 'Thursday', slots: [{ time: '08:00 - 08:45 AM', subject: 'ICT & Coding', room: 'Comp Lab', teacher: 'Mr. Boakye' }, { time: '08:45 - 09:30 AM', subject: 'Core Mathematics', room: 'Lab 2', teacher: 'Mr. Boakye' }, { time: '10:00 - 10:45 AM', subject: 'Social Studies', room: 'Class 1A', teacher: 'Mr. Mensah' }, { time: '11:00 - 11:45 AM', subject: 'Integrated Science', room: 'Sci Lab 1', teacher: 'Mrs. Adjei' }] },
        { day: 'Friday', slots: [{ time: '08:00 - 08:45 AM', subject: 'English Language', room: 'Class 1A', teacher: 'Mrs. Adjei' }, { time: '08:45 - 09:30 AM', subject: 'RME', room: 'Main Hall', teacher: 'Pastor Mensah' }, { time: '10:00 - 11:30 AM', subject: 'Sports & STEM Club', room: 'Sports Oval', teacher: 'Coach Kojo' }] },
    ];

    const assignmentsList = [
        { id: 'asgn-1', title: 'Quadratic Equations Worksheet & Graphs', subject: 'Mathematics', dueDate: '2026-08-02', points: 20, status: 'PENDING', teacher: 'Mr. Boakye' },
        { id: 'asgn-2', title: 'Photosynthesis Experiment Practical Report', subject: 'Integrated Science', dueDate: '2026-07-31', points: 15, status: 'GRADED', score: '14/15', teacher: 'Mrs. Adjei' },
        { id: 'asgn-3', title: 'HTML & CSS Personal Bio Webpage', subject: 'ICT & Coding', dueDate: '2026-08-05', points: 30, status: 'SUBMITTED', teacher: 'Mr. Boakye' },
    ];

    const learningResources = [
        { title: 'GES NaCCA JHS 1 Mathematics Textbook PDF', subject: 'Mathematics', type: 'PDF Document', size: '14.2 MB' },
        { title: 'BECE Science Past Questions (2018 - 2025 Solved)', subject: 'Integrated Science', type: 'PDF Pamphlet', size: '8.5 MB' },
        { title: 'Scratch 3.0 Game Programming Video Tutorial', subject: 'ICT & Coding', type: 'MP4 Video', size: '45.0 MB' },
        { title: 'Cockcrow Literature Guide & Summary Notes', subject: 'English Language', type: 'PDF Document', size: '5.1 MB' },
    ];

    const quizQuestions = [
        { id: 1, question: 'Solve for x in the equation: 3x + 7 = 22', options: ['A) x = 3', 'B) x = 5', 'C) x = 6', 'D) x = 15'], correct: 'B) x = 5' },
        { id: 2, question: 'Which organelle is known as the powerhouse of the cell?', options: ['A) Nucleus', 'B) Ribosome', 'C) Mitochondria', 'D) Chloroplast'], correct: 'C) Mitochondria' },
        { id: 3, question: 'In HTML, which tag is used to create a hyperlink?', options: ['A) <link>', 'B) <a>', 'C) <href>', 'D) <url>'], correct: 'B) <a>' },
    ];

    const handleQuizOptionSelect = (qId: number, option: string) => {
        setSelectedQuizAns({ ...selectedQuizAns, [qId]: option });
    };

    const handleCalculateQuizScore = () => {
        let correctCount = 0;
        quizQuestions.forEach((q) => {
            if (selectedQuizAns[q.id] === q.correct) correctCount++;
        });
        setQuizScore(correctCount);
        setQuizSubmitted(true);
    };

    const handleFormSubmitAssignment = (e: React.FormEvent) => {
        e.preventDefault();
        showAlert({
            title: 'Homework Submitted',
            message: `Assignment "${selectedAssignment}" successfully uploaded! Sent to teacher for grading.`,
            variant: 'success'
        });
        setShowSubmitModal(false);
    };

    const libraryBooks: any[] = [];
    const filteredBooks = libraryBooks.filter((b) =>
        b.title.toLowerCase().includes(libSearch.toLowerCase()) ||
        b.author.toLowerCase().includes(libSearch.toLowerCase())
    );

    return (
        <div className="space-y-4 font-sans text-xs animate-in fade-in duration-300">
            {/* Top Student Header Card & Metrics - Shown ONLY on Overview and Dashboard */}
            {(activeTab === 'overview' || activeTab === 'dashboard' || (activeTab as string) === '') && (
                <>
                    <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-xl p-3 lg:p-3.5 shadow-md border border-sky-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
                        <div className="flex items-center gap-3 relative z-10">
                            <img
                                src={studentInfo.photoUrl}
                                alt={studentInfo.fullName}
                                className="w-11 h-11 rounded-lg object-cover border-2 border-pink-400 shadow"
                            />
                            <div>
                                <div className="flex items-center gap-1.5 text-pink-300 font-bold text-[9px] uppercase tracking-widest">
                                    <GraduationCap className="w-3 h-3 text-pink-400" /> Deeper Life Student Portal
                                </div>
                                <h1 className="text-base lg:text-lg font-serif font-black leading-tight">
                                    {studentInfo.fullName}
                                </h1>
                                <p className="text-[10px] text-sky-200 mt-0.5">
                                    Level: <strong className="text-amber-300">{studentInfo.level} ({studentInfo.classStream})</strong> • Admission No: <strong className="text-white font-mono">{studentInfo.admissionNo}</strong>
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 self-start md:self-auto relative z-10">
                            <div className="px-2.5 py-1 bg-sky-800/80 text-sky-200 text-[11px] font-bold rounded-lg border border-sky-700">
                                Class Rank: 1st out of 38
                            </div>
                            <div className="px-2.5 py-1 bg-pink-600 text-white text-[11px] font-extrabold rounded-lg shadow border-b-2 border-pink-700">
                                Fees: Paid in Full ₵
                            </div>
                        </div>
                    </div>

                    {/* Top Metrics Row */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-sans">
                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Term Overall GPA</span>
                                <strong className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5 block">90.5% (A1)</strong>
                                <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">Distinction Grade</span>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                                <Award className="w-5 h-5" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Attendance Record</span>
                                <strong className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5 block">{studentInfo.attendancePercent}%</strong>
                                <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">56 Days Present</span>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                                <UserCheck className="w-5 h-5" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registered Subjects</span>
                                <strong className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5 block">9 Courses</strong>
                                <span className="text-[10px] text-indigo-600 font-semibold mt-0.5 block">GES NaCCA Curriculum</span>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                                <BookOpen className="w-5 h-5" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Tasks</span>
                                <strong className="text-xl font-serif font-black text-amber-600 dark:text-amber-400 mt-0.5 block">1 Homework</strong>
                                <span className="text-[10px] text-amber-600 font-semibold mt-0.5 block">Due Math Worksheet</span>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center">
                                <Clock className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* SUB-TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <FileText className="w-5 h-5 text-emerald-600" /> Subject Performance Summary
                        </h3>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-sans">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                                        <th className="py-3 px-2">Subject</th>
                                        <th className="py-3 px-2">Class Score (40%)</th>
                                        <th className="py-3 px-2">Exam Score (60%)</th>
                                        <th className="py-3 px-2">Total Score</th>
                                        <th className="py-3 px-2">Grade</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {assessments.map((g) => (
                                        <tr key={g.id}>
                                            <td className="py-3 px-2 font-bold text-slate-900 dark:text-white">{g.subject}</td>
                                            <td className="py-3 px-2 text-slate-600 dark:text-slate-300 font-mono">{g.classWorkScore + g.homeworkScore + g.midTermScore + g.projectScore} / 40</td>
                                            <td className="py-3 px-2 text-slate-600 dark:text-slate-300 font-mono">{g.examScore} / 60</td>
                                            <td className="py-3 px-2 font-extrabold text-slate-900 dark:text-white font-mono">{g.totalScore}%</td>
                                            <td className="py-3 px-2 font-black text-emerald-600 dark:text-emerald-400">{g.grade}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Clock className="w-5 h-5 text-amber-500" /> Today's Class Schedule
                        </h3>

                        <div className="space-y-3">
                            {weeklyTimetable[0].slots.map((s, idx) => (
                                <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                                    <span className="text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-400">{s.time}</span>
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{s.subject}</h4>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{s.teacher} • {s.room}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 2: SUBJECTS */}
            {activeTab === 'subjects' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {subjectsList.map((sub) => (
                        <div key={sub.code} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">{sub.code}</span>
                                    <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white mt-0.5">{sub.title}</h3>
                                </div>
                                <span className="bg-emerald-100 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-full">{sub.periods} Periods/Wk</span>
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400">Teacher: <strong className="text-slate-800 dark:text-slate-200 font-semibold">{sub.teacher}</strong> • Room: {sub.room}</p>

                            <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex justify-between text-[11px] font-bold">
                                    <span className="text-slate-500">Syllabus Coverage:</span>
                                    <span className="text-emerald-700 dark:text-emerald-400">{sub.progress}%</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${sub.progress}%` }}></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* SUB-TAB 3: TIMETABLE */}
            {activeTab === 'timetable' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {weeklyTimetable.map((dayPlan) => (
                            <div key={dayPlan.day} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                                <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 text-center bg-slate-50 dark:bg-slate-800 py-1.5 rounded-lg">
                                    {dayPlan.day}
                                </h3>

                                <div className="space-y-2">
                                    {dayPlan.slots.map((s, i) => (
                                        <div key={i} className="p-3 bg-emerald-50/60 dark:bg-slate-800/80 rounded-xl border border-emerald-100 dark:border-slate-700 text-xs space-y-1">
                                            <span className="text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-400 block">{s.time}</span>
                                            <strong className="text-slate-900 dark:text-white font-bold block">{s.subject}</strong>
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{s.room}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SUB-TAB 4: ASSIGNMENTS */}
            {activeTab === 'assignments' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Continuous Assessment Homework & Project Tasks</h3>
                        <button
                            onClick={() => setShowSubmitModal(true)}
                            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow"
                        >
                            <Upload className="w-4 h-4" /> Submit Homework Solution
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {assignmentsList.map((asg) => (
                            <div key={asg.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                                <div className="flex justify-between items-start">
                                    <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase">{asg.subject}</span>
                                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${asg.status === 'GRADED' ? 'bg-emerald-100 text-emerald-900' : asg.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-900' : 'bg-rose-100 text-rose-900'
                                        }`}>
                                        {asg.status}
                                    </span>
                                </div>

                                <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">{asg.title}</h4>
                                <p className="text-xs text-slate-500">Teacher: {asg.teacher} • Due: <strong className="text-slate-800 dark:text-slate-200 font-mono">{asg.dueDate}</strong></p>

                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                                    <span className="text-slate-400 font-medium">Points: {asg.points} Marks</span>
                                    {asg.score && <strong className="text-emerald-600 font-bold">Score: {asg.score}</strong>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SUB-TAB 7: RESULTS */}
            {activeTab === 'results' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Continuous Assessment Terminal Breakdowns</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Subject</th>
                                    <th className="p-3">Classwork</th>
                                    <th className="p-3">Homework</th>
                                    <th className="p-3">Project</th>
                                    <th className="p-3">Mid-Term</th>
                                    <th className="p-3">Final Exam</th>
                                    <th className="p-3">Total Score</th>
                                    <th className="p-3">WAEC Grade</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {assessments.map((a) => (
                                    <tr key={a.id}>
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{a.subject}</td>
                                        <td className="p-3 font-mono">{a.classWorkScore}/10</td>
                                        <td className="p-3 font-mono">{a.homeworkScore}/10</td>
                                        <td className="p-3 font-mono">{a.projectScore}/10</td>
                                        <td className="p-3 font-mono">{a.midTermScore}/10</td>
                                        <td className="p-3 font-mono">{a.examScore}/60</td>
                                        <td className="p-3 font-mono font-black text-slate-900 dark:text-white">{a.totalScore}%</td>
                                        <td className="p-3 font-black text-emerald-600 dark:text-emerald-400">{a.grade}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SUB-TAB 8: REPORT CARD */}
            {activeTab === 'reportcard' && (
                <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-2xl space-y-6 text-slate-900 font-sans max-w-4xl mx-auto print-card">
                    <div className="border-b-2 border-emerald-950 pb-6 flex justify-between items-center">
                        <div>
                            <span className="text-[11px] font-extrabold text-amber-600 uppercase tracking-widest block">DEEPER LIFE SCHOOLS GHANA</span>
                            <h2 className="font-serif text-2xl font-black text-emerald-950">TERMINAL ACADEMIC REPORT CARD</h2>
                            <p className="text-xs text-slate-500 font-medium">Term 3 • Academic Year 2025/2026</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => exportAcademicTranscriptCSV(studentInfo, assessments)} className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer">
                                <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV
                            </button>
                            <button onClick={() => printOfficialReportCard(studentInfo, assessments)} className="px-4 py-2 bg-emerald-950 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer">
                                <Printer className="w-4 h-4 text-amber-300" /> Print Report Card (PDF)
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs bg-slate-50 p-4 rounded-2xl font-sans">
                        <div><span className="text-slate-400 block">Student:</span><strong className="text-slate-900">{studentInfo.fullName}</strong></div>
                        <div><span className="text-slate-400 block">Admission No:</span><strong className="font-mono">{studentInfo.admissionNo}</strong></div>
                        <div><span className="text-slate-400 block">Class Level:</span><strong>{studentInfo.level}</strong></div>
                        <div><span className="text-slate-400 block">Class Rank:</span><strong className="text-emerald-700">1st out of 38</strong></div>
                    </div>

                    <table className="w-full text-left text-xs">
                        <thead className="bg-emerald-950 text-white uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Subject</th>
                                <th className="p-3 text-center">Class Score (40)</th>
                                <th className="p-3 text-center">Exam (60)</th>
                                <th className="p-3 text-center">Total (100)</th>
                                <th className="p-3 text-center">Grade</th>
                                <th className="p-3">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {assessments.map((a) => (
                                <tr key={a.id}>
                                    <td className="p-3 font-bold text-slate-900">{a.subject}</td>
                                    <td className="p-3 text-center font-mono">{a.classWorkScore + a.homeworkScore + a.projectScore + a.midTermScore}</td>
                                    <td className="p-3 text-center font-mono">{a.examScore}</td>
                                    <td className="p-3 text-center font-mono font-black">{a.totalScore}%</td>
                                    <td className="p-3 text-center font-black text-emerald-800">{a.grade}</td>
                                    <td className="p-3 text-slate-600 italic text-[11px]">{a.remarks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                        <strong className="text-slate-900 font-bold block">Headteacher's Concluding Assessment & Sign-off:</strong>
                        <p className="text-slate-700 italic font-serif text-sm">
                            "Ezekiel is an outstanding academic performer who displays remarkable analytical speed in Mathematics and Scratch programming. Recommended for promotion to JHS 2 with distinction."
                        </p>
                        <span className="text-[10px] text-slate-400 block pt-2">— Mrs. Grace Kamau (Headteacher Signature)</span>
                    </div>
                </div>
            )}

            {/* SUB-TAB 9: ATTENDANCE */}
            {activeTab === 'attendance' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Daily Class Attendance Logs</h3>
                            <p className="text-xs text-slate-500">Term 3 attendance summary register</p>
                        </div>
                        <span className="bg-emerald-100 text-emerald-900 text-xs font-black px-3 py-1 rounded-full">
                            98.2% Attendance Rate
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-100 dark:border-emerald-900">
                            <span className="text-slate-500 block">Total School Days</span>
                            <strong className="text-xl font-serif text-slate-900 dark:text-white font-black">57 Days</strong>
                        </div>
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-100 dark:border-emerald-900">
                            <span className="text-slate-500 block">Days Present</span>
                            <strong className="text-xl font-serif text-emerald-700 font-black">56 Days</strong>
                        </div>
                        <div className="p-4 bg-rose-50 dark:bg-rose-950/60 rounded-2xl border border-rose-100 dark:border-rose-900">
                            <span className="text-slate-500 block">Days Absent</span>
                            <strong className="text-xl font-serif text-rose-600 font-black">1 Day</strong>
                        </div>
                        <div className="p-4 bg-blue-50 dark:bg-blue-950/60 rounded-2xl border border-blue-100 dark:border-blue-900">
                            <span className="text-slate-500 block">Punctuality Score</span>
                            <strong className="text-xl font-serif text-blue-700 font-black">100%</strong>
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 10: LIBRARY */}
            {activeTab === 'library' && (
                <div className="space-y-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div className="relative flex-1 max-w-md">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search library catalog by title or author..."
                                value={libSearch}
                                onChange={(e) => setLibSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {filteredBooks.map((bk) => (
                            <div key={bk.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                                <span className="text-[10px] font-mono font-bold text-amber-500">{bk.isbn}</span>
                                <h4 className="font-serif text-sm font-bold text-slate-900 dark:text-white">{bk.title}</h4>
                                <p className="text-xs text-slate-500">Author: {bk.author} • {bk.category}</p>
                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                                    <span className="text-slate-400">{bk.copiesAvailable} Copies Available ({bk.shelfLocation})</span>
                                    <button
                                        onClick={() => showAlert({
                                            title: 'Book Reserved',
                                            message: `Reserved book "${bk.title}" for checkout.`,
                                            variant: 'success'
                                        })}
                                        className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold cursor-pointer"
                                    >
                                        Reserve
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SUB-TAB 11: ANNOUNCEMENTS */}
            {activeTab === 'announcements' && (
                <div className="space-y-4">
                    {[].map((bc: any) => (
                        <div key={bc.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                            <div className="flex justify-between items-center text-xs">
                                <strong className="font-bold text-emerald-800 dark:text-emerald-400">{bc.senderName}</strong>
                                <span className="text-[10px] font-mono text-slate-400">{bc.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200">{bc.content}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* SUB-TAB 12: PROFILE */}
            {activeTab === 'profile' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex items-center gap-6 border-b border-slate-100 dark:border-slate-800 pb-6">
                        <img src={studentInfo.photoUrl} alt={studentInfo.fullName} className="w-24 h-24 rounded-3xl object-cover border-2 border-emerald-800 shadow-lg" />
                        <div>
                            <h3 className="font-serif text-2xl font-extrabold text-slate-900 dark:text-white">{studentInfo.fullName}</h3>
                            <span className="text-xs font-mono text-emerald-800 dark:text-emerald-400 font-bold block">{studentInfo.admissionNo}</span>
                            <span className="text-xs text-slate-500 mt-1 block">{studentInfo.level} ({studentInfo.classStream}) • {studentInfo.branchName}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
                            <strong className="text-slate-900 dark:text-white text-sm font-bold block">Guardian Contact Details:</strong>
                            <div className="flex justify-between"><span className="text-slate-500">Parent Name:</span><span className="font-bold text-slate-800 dark:text-slate-200">{studentInfo.parentName}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Phone:</span><span className="font-mono">{studentInfo.parentPhone}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Email:</span><span className="font-mono">{studentInfo.parentEmail}</span></div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
                            <strong className="text-slate-900 dark:text-white text-sm font-bold block">Medical & Emergency:</strong>
                            <div className="flex justify-between"><span className="text-slate-500">Medical Notes:</span><span className="font-semibold">{studentInfo.medicalNotes}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Allergies:</span><span className="font-semibold">{studentInfo.allergies}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Emergency Phone:</span><span className="font-mono text-rose-600 font-bold">{studentInfo.emergencyPhone}</span></div>
                        </div>
                    </div>
                </div>
            )}

            {/* ASSIGNMENT SUBMISSION MODAL */}
            {showSubmitModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleFormSubmitAssignment} className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 font-sans text-xs">
                        <h3 className="font-serif text-lg font-bold text-slate-900">Submit Homework Assignment File</h3>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Select Assignment *</label>
                            <select
                                value={selectedAssignment}
                                onChange={(e) => setSelectedAssignment(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                            >
                                <option value="">-- Choose Task --</option>
                                {assignmentsList.map((a) => (
                                    <option key={a.id} value={a.title}>{a.title} ({a.subject})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Upload Homework File (PDF, DOCX, Code) *</label>
                            <input
                                type="file"
                                required
                                onChange={(e) => setSubmissionFile(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setShowSubmitModal(false)} className="px-4 py-2 text-slate-600 rounded-xl font-bold">Cancel</button>
                            <button type="submit" className="px-5 py-2 bg-emerald-800 text-white rounded-xl font-bold shadow">Submit Solution</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
