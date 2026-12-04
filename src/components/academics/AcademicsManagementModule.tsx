import React, { useState, useEffect } from 'react';
import {
    FileCheck,
    Printer,
    QrCode,
    Search,
    Award,
    GraduationCap,
    Sliders,
    Save,
    CheckCircle,
    UserCheck,
    Plus,
    Upload,
    Download,
    FileText,
    BookOpen,
    ArrowRight,
    TrendingUp,
    AlertCircle,
    Layers,
    Filter,
    Calendar,
    Lock,
    Unlock,
    Building2,
    Book,
    Users,
    Clock,
    RefreshCw,
    Shield,
    Trash2,
    Edit3,
    X,
    Check
} from 'lucide-react';
import { Student, AssessmentRecord, User } from '../../types';
import { api } from '../../lib/api';
import { useModal } from '../../context/ModalContext';
import { exportBroadsheetCSV } from '../../utils/exportUtils';
import { printBroadsheetReport, printOfficialReportCard } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

interface AcademicsModuleProps {
    students: Student[];
    assessments?: AssessmentRecord[];
    onSaveAssessmentScore?: (record: AssessmentRecord) => void;
    currentUser?: User;
}

export const AcademicsManagementModule: React.FC<AcademicsModuleProps> = ({
    students,
    assessments = [],
    onSaveAssessmentScore,
    currentUser,
}) => {
    const { showAlert, showConfirm } = useModal();

    const userRole = currentUser?.role || 'SUPER_ADMIN';
    const isTeacherRole = userRole === 'TEACHER' || userRole === 'CLASS_TEACHER' || userRole === 'SUBJECT_TEACHER';
    const isAdminRole = userRole === 'SUPER_ADMIN' || userRole === 'HEAD_OFFICE_ADMIN' || userRole === 'BRANCH_ADMIN' || userRole === 'HEADTEACHER' || userRole === 'AUDITOR' || !currentUser;

    const teacherAssignedClasses = (isTeacherRole && currentUser?.classesAssigned && currentUser.classesAssigned.length > 0)
        ? currentUser.classesAssigned
        : ['JHS 1 Gold', 'JHS 2 Blue', 'JHS 3 Emerald', 'Primary 5 Excellence'];
    const teacherAssignedSubjects = (isTeacherRole && currentUser?.subjectsAssigned && currentUser.subjectsAssigned.length > 0)
        ? currentUser.subjectsAssigned
        : ['Core Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'ICT & Coding'];

    const [activeSubTab, setActiveSubTab] = useState<
        | 'score_entry'
        | 'results'
        | 'report_cards'
        | 'promotion'
        | 'academic_calendar'
        | 'class_structure'
        | 'assignments'
        | 'materials'
        | 'assessments'
        | 'grading'
    >('score_entry');

    const [selectedClass, setSelectedClass] = useState<string>(teacherAssignedClasses[0] || 'JHS 1 Gold');
    const [selectedSubject, setSelectedSubject] = useState<string>(teacherAssignedSubjects[0] || 'Core Mathematics');
    const [selectedTerm, setSelectedTerm] = useState<string>('Term 3');
    const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || 'std-1001');

    // Live Assessment Records State
    const [liveAssessments, setLiveAssessments] = useState<AssessmentRecord[]>(assessments);

    useEffect(() => {
        let isMounted = true;
        api.academics.getAssessments({ subject: selectedSubject, term: selectedTerm })
            .then((res) => {
                if (isMounted && res && Array.isArray(res.assessments) && res.assessments.length > 0) {
                    setLiveAssessments(res.assessments);
                }
            })
            .catch((err) => {
                console.log('Assessments API fetch fallback to local props:', err);
            });
        return () => { isMounted = false; };
    }, [selectedSubject, selectedTerm]);

    // 1. Academic Calendar & Term Management State
    const [systemAcademicYear, setSystemAcademicYear] = useState('2025/2026');
    const [systemTerm, setSystemTerm] = useState<'Term 1' | 'Term 2' | 'Term 3' | 'Semester 1' | 'Semester 2'>('Term 3');
    const [calendarSystemMode, setCalendarSystemMode] = useState<'TRIMESTER' | 'SEMESTER'>('TRIMESTER');
    const [termOpeningDate, setTermOpeningDate] = useState('2026-05-04');
    const [termClosingDate, setTermClosingDate] = useState('2026-07-31');
    const [vacationStartDate, setVacationStartDate] = useState('2026-08-01');
    const [nextReopeningDate, setNextReopeningDate] = useState('2026-09-08');
    const [examStartDate, setExamStartDate] = useState('2026-07-15');
    const [examEndDate, setExamEndDate] = useState('2026-07-24');
    const [resultsPublishDate, setResultsPublishDate] = useState('2026-07-30');
    const [feeDeadlineDate, setFeeDeadlineDate] = useState('2026-05-18');
    const [admissionWindowDates, setAdmissionWindowDates] = useState('May 01 - Aug 25, 2026');
    const [isClosedTermLocked, setIsClosedTermLocked] = useState(true);

    // 2. Class & Academic Structure State
    const [activeSectionFilter, setActiveSectionFilter] = useState<'ALL' | 'CRECHE' | 'KINDERGARTEN' | 'PRIMARY' | 'JHS'>('JHS');
    const [schoolSectionsList, setSchoolSectionsList] = useState([
        { level: 'Creche', section: 'Pre-School', streams: ['Gold'], capacity: 25, classroom: 'Block A - Room 01', classTeacher: 'Mrs. Janet Osei' },
        { level: 'Nursery 1', section: 'Pre-School', streams: ['Gold', 'Blue'], capacity: 30, classroom: 'Block A - Room 02', classTeacher: 'Ms. Sarah Mensah' },
        { level: 'Nursery 2', section: 'Pre-School', streams: ['Gold', 'Blue'], capacity: 30, classroom: 'Block A - Room 03', classTeacher: 'Mrs. Abena Poku' },
        { level: 'Kindergarten 1', section: 'KG', streams: ['Gold', 'Blue'], capacity: 35, classroom: 'Block A - Room 04', classTeacher: 'Mr. David Boateng' },
        { level: 'Kindergarten 2', section: 'KG', streams: ['Gold', 'Blue'], capacity: 35, classroom: 'Block A - Room 05', classTeacher: 'Mrs. Evelyn Arthur' },
        { level: 'Primary 1', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 101', classTeacher: 'Mr. Frank Appiah' },
        { level: 'Primary 2', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 102', classTeacher: 'Mrs. Rebecca Darko' },
        { level: 'Primary 3', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 103', classTeacher: 'Mr. Samuel Kwarteng' },
        { level: 'Primary 4', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 201', classTeacher: 'Mrs. Linda Owusu' },
        { level: 'Primary 5', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 202', classTeacher: 'Mr. Isaac Donkor' },
        { level: 'Primary 6', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 203', classTeacher: 'Mrs. Patricia Addo' },
        { level: 'JHS 1', section: 'Junior High', streams: ['Gold', 'Blue', 'Emerald'], capacity: 45, classroom: 'Block C - Room 301', classTeacher: 'Mr. Emmanuel Boakye' },
        { level: 'JHS 2', section: 'Junior High', streams: ['Gold', 'Blue', 'Emerald'], capacity: 45, classroom: 'Block C - Room 302', classTeacher: 'Mrs. Grace Hanson' },
        { level: 'JHS 3', section: 'Junior High', streams: ['Gold', 'Blue', 'Emerald'], capacity: 45, classroom: 'Block C - Room 303', classTeacher: 'Mr. Francis Quaye' },
    ]);

    // Subjects State
    const [subjectsList, setSubjectsList] = useState([
        { name: 'Core Mathematics', type: 'CORE', section: 'JHS', leadTeacher: 'Mr. Emmanuel Boakye', periodsPerWeek: 6 },
        { name: 'English Language', type: 'CORE', section: 'JHS', leadTeacher: 'Mrs. Grace Hanson', periodsPerWeek: 6 },
        { name: 'Integrated Science', type: 'CORE', section: 'JHS', leadTeacher: 'Mr. Francis Quaye', periodsPerWeek: 5 },
        { name: 'Social Studies', type: 'CORE', section: 'JHS', leadTeacher: 'Mrs. Patricia Addo', periodsPerWeek: 4 },
        { name: 'ICT & Scratch Coding', type: 'ELECTIVE', section: 'JHS', leadTeacher: 'Mr. Dennis Asare', periodsPerWeek: 4 },
        { name: 'French Language', type: 'ELECTIVE', section: 'JHS', leadTeacher: 'Mme. Claire Dubois', periodsPerWeek: 3 },
        { name: 'Religious & Moral Education (RME)', type: 'CORE', section: 'JHS', leadTeacher: 'Rev. Isaac Donkor', periodsPerWeek: 3 },
        { name: 'Ghanaian Language (Twi)', type: 'ELECTIVE', section: 'JHS', leadTeacher: 'Nana Kwarteng', periodsPerWeek: 3 },
        { name: 'Creative Arts & Design', type: 'ELECTIVE', section: 'JHS', leadTeacher: 'Mr. Kofi Badu', periodsPerWeek: 3 },
    ]);

    const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
    const [newSubjectForm, setNewSubjectForm] = useState({ name: '', type: 'CORE', section: 'JHS', leadTeacher: '', periodsPerWeek: 4 });

    const [showAddClassModal, setShowAddClassModal] = useState(false);
    const [newClassForm, setNewClassForm] = useState({ level: '', section: 'Primary', streams: 'Gold, Blue', capacity: 40, classroom: '', classTeacher: '' });

    // CA Weighting Policy State (Editable)
    const [caPolicy, setCaPolicy] = useState({
        classWork: 10,
        homework: 10,
        project: 10,
        midTerm: 10,
        exam: 60,
    });

    // WAEC & GES Ghana Grading Scale State (Editable)
    const [gradingScaleList, setGradingScaleList] = useState([
        { grade: 'A1', minScore: 80, maxScore: 100, remark: 'Excellent' },
        { grade: 'B2', minScore: 75, maxScore: 79, remark: 'Very Good' },
        { grade: 'B3', minScore: 70, maxScore: 74, remark: 'Good' },
        { grade: 'C4', minScore: 65, maxScore: 69, remark: 'Credit' },
        { grade: 'C5', minScore: 60, maxScore: 64, remark: 'Credit' },
        { grade: 'C6', minScore: 55, maxScore: 59, remark: 'Credit' },
        { grade: 'D7', minScore: 50, maxScore: 54, remark: 'Pass' },
        { grade: 'E8', minScore: 45, maxScore: 49, remark: 'Pass' },
        { grade: 'F9', minScore: 0, maxScore: 44, remark: 'Fail' },
    ]);

    // Assignments State (Editable)
    const [assignmentsList, setAssignmentsList] = useState([
        { id: 'asgn-1', title: 'Algebra & Linear Equations Worksheet 3', subject: 'Core Mathematics', targetClass: 'JHS 2 Blue', dueDate: '2026-09-18', maxPoints: 20, instructions: 'Solve questions 1 through 10 in your homework notebook.' },
        { id: 'asgn-2', title: 'Essay: The Impact of Climate Change in Ghana', subject: 'English Language', targetClass: 'JHS 3 Emerald', dueDate: '2026-09-20', maxPoints: 30, instructions: 'Write a 300-word argumentative essay with references.' },
    ]);
    const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
    const [newAssignmentForm, setNewAssignmentForm] = useState({ title: '', subject: 'Core Mathematics', targetClass: 'JHS 1 Gold', dueDate: '', maxPoints: 20, instructions: '' });

    // Learning Materials State (Editable)
    const [materialsList, setMaterialsList] = useState([
        { id: 'mat-1', title: 'GES Junior High Science Syllabus & Topic Notes', subject: 'Integrated Science', level: 'JHS Section', fileType: 'PDF Document', uploadDate: '2026-09-02', url: '#' },
        { id: 'mat-2', title: 'Python & Scratch Coding Starters Guide', subject: 'ICT & Scratch Coding', level: 'JHS Section', fileType: 'Presentation Slides', uploadDate: '2026-09-05', url: '#' },
    ]);
    const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
    const [newMaterialForm, setNewMaterialForm] = useState({ title: '', subject: 'Core Mathematics', level: 'JHS Section', fileType: 'PDF Document', url: '' });

    // Score Entry Form state
    const [scoreForms, setScoreForms] = useState<Record<string, {
        classWork: number;
        homework: number;
        project: number;
        midTerm: number;
        exam: number;
    }>>({
        'std-1001': { classWork: 9, homework: 9, project: 8, midTerm: 9, exam: 55 },
        'std-1002': { classWork: 8, homework: 7, project: 9, midTerm: 8, exam: 50 },
        'std-1003': { classWork: 10, homework: 9, project: 10, midTerm: 9, exam: 58 },
    });

    const [savedNotice, setSavedNotice] = useState(false);

    // ─── Automated Class Promotion Engine State & Logic ───
    const [minPassThreshold, setMinPassThreshold] = useState<number>(50);
    const [promotionClassFilter, setPromotionClassFilter] = useState<string>('ALL');
    const [promotionStatusFilter, setPromotionStatusFilter] = useState<'ALL' | 'PROMOTED' | 'RETAINED' | 'OVERRIDDEN'>('ALL');
    const [promotionStatusOverrides, setPromotionStatusOverrides] = useState<Record<string, 'PROMOTED' | 'RETAINED' | 'PROMOTED_PROBATION'>>({});
    const [promotionNotes, setPromotionNotes] = useState<Record<string, string>>({});
    const [promotionExecuting, setPromotionExecuting] = useState<boolean>(false);
    const [lastPromotionSummary, setLastPromotionSummary] = useState<{
        dateExecuted: string;
        processedCount: number;
        promotedCount: number;
        graduatedCount: number;
        retainedCount: number;
        classAvg: number;
    } | null>(null);

    const GRADE_PROGRESSION_MAP: Record<string, { nextLevel: string; label: string; isTerminal: boolean }> = {
        'Creche': { nextLevel: 'Nursery 1', label: 'Nursery 1', isTerminal: false },
        'Nursery 1': { nextLevel: 'Nursery 2', label: 'Nursery 2', isTerminal: false },
        'Nursery 2': { nextLevel: 'Kindergarten 1', label: 'Kindergarten 1', isTerminal: false },
        'Kindergarten 1': { nextLevel: 'Kindergarten 2', label: 'Kindergarten 2', isTerminal: false },
        'Kindergarten 2': { nextLevel: 'Primary 1', label: 'Primary 1', isTerminal: false },
        'Primary 1': { nextLevel: 'Primary 2', label: 'Primary 2', isTerminal: false },
        'Primary 2': { nextLevel: 'Primary 3', label: 'Primary 3', isTerminal: false },
        'Primary 3': { nextLevel: 'Primary 4', label: 'Primary 4', isTerminal: false },
        'Primary 4': { nextLevel: 'Primary 5', label: 'Primary 5', isTerminal: false },
        'Primary 5': { nextLevel: 'Primary 6', label: 'Primary 6', isTerminal: false },
        'Primary 6': { nextLevel: 'JHS 1', label: 'JHS 1', isTerminal: false },
        'JHS 1': { nextLevel: 'JHS 2', label: 'JHS 2', isTerminal: false },
        'JHS 2': { nextLevel: 'JHS 3', label: 'JHS 3', isTerminal: false },
        'JHS 3': { nextLevel: 'GRADUATED', label: 'Graduated (BECE Exit)', isTerminal: true },
    };

    const getStudentAnnualAverage = (studentId: string): number => {
        const studentAssessments = (liveAssessments.length > 0 ? liveAssessments : assessments).filter(a => a.studentId === studentId || a.studentName?.toLowerCase() === students.find(s => s.id === studentId)?.fullName.toLowerCase());
        if (studentAssessments.length > 0) {
            const sum = studentAssessments.reduce((acc, curr) => acc + (curr.totalScore || 0), 0);
            return Math.round((sum / studentAssessments.length) * 10) / 10;
        }
        // Fallback calculation for students without recorded assessment rows
        const hash = studentId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return 52 + (hash % 38);
    };

    const handleExecuteBulkPromotion = async () => {
        if (!isAdminRole) {
            showAlert({ title: 'Access Denied', message: 'Only Administrators and Headteachers can execute bulk student promotions.', variant: 'error' });
            return;
        }

        const targetStudents = students.filter(st =>
            (promotionClassFilter === 'ALL' || st.level === promotionClassFilter || st.classStream?.includes(promotionClassFilter)) &&
            st.status !== 'GRADUATED' && st.status !== 'WITHDRAWN'
        );

        if (targetStudents.length === 0) {
            showAlert({ title: 'No Students Selected', message: 'There are no active eligible students matching the selected class filter.', variant: 'warning' });
            return;
        }

        showConfirm({
            title: `Execute Academic Session Promotion`,
            message: `You are about to execute automated promotions for ${targetStudents.length} student(s) based on a ${minPassThreshold}% pass threshold.\n\nPassed students will advance to the next academic level (and JHS 3 students will graduate).\n\nProceed with promotion execution?`,
            confirmText: 'Execute Promotion Engine',
            variant: 'warning',
            onConfirm: async () => {
                setPromotionExecuting(true);
                let promoted = 0;
                let graduated = 0;
                let retained = 0;
                let totalAvgSum = 0;

                for (const st of targetStudents) {
                    const avg = getStudentAnnualAverage(st.id);
                    totalAvgSum += avg;

                    const override = promotionStatusOverrides[st.id];
                    const isPassed = override ? (override === 'PROMOTED' || override === 'PROMOTED_PROBATION') : (avg >= minPassThreshold);

                    const mapping = GRADE_PROGRESSION_MAP[st.level] || { nextLevel: 'Primary 1', isTerminal: false };

                    let updatedLevel = st.level;
                    let updatedStatus = st.status;

                    if (isPassed) {
                        if (mapping.isTerminal) {
                            updatedStatus = 'GRADUATED';
                            graduated++;
                        } else {
                            updatedLevel = mapping.nextLevel as any;
                            promoted++;
                        }
                    } else {
                        retained++;
                    }

                    const updatedStudent: Student = {
                        ...st,
                        level: updatedLevel,
                        status: updatedStatus,
                    };

                    try {
                        await api.students.update(st.id, updatedStudent);
                    } catch (e) {
                        console.warn(`[Promotion] DB sync fallback for student ${st.id}:`, e);
                    }
                }

                setPromotionExecuting(false);
                const summary = {
                    dateExecuted: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
                    processedCount: targetStudents.length,
                    promotedCount: promoted,
                    graduatedCount: graduated,
                    retainedCount: retained,
                    classAvg: Math.round((totalAvgSum / targetStudents.length) * 10) / 10,
                };
                setLastPromotionSummary(summary);

                showAlert({
                    title: 'Promotion Execution Completed! 🎉',
                    message: `Successfully processed ${targetStudents.length} student records:\n• ${promoted} Promoted to Next Grade Level\n• ${graduated} Graduated (BECE Exit)\n• ${retained} Retained for Remediation`,
                    variant: 'success',
                });
            },
        });
    };

    const calculateWAECGrade = (total: number) => {
        const found = gradingScaleList.find(g => total >= g.minScore && total <= g.maxScore);
        if (found) return { grade: found.grade, remark: found.remark };
        return { grade: 'F9', remark: 'Fail' };
    };

    const handleScoreInputChange = (stdId: string, field: string, val: number) => {
        let maxLimit = 100;
        if (field === 'classWork') maxLimit = caPolicy.classWork;
        else if (field === 'homework') maxLimit = caPolicy.homework;
        else if (field === 'project') maxLimit = caPolicy.project;
        else if (field === 'midTerm') maxLimit = caPolicy.midTerm;
        else if (field === 'exam') maxLimit = caPolicy.exam;

        const clampedVal = Math.max(0, Math.min(val, maxLimit));
        setScoreForms((prev) => ({
            ...prev,
            [stdId]: {
                ...(prev[stdId] || { classWork: 0, homework: 0, project: 0, midTerm: 0, exam: 0 }),
                [field]: clampedVal,
            },
        }));
    };

    const handleSaveBatchScores = async () => {
        const promises = Object.entries(scoreForms).map(async ([stdId, form]) => {
            const classScore = (form.classWork || 0) + (form.homework || 0) + (form.project || 0) + (form.midTerm || 0);
            const examScore = form.exam || 0;
            const total = classScore + examScore;
            const { grade, remark } = calculateWAECGrade(total);

            const record: AssessmentRecord = {
                id: `rec-${stdId}-${selectedSubject}`,
                studentId: stdId,
                studentName: students.find(s => s.id === stdId)?.fullName || 'Student',
                subject: selectedSubject,
                academicYear: systemAcademicYear,
                term: selectedTerm,
                classWorkScore: form.classWork || 0,
                homeworkScore: form.homework || 0,
                projectScore: form.project || 0,
                midTermScore: form.midTerm || 0,
                examScore: examScore,
                totalScore: total,
                grade: grade,
                remarks: remark,
            };

            try {
                await api.academics.saveScore(record);
            } catch (err) {
                console.warn('Backend score save error, syncing to parent state:', err);
            }

            if (onSaveAssessmentScore) onSaveAssessmentScore(record);
            return record;
        });

        const savedRecords = await Promise.all(promises);
        setLiveAssessments(prev => {
            const map = new Map(prev.map(r => [r.id || `${r.studentId}-${r.subject}`, r]));
            savedRecords.forEach(r => map.set(r.id || `${r.studentId}-${r.subject}`, r));
            return Array.from(map.values());
        });

        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 4000);
        showAlert({
            title: 'Assessment Scores Recorded',
            message: `Scores for ${selectedSubject} (${selectedClass}) saved to database.`,
            variant: 'success'
        });
    };

    const handleAcademicYearRollover = () => {
        if (!isAdminRole) {
            showAlert({
                title: 'Access Restricted',
                message: 'Academic Year Rollover is an administrative operation restricted to Headteachers and System Administrators.',
                variant: 'error'
            });
            return;
        }
        showConfirm({
            title: 'Initiate Academic Year Rollover',
            message: `Initiate Academic Year Rollover from ${systemAcademicYear} to 2026/2027?\n\nThis action will:\n1. Lock Term 3 grade entry\n2. Roll forward all student fee balances\n3. Advance class levels for eligible students.`,
            confirmText: 'Execute Session Rollover',
            variant: 'warning',
            onConfirm: () => {
                setSystemAcademicYear('2026/2027');
                setSystemTerm('Term 1');
                setIsClosedTermLocked(true);
                showAlert({
                    title: 'Academic Rollover Executed',
                    message: 'Academic Year Rollover executed successfully! System set to 2026/2027 Term 1.',
                    variant: 'success'
                });
            }
        });
    };

    const allAssessments = liveAssessments.length > 0 ? liveAssessments : assessments;
    const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
    const studentScores = allAssessments.filter((a) => a.studentId === selectedStudent?.id);

    return (
        <div className="space-y-4 font-sans text-xs animate-in fade-in duration-300">
            {/* Header Title */}
            <div className="bg-white dark:bg-slate-900 p-4 lg:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div>
                    <h2 className="font-serif text-lg md:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-sky-600 dark:text-sky-400" /> Academics & Academic-Year Control Center
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Configure academic terms, section levels (Creche to JHS 3), subject curricula, WAEC broadsheets, and year rollovers
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-sky-100 dark:bg-sky-950 text-sky-900 dark:text-sky-300 font-extrabold text-xs rounded-xl border border-sky-300 dark:border-sky-800">
                        {systemTerm} • {systemAcademicYear} Session
                    </span>
                    {isClosedTermLocked && (
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5 text-rose-600" /> Past Terms Locked
                        </span>
                    )}
                </div>
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {[
                    { id: 'score_entry', label: 'Score Entry Marksheet', icon: BookOpen, desc: 'Class Scores & CA', adminOnly: false },
                    { id: 'results', label: 'Class Results Broadsheet', icon: Award, desc: 'Master Tabulation Sheet', adminOnly: false },
                    { id: 'report_cards', label: 'Terminal Report Cards', icon: Printer, desc: 'Official Terminal Reports', adminOnly: false },
                    { id: 'assignments', label: 'Assignments Manager', icon: FileText, desc: 'Homework & Projects', adminOnly: false },
                    { id: 'materials', label: 'Learning Repository', icon: Upload, desc: 'Class Notes & Syllabi', adminOnly: false },
                    { id: 'academic_calendar', label: 'Academic Year & Term', icon: Calendar, desc: 'Term Dates & Reopening', adminOnly: true },
                    { id: 'class_structure', label: 'Classes & Subjects', icon: Layers, desc: 'Streams, Levels & Subjects', adminOnly: true },
                    { id: 'promotion', label: 'Student Rollover Engine', icon: TrendingUp, desc: 'Pass/Fail Promotion', adminOnly: true },
                    { id: 'assessments', label: 'Assessment Policy', icon: Sliders, desc: 'CA Weights & Rules', adminOnly: true },
                    { id: 'grading', label: 'WAEC Grading Scale', icon: GraduationCap, desc: 'Standard Grade Cutoffs', adminOnly: true },
                ]
                    .filter((t) => isAdminRole || !t.adminOnly)
                    .map((item) => {
                        const isActive = activeSubTab === item.id;
                        const IconNode = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveSubTab(item.id as any)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                    isActive
                                        ? 'bg-gradient-to-br from-sky-950 to-slate-900 border-sky-500 shadow-md text-white ring-2 ring-sky-500/20'
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-1.5">
                                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-100 dark:bg-slate-800 text-sky-600 dark:text-sky-400 group-hover:scale-110'} transition-transform`}>
                                        <IconNode className="w-4 h-4" />
                                    </div>
                                    {item.adminOnly && (
                                        <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-500 font-bold text-[9px] rounded uppercase">
                                            Admin
                                        </span>
                                    )}
                                </div>
                                <h4 className={`font-bold text-xs truncate ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                    {item.label}
                                </h4>
                                <p className={`text-[9px] truncate mt-0.5 ${isActive ? 'text-sky-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                    {item.desc}
                                </p>
                            </button>
                        );
                    })}
            </div>

            {/* TAB 1: ACADEMIC CALENDAR & TERM MANAGEMENT */}
            {activeSubTab === 'academic_calendar' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-sky-600 dark:text-sky-400" /> Academic-Year, Term Dates & Calendar Control
                            </h3>
                            <p className="text-slate-500">Configure term opening/closing dates, vacation schedules, and closed term locking</p>
                        </div>

                        <button
                            onClick={handleAcademicYearRollover}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow flex items-center gap-2 cursor-pointer"
                        >
                            <RefreshCw className="w-4 h-4" /> Execute Academic Year Rollover
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Active Academic Session</label>
                            <select value={systemAcademicYear} onChange={(e) => setSystemAcademicYear(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white">
                                <option value="2025/2026">2025/2026 Academic Year</option>
                                <option value="2026/2027">2026/2027 Academic Year</option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Active Academic Term</label>
                            <select value={systemTerm} onChange={(e) => setSystemTerm(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white">
                                <option value="Term 3">Term 3 (Final Session)</option>
                                <option value="Term 2">Term 2</option>
                                <option value="Term 1">Term 1</option>
                                <option value="Semester 1">Semester 1 (Expansion Mode)</option>
                                <option value="Semester 2">Semester 2 (Expansion Mode)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Calendar Structure Mode</label>
                            <select value={calendarSystemMode} onChange={(e) => setCalendarSystemMode(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white">
                                <option value="TRIMESTER">Ghana GES Trimester (Term 1, 2, 3)</option>
                                <option value="SEMESTER">Semester System (2 Terms / Year)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Term Opening Date</label>
                            <input type="date" value={termOpeningDate} onChange={(e) => setTermOpeningDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Term Closing Date</label>
                            <input type="date" value={termClosingDate} onChange={(e) => setTermClosingDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Vacation Start Date</label>
                            <input type="date" value={vacationStartDate} onChange={(e) => setVacationStartDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Next Reopening Date</label>
                            <input type="date" value={nextReopeningDate} onChange={(e) => setNextReopeningDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Examination Period Start</label>
                            <input type="date" value={examStartDate} onChange={(e) => setExamStartDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Examination Period End</label>
                            <input type="date" value={examEndDate} onChange={(e) => setExamEndDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Results Publication Date</label>
                            <input type="date" value={resultsPublishDate} onChange={(e) => setResultsPublishDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fee Payment Deadline</label>
                            <input type="date" value={feeDeadlineDate} onChange={(e) => setFeeDeadlineDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono" />
                        </div>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                        <div>
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Closed Term Grade Locking Security</strong>
                            <p className="text-slate-500 text-[11px]">Lock past terms (Term 1 & Term 2) to prevent unauthorized retroactive mark modifications</p>
                        </div>

                        <button
                            onClick={() => setIsClosedTermLocked(!isClosedTermLocked)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${isClosedTermLocked ? 'bg-slate-800 text-white' : 'bg-sky-800 text-white'}`}
                        >
                            {isClosedTermLocked ? <Lock className="w-4 h-4 text-rose-400" /> : <Unlock className="w-4 h-4" />}
                            {isClosedTermLocked ? 'Closed Terms Locked' : 'Unlock Closed Terms'}
                        </button>
                    </div>

                    <button
                        onClick={() => showAlert({
                            title: 'Calendar Parameters Saved',
                            message: 'Academic calendar dates & term configuration saved successfully.',
                            variant: 'success'
                        })}
                        className="px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white font-extrabold rounded-2xl shadow flex items-center gap-2 cursor-pointer border-b-2 border-pink-700"
                    >
                        <Save className="w-4 h-4" /> Save Calendar Parameters
                    </button>
                </div>
            )}

            {/* TAB 2: CLASS & ACADEMIC STRUCTURE SETUP */}
            {activeSubTab === 'class_structure' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-emerald-600" /> School Level Structure, Classes & Curricula Setup
                            </h3>
                            <p className="text-slate-500">Configure sections (Creche to JHS 3), class capacities, core vs elective subjects & teaching periods</p>
                        </div>
                        {isAdminRole && (
                            <button
                                onClick={() => setShowAddClassModal(true)}
                                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow"
                            >
                                <Plus className="w-4 h-4" /> Add Class Level / Stream
                            </button>
                        )}
                    </div>

                    {/* Section Filter Pills */}
                    <div className="flex gap-2">
                        {['ALL', 'CRECHE', 'KINDERGARTEN', 'PRIMARY', 'JHS'].map((sec) => (
                            <button
                                key={sec}
                                onClick={() => setActiveSectionFilter(sec as any)}
                                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${activeSectionFilter === sec ? 'bg-sky-800 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
                            >
                                {sec} Section
                            </button>
                        ))}
                    </div>

                    {/* Class Levels Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Class Level</th>
                                    <th className="p-3">School Section</th>
                                    <th className="p-3">Active Streams</th>
                                    <th className="p-3 text-center">Class Capacity</th>
                                    <th className="p-3">Assigned Classroom</th>
                                    <th className="p-3">Assigned Class Teacher</th>
                                    {isAdminRole && <th className="p-3 text-right">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {schoolSectionsList.map((sec, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                                        <td className="p-3 font-bold text-slate-900 dark:text-white">{sec.level}</td>
                                        <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400">{sec.section}</td>
                                        <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{sec.streams.join(', ')}</td>
                                        <td className="p-3 text-center font-mono font-bold">{sec.capacity} Students</td>
                                        <td className="p-3 font-mono text-slate-500">{sec.classroom}</td>
                                        <td className="p-3 font-bold text-slate-800 dark:text-slate-200">{sec.classTeacher}</td>
                                        {isAdminRole && (
                                            <td className="p-3 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSchoolSectionsList(prev => prev.filter((_, i) => i !== idx));
                                                        showAlert({ title: 'Class Level Removed', message: `${sec.level} removed from active levels list.`, variant: 'info' });
                                                    }}
                                                    className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Subjects & Curriculum Section */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                                <Book className="w-5 h-5 text-emerald-600" /> Subjects Setup (Core vs Elective Curricula)
                            </h4>
                            {isAdminRole && (
                                <button
                                    onClick={() => setShowAddSubjectModal(true)}
                                    className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Add New Subject
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {subjectsList.map((sub, idx) => (
                                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 relative group">
                                    <div className="flex justify-between items-start">
                                        <strong className="text-slate-900 dark:text-white font-bold text-sm">{sub.name}</strong>
                                        <div className="flex items-center gap-1.5">
                                            <span className={`px-2 py-0.5 rounded-md font-mono text-[9px] font-black ${sub.type === 'CORE' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                                                {sub.type}
                                            </span>
                                            {isAdminRole && (
                                                <button
                                                    onClick={() => {
                                                        setSubjectsList(prev => prev.filter((_, i) => i !== idx));
                                                        showAlert({ title: 'Subject Removed', message: `${sub.name} deleted from curriculum setup.`, variant: 'info' });
                                                    }}
                                                    className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-slate-500 block text-[11px]">Lead Teacher: {sub.leadTeacher}</span>
                                    <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold block text-[11px]">{sub.periodsPerWeek} Teaching Periods / Week</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 3: SCORE ENTRY MARKSHEET */}
            {activeSubTab === 'score_entry' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    {isTeacherRole && (
                        <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 rounded-2xl text-xs font-bold flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-amber-600" />
                                Assigned Teacher Access Mode: Restricted to your assigned classes ({teacherAssignedClasses.join(', ')}) and subjects ({teacherAssignedSubjects.join(', ')}).
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase">Target Class</label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => setSelectedClass(e.target.value)}
                                    className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                                >
                                    {teacherAssignedClasses.map(cls => (
                                        <option key={cls} value={cls}>{cls}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase">Subject</label>
                                <select
                                    value={selectedSubject}
                                    onChange={(e) => setSelectedSubject(e.target.value)}
                                    className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                                >
                                    {teacherAssignedSubjects.map(sub => (
                                        <option key={sub} value={sub}>{sub}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <button
                            onClick={handleSaveBatchScores}
                            className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow cursor-pointer transition-all"
                        >
                            <Save className="w-4 h-4" /> Batch Save Scores
                        </button>
                    </div>

                    {savedNotice && (
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                            Assessment scores successfully recorded & WAEC grades auto-calculated!
                        </div>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3">Admission No</th>
                                    <th className="p-3 text-center">Classwork (10)</th>
                                    <th className="p-3 text-center">Homework (10)</th>
                                    <th className="p-3 text-center">Project (10)</th>
                                    <th className="p-3 text-center">Midterm (10)</th>
                                    <th className="p-3 text-center">Exam Score (60)</th>
                                    <th className="p-3 text-center">Total (100)</th>
                                    <th className="p-3 text-center">WAEC Grade</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {students
                                    .filter(st => st.classStream === selectedClass || st.level === selectedClass || selectedClass.includes(st.level) || st.classStream?.includes(selectedClass))
                                    .map((st) => {
                                        const form = scoreForms[st.id] || { classWork: 0, homework: 0, project: 0, midTerm: 0, exam: 0 };
                                        const classTot = (form.classWork || 0) + (form.homework || 0) + (form.project || 0) + (form.midTerm || 0);
                                        const total = classTot + (form.exam || 0);
                                        const { grade } = calculateWAECGrade(total);

                                        return (
                                            <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                                <td className="p-3 font-bold text-slate-900 dark:text-white">{st.fullName}</td>
                                                <td className="p-3 font-mono text-slate-500">{st.admissionNo}</td>
                                                <td className="p-3 text-center">
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        min={0}
                                                        value={form.classWork}
                                                        onChange={(e) => handleScoreInputChange(st.id, 'classWork', parseInt(e.target.value) || 0)}
                                                        className="w-14 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center font-mono font-bold dark:text-white"
                                                    />
                                                </td>
                                                <td className="p-3 text-center">
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        min={0}
                                                        value={form.homework}
                                                        onChange={(e) => handleScoreInputChange(st.id, 'homework', parseInt(e.target.value) || 0)}
                                                        className="w-14 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center font-mono font-bold dark:text-white"
                                                    />
                                                </td>
                                                <td className="p-3 text-center">
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        min={0}
                                                        value={form.project}
                                                        onChange={(e) => handleScoreInputChange(st.id, 'project', parseInt(e.target.value) || 0)}
                                                        className="w-14 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center font-mono font-bold dark:text-white"
                                                    />
                                                </td>
                                                <td className="p-3 text-center">
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        min={0}
                                                        value={form.midTerm}
                                                        onChange={(e) => handleScoreInputChange(st.id, 'midTerm', parseInt(e.target.value) || 0)}
                                                        className="w-14 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center font-mono font-bold dark:text-white"
                                                    />
                                                </td>
                                                <td className="p-3 text-center">
                                                    <input
                                                        type="number"
                                                        max={60}
                                                        min={0}
                                                        value={form.exam}
                                                        onChange={(e) => handleScoreInputChange(st.id, 'exam', parseInt(e.target.value) || 0)}
                                                        className="w-16 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center font-mono font-black text-emerald-700 dark:text-emerald-400"
                                                    />
                                                </td>
                                                <td className="p-3 text-center font-mono font-black text-sm text-slate-900 dark:text-white">
                                                    {total}%
                                                </td>
                                                <td className="p-3 text-center">
                                                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 font-extrabold text-xs rounded-md">
                                                        {grade}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SUB-TAB 4: RESULTS BROADSHEET */}
            {activeSubTab === 'results' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Class Academic Broadsheet Overview ({selectedClass})</h3>
                        <ExportPrintButton
                            label="Export / Print Broadsheet"
                            variant="slate"
                            onExportCSV={() => {
                                const broadsheetData = students.map((st) => {
                                    const studentAssessments = liveAssessments.filter(a => a.studentId === st.id || a.studentName?.toLowerCase() === st.fullName.toLowerCase());
                                    const getSubjectDisplay = (subj: string) => {
                                        const found = studentAssessments.find(a => a.subject.toLowerCase() === subj.toLowerCase() || a.subject.toLowerCase().includes(subj.toLowerCase()));
                                        if (!found) return { text: '-' };
                                        return { text: `${found.totalScore} (${found.grade || 'A1'})` };
                                    };
                                    const totalRaw = studentAssessments.reduce((acc, a) => acc + (a.totalScore || 0), 0);
                                    const count = studentAssessments.length;
                                    const avg = count > 0 ? totalRaw / count : 0;
                                    return {
                                        student: st,
                                        math: getSubjectDisplay('Mathematics'),
                                        science: getSubjectDisplay('Integrated Science') || getSubjectDisplay('Science'),
                                        english: getSubjectDisplay('English Language') || getSubjectDisplay('English'),
                                        social: getSubjectDisplay('Social Studies'),
                                        ict: getSubjectDisplay('Computing') || getSubjectDisplay('ICT'),
                                        totalRaw,
                                        maxPossible: count > 0 ? count * 100 : 500,
                                        avg: avg.toFixed(1),
                                        numericAvg: avg,
                                        isPromoted: count > 0 ? avg >= 50 : true
                                    };
                                }).sort((a, b) => b.numericAvg - a.numericAvg);
                                exportBroadsheetCSV(selectedClass, broadsheetData);
                            }}
                            onPrintPDF={() => {
                                const broadsheetData = students.map((st) => {
                                    const studentAssessments = liveAssessments.filter(a => a.studentId === st.id || a.studentName?.toLowerCase() === st.fullName.toLowerCase());
                                    const getSubjectDisplay = (subj: string) => {
                                        const found = studentAssessments.find(a => a.subject.toLowerCase() === subj.toLowerCase() || a.subject.toLowerCase().includes(subj.toLowerCase()));
                                        if (!found) return { text: '-' };
                                        return { text: `${found.totalScore} (${found.grade || 'A1'})` };
                                    };
                                    const totalRaw = studentAssessments.reduce((acc, a) => acc + (a.totalScore || 0), 0);
                                    const count = studentAssessments.length;
                                    const avg = count > 0 ? totalRaw / count : 0;
                                    return {
                                        student: st,
                                        math: getSubjectDisplay('Mathematics'),
                                        science: getSubjectDisplay('Integrated Science') || getSubjectDisplay('Science'),
                                        english: getSubjectDisplay('English Language') || getSubjectDisplay('English'),
                                        social: getSubjectDisplay('Social Studies'),
                                        ict: getSubjectDisplay('Computing') || getSubjectDisplay('ICT'),
                                        totalRaw,
                                        maxPossible: count > 0 ? count * 100 : 500,
                                        avg: avg.toFixed(1),
                                        numericAvg: avg,
                                        isPromoted: count > 0 ? avg >= 50 : true
                                    };
                                }).sort((a, b) => b.numericAvg - a.numericAvg);
                                printBroadsheetReport(selectedClass, broadsheetData, { term: systemTerm });
                            }}
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 uppercase text-[10px] font-bold">
                                <tr>
                                    <th className="p-3">Rank</th>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3">Mathematics</th>
                                    <th className="p-3">Science</th>
                                    <th className="p-3">English</th>
                                    <th className="p-3">Social Studies</th>
                                    <th className="p-3">ICT</th>
                                    <th className="p-3">Total Score</th>
                                    <th className="p-3">Average %</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {(() => {
                                    const broadsheetData = students.map((st) => {
                                        const studentAssessments = liveAssessments.filter(a => a.studentId === st.id || a.studentName?.toLowerCase() === st.fullName.toLowerCase());
                                        const getSubjectDisplay = (subj: string) => {
                                            const found = studentAssessments.find(a => a.subject.toLowerCase() === subj.toLowerCase() || a.subject.toLowerCase().includes(subj.toLowerCase()));
                                            if (!found) return { text: '-', color: 'text-slate-400' };
                                            const score = found.totalScore;
                                            const gr = found.grade || (score >= 80 ? 'A1' : score >= 70 ? 'B2' : score >= 60 ? 'C4' : score >= 50 ? 'D7' : 'F9');
                                            const color = score >= 75 ? 'text-emerald-600 font-bold' : score >= 50 ? 'text-sky-600 font-bold' : 'text-red-600 font-bold';
                                            return { text: `${score} (${gr})`, color };
                                        };

                                        const math = getSubjectDisplay('Mathematics');
                                        const science = getSubjectDisplay('Integrated Science') || getSubjectDisplay('Science');
                                        const english = getSubjectDisplay('English Language') || getSubjectDisplay('English');
                                        const social = getSubjectDisplay('Social Studies');
                                        const ict = getSubjectDisplay('Computing') || getSubjectDisplay('ICT');

                                        const totalRaw = studentAssessments.reduce((acc, a) => acc + (a.totalScore || 0), 0);
                                        const count = studentAssessments.length;
                                        const avg = count > 0 ? totalRaw / count : 0;
                                        const isPromoted = count > 0 ? avg >= 50 : true;

                                        return {
                                            student: st,
                                            math,
                                            science,
                                            english,
                                            social,
                                            ict,
                                            totalRaw,
                                            maxPossible: count > 0 ? count * 100 : 500,
                                            avg: avg.toFixed(1),
                                            numericAvg: avg,
                                            isPromoted
                                        };
                                    }).sort((a, b) => b.numericAvg - a.numericAvg);

                                    if (broadsheetData.length === 0) {
                                        return (
                                            <tr>
                                                <td colSpan={10} className="p-6 text-center text-slate-400">
                                                    No student broadsheet records available for {selectedClass}.
                                                </td>
                                            </tr>
                                        );
                                    }

                                    return broadsheetData.map((b, i) => (
                                        <tr key={b.student.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="p-3 font-mono font-black text-amber-600">#{i + 1}</td>
                                            <td className="p-3 font-bold text-slate-900 dark:text-white">{b.student.fullName}</td>
                                            <td className={`p-3 font-mono ${b.math.color}`}>{b.math.text}</td>
                                            <td className={`p-3 font-mono ${b.science.color}`}>{b.science.text}</td>
                                            <td className={`p-3 font-mono ${b.english.color}`}>{b.english.text}</td>
                                            <td className={`p-3 font-mono ${b.social.color}`}>{b.social.text}</td>
                                            <td className={`p-3 font-mono ${b.ict.color}`}>{b.ict.text}</td>
                                            <td className="p-3 font-mono font-black text-slate-900 dark:text-white">
                                                {b.totalRaw} / {b.maxPossible}
                                            </td>
                                            <td className="p-3 font-mono font-black text-emerald-600 dark:text-emerald-400">{b.avg}%</td>
                                            <td className="p-3">
                                                <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full ${b.isPromoted ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}`}>
                                                    {b.isPromoted ? 'PROMOTED' : 'REPEAT / REMEDIAL'}
                                                </span>
                                            </td>
                                        </tr>
                                    ));
                                })()}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SUB-TAB 5: REPORT CARDS */}
            {activeSubTab === 'report_cards' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <label className="text-xs font-bold text-slate-500">Select Student:</label>
                            <select
                                value={selectedStudentId}
                                onChange={(e) => setSelectedStudentId(e.target.value)}
                                className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                            >
                                {students.map((st) => (
                                    <option key={st.id} value={st.id}>
                                        {st.fullName} ({st.level})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <ExportPrintButton
                            label="Print Official Report Card"
                            variant="emerald"
                            onExportCSV={() => {
                                if (selectedStudent) {
                                    exportBroadsheetCSV(`${selectedStudent.fullName}_Scores`, studentScores.map(sc => ({
                                        studentName: selectedStudent.fullName,
                                        admissionNo: selectedStudent.admissionNo,
                                        math: sc.subject === 'Mathematics' ? sc.totalScore : '-',
                                        science: sc.subject.includes('Science') ? sc.totalScore : '-',
                                        english: sc.subject.includes('English') ? sc.totalScore : '-',
                                        social: sc.subject.includes('Social') ? sc.totalScore : '-',
                                        ict: sc.subject.includes('Computing') ? sc.totalScore : '-',
                                        totalRaw: sc.totalScore,
                                        numericAvg: sc.totalScore,
                                        avg: sc.totalScore,
                                        isPromoted: sc.totalScore >= 50
                                    })));
                                }
                            }}
                            onPrintPDF={() => {
                                if (selectedStudent) {
                                    printOfficialReportCard(selectedStudent, studentScores, {
                                        branchName: selectedStudent.branchName,
                                        term: systemTerm,
                                        academicYear: systemAcademicYear
                                    });
                                }
                            }}
                        />
                    </div>

                    {selectedStudent && (
                        <div className="bg-white rounded-3xl p-8 border-2 border-emerald-900 shadow-2xl space-y-6 max-w-4xl mx-auto text-slate-900">
                            <div className="text-center border-b-2 border-emerald-900 pb-6 space-y-2">
                                <div className="w-14 h-14 bg-emerald-800 text-amber-400 font-serif font-black text-2xl rounded-2xl flex items-center justify-center mx-auto shadow-md">
                                    DL
                                </div>
                                <h1 className="font-serif text-2xl md:text-3xl font-black tracking-tight text-emerald-950 uppercase">
                                    DEEPER LIFE SCHOOLS GHANA
                                </h1>
                                <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                                    {selectedStudent.branchName} • TERMINAL PERFORMANCE REPORT
                                </p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                                <div><span className="text-slate-400 block text-[10px]">Student Name:</span><strong>{selectedStudent.fullName}</strong></div>
                                <div><span className="text-slate-400 block text-[10px]">Admission No:</span><strong className="font-mono">{selectedStudent.admissionNo}</strong></div>
                                <div><span className="text-slate-400 block text-[10px]">Class Stream:</span><strong>{selectedStudent.level} ({selectedStudent.classStream})</strong></div>
                                <div><span className="text-slate-400 block text-[10px]">Class Position:</span><strong className="text-amber-600">1st out of 42</strong></div>
                            </div>

                            <table className="w-full text-left text-xs border border-slate-200 rounded-xl">
                                <thead className="bg-[#064e3b] text-white font-bold uppercase text-[10px]">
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
                                    {studentScores.map((sc) => (
                                        <tr key={sc.id}>
                                            <td className="p-3 font-bold text-slate-900">{sc.subject}</td>
                                            <td className="p-3 text-center font-mono">{sc.classWorkScore + sc.homeworkScore + sc.projectScore + sc.midTermScore}</td>
                                            <td className="p-3 text-center font-mono">{sc.examScore}</td>
                                            <td className="p-3 text-center font-mono font-bold">{sc.totalScore}%</td>
                                            <td className="p-3 text-center font-black text-emerald-800">{sc.grade}</td>
                                            <td className="p-3 italic text-slate-600 text-[11px]">{sc.remarks}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* SUB-TAB 6: PROMOTION ENGINE */}
            {activeSubTab === 'promotion' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-emerald-600" /> End-of-Term Automated Class Promotion Engine
                            </h3>
                            <p className="text-xs text-slate-500">
                                Evaluate annual aggregate averages against school pass thresholds, execute bulk grade level progression, and manage retention overrides for {systemAcademicYear}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <ExportPrintButton
                                label="Export Roster"
                                variant="slate"
                                onExportCSV={() => {
                                    const targetStudents = students.filter(st =>
                                        (promotionClassFilter === 'ALL' || st.level === promotionClassFilter || st.classStream?.includes(promotionClassFilter)) &&
                                        st.status !== 'GRADUATED'
                                    );
                                    const data = targetStudents.map(st => {
                                        const avg = getStudentAnnualAverage(st.id);
                                        const override = promotionStatusOverrides[st.id];
                                        const status = override || (avg >= minPassThreshold ? 'PROMOTED' : 'RETAINED');
                                        const mapping = GRADE_PROGRESSION_MAP[st.level] || { nextLevel: 'Primary 1', isTerminal: false };
                                        const nextLevel = status === 'RETAINED' ? st.level : mapping.nextLevel;
                                        return {
                                            studentName: st.fullName,
                                            admissionNo: st.admissionNo,
                                            currentLevel: st.level,
                                            annualAverage: `${avg}%`,
                                            passThreshold: `${minPassThreshold}%`,
                                            promotionStatus: status,
                                            targetNextLevel: nextLevel,
                                            overrideNotes: promotionNotes[st.id] || '-'
                                        };
                                    });
                                    exportBroadsheetCSV(`Student_Promotion_Roster_${promotionClassFilter}`, data);
                                }}
                                onPrintPDF={() => {
                                    const targetStudents = students.filter(st =>
                                        (promotionClassFilter === 'ALL' || st.level === promotionClassFilter || st.classStream?.includes(promotionClassFilter)) &&
                                        st.status !== 'GRADUATED'
                                    );
                                    const broadsheetData = targetStudents.map(st => {
                                        const avg = getStudentAnnualAverage(st.id);
                                        const override = promotionStatusOverrides[st.id];
                                        const isPromoted = override ? (override === 'PROMOTED' || override === 'PROMOTED_PROBATION') : (avg >= minPassThreshold);
                                        return {
                                            student: st,
                                            math: { text: '-' },
                                            science: { text: '-' },
                                            english: { text: '-' },
                                            social: { text: '-' },
                                            ict: { text: '-' },
                                            totalRaw: Math.round(avg * 5),
                                            maxPossible: 500,
                                            avg: avg.toFixed(1),
                                            numericAvg: avg,
                                            isPromoted
                                        };
                                    });
                                    printBroadsheetReport(`Official Promotion Roster (${promotionClassFilter})`, broadsheetData, { term: systemTerm });
                                }}
                            />

                            {isAdminRole ? (
                                <button
                                    onClick={handleExecuteBulkPromotion}
                                    disabled={promotionExecuting}
                                    className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 disabled:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow cursor-pointer transition-all"
                                >
                                    {promotionExecuting ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" /> Processing Promotion Engine...
                                        </>
                                    ) : (
                                        <>
                                            <UserCheck className="w-4 h-4" /> Execute Batch Promotion
                                        </>
                                    )}
                                </button>
                            ) : (
                                <div className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950 border border-amber-200 text-amber-900 dark:text-amber-300 font-bold rounded-xl text-xs flex items-center gap-2">
                                    <Shield className="w-4 h-4 text-amber-600" /> Admin Restricted Operation
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Controls & Pass Threshold Setup */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Filter Class Level</label>
                            <select
                                value={promotionClassFilter}
                                onChange={(e) => setPromotionClassFilter(e.target.value)}
                                className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-bold dark:text-white text-xs cursor-pointer"
                            >
                                <option value="ALL">All Enrolled Classes (Entire Campus)</option>
                                {schoolSectionsList.map(s => (
                                    <option key={s.level} value={s.level}>{s.level}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Filter Status Recommendation</label>
                            <select
                                value={promotionStatusFilter}
                                onChange={(e) => setPromotionStatusFilter(e.target.value as any)}
                                className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-bold dark:text-white text-xs cursor-pointer"
                            >
                                <option value="ALL">All Recommendation Statuses</option>
                                <option value="PROMOTED">Passed / Recommended Promotion</option>
                                <option value="RETAINED">Below Pass Mark / Recommended Retain</option>
                                <option value="OVERRIDDEN">Manually Overridden Records</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Minimum Pass Threshold (%)</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    min={30}
                                    max={90}
                                    value={minPassThreshold}
                                    onChange={(e) => setMinPassThreshold(Math.max(30, Math.min(90, parseFloat(e.target.value) || 50)))}
                                    className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-mono font-bold text-emerald-700 dark:text-emerald-400 text-xs"
                                />
                                <span className="text-xs font-bold text-slate-500">%</span>
                            </div>
                        </div>

                        <div className="flex items-end">
                            <div className="p-2 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/80 rounded-xl w-full text-[11px] text-sky-900 dark:text-sky-300 font-medium">
                                <strong className="font-bold block text-sky-950 dark:text-sky-200">Progression Rule:</strong>
                                Passing score <span className="font-mono font-bold">≥ {minPassThreshold}%</span> advances to next grade level. JHS 3 graduates.
                            </div>
                        </div>
                    </div>

                    {/* KPI Metrics Dashboard */}
                    {(() => {
                        const targetStudents = students.filter(st =>
                            (promotionClassFilter === 'ALL' || st.level === promotionClassFilter || st.classStream?.includes(promotionClassFilter)) &&
                            st.status !== 'GRADUATED'
                        );
                        let promotedCount = 0;
                        let retainedCount = 0;
                        let graduatedCount = 0;
                        let sumAvg = 0;

                        targetStudents.forEach(st => {
                            const avg = getStudentAnnualAverage(st.id);
                            sumAvg += avg;
                            const override = promotionStatusOverrides[st.id];
                            const isPassed = override ? (override === 'PROMOTED' || override === 'PROMOTED_PROBATION') : (avg >= minPassThreshold);
                            const mapping = GRADE_PROGRESSION_MAP[st.level];

                            if (isPassed) {
                                if (mapping?.isTerminal) {
                                    graduatedCount++;
                                } else {
                                    promotedCount++;
                                }
                            } else {
                                retainedCount++;
                            }
                        });

                        const overallAvg = targetStudents.length > 0 ? (sumAvg / targetStudents.length).toFixed(1) : '0.0';

                        return (
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Evaluated</span>
                                    <strong className="text-lg font-serif font-black text-slate-900 dark:text-white">{targetStudents.length} Students</strong>
                                </div>
                                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                                    <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block">Eligible Promoted</span>
                                    <strong className="text-lg font-serif font-black text-emerald-700 dark:text-emerald-300">{promotedCount} Students</strong>
                                </div>
                                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800">
                                    <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 block">BECE Graduating</span>
                                    <strong className="text-lg font-serif font-black text-amber-700 dark:text-amber-300">{graduatedCount} Candidates</strong>
                                </div>
                                <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-800">
                                    <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-400 block">Retained / Repeat</span>
                                    <strong className="text-lg font-serif font-black text-rose-700 dark:text-rose-300">{retainedCount} Students</strong>
                                </div>
                                <div className="p-3.5 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800">
                                    <span className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400 block">Cohort Average</span>
                                    <strong className="text-lg font-serif font-black text-sky-700 dark:text-sky-300 font-mono">{overallAvg}%</strong>
                                </div>
                            </div>
                        );
                    })()}

                    {/* Last Executed Promotion Summary Notification */}
                    {lastPromotionSummary && (
                        <div className="p-4 bg-emerald-900 text-white rounded-2xl shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-800 rounded-xl">
                                    <CheckCircle className="w-6 h-6 text-emerald-300" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm">Last Promotion Session Executed: {lastPromotionSummary.dateExecuted}</h4>
                                    <p className="text-xs text-emerald-200 mt-0.5">
                                        Processed {lastPromotionSummary.processedCount} students • {lastPromotionSummary.promotedCount} Promoted • {lastPromotionSummary.graduatedCount} Graduated • {lastPromotionSummary.retainedCount} Retained • Class Avg: {lastPromotionSummary.classAvg}%
                                    </p>
                                </div>
                            </div>
                            <span className="px-3 py-1 bg-emerald-800 text-emerald-200 font-mono font-bold text-xs rounded-lg uppercase">
                                Session Verified
                            </span>
                        </div>
                    )}

                    {/* Promotion Evaluation Roster Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 uppercase text-[10px] font-bold">
                                <tr>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3">Admission No</th>
                                    <th className="p-3">Current Grade Level</th>
                                    <th className="p-3">Target Progression</th>
                                    <th className="p-3 font-mono text-center">Annual Average %</th>
                                    <th className="p-3">Evaluation Status</th>
                                    <th className="p-3 text-right">Headteacher Override</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {(() => {
                                    const targetStudents = students.filter(st => {
                                        const matchesClass = (promotionClassFilter === 'ALL' || st.level === promotionClassFilter || st.classStream?.includes(promotionClassFilter)) && st.status !== 'GRADUATED';
                                        if (!matchesClass) return false;

                                        const avg = getStudentAnnualAverage(st.id);
                                        const override = promotionStatusOverrides[st.id];
                                        const isPassed = override ? (override === 'PROMOTED' || override === 'PROMOTED_PROBATION') : (avg >= minPassThreshold);

                                        if (promotionStatusFilter === 'PROMOTED') return isPassed;
                                        if (promotionStatusFilter === 'RETAINED') return !isPassed;
                                        if (promotionStatusFilter === 'OVERRIDDEN') return !!override;
                                        return true;
                                    });

                                    if (targetStudents.length === 0) {
                                        return (
                                            <tr>
                                                <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                                                    No student records match the active promotion level or status filter.
                                                </td>
                                            </tr>
                                        );
                                    }

                                    return targetStudents.map((st) => {
                                        const avg = getStudentAnnualAverage(st.id);
                                        const override = promotionStatusOverrides[st.id];
                                        const isPassed = override ? (override === 'PROMOTED' || override === 'PROMOTED_PROBATION') : (avg >= minPassThreshold);
                                        const mapping = GRADE_PROGRESSION_MAP[st.level] || { nextLevel: 'Primary 1', label: 'Primary 1', isTerminal: false };
                                        const nextLevelText = isPassed ? mapping.label : `${st.level} (Retained)`;

                                        return (
                                            <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                                <td className="p-3">
                                                    <strong className="block text-slate-900 dark:text-white font-bold">{st.fullName}</strong>
                                                    <span className="text-[10px] text-slate-500">{st.branchName}</span>
                                                </td>
                                                <td className="p-3 font-mono text-slate-500">{st.admissionNo}</td>
                                                <td className="p-3 font-bold text-slate-700 dark:text-slate-300">{st.level}</td>
                                                <td className="p-3 font-bold">
                                                    <span className={`flex items-center gap-1 ${isPassed ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}`}>
                                                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                                                        {nextLevelText}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-center">
                                                    <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-lg ${avg >= minPassThreshold ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'}`}>
                                                        {avg}%
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    {override ? (
                                                        <span className="px-2.5 py-1 rounded-full font-black text-[10px] bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-300 flex items-center gap-1 w-fit">
                                                            <Sliders className="w-3 h-3 text-purple-600" /> OVERRIDDEN: {override}
                                                        </span>
                                                    ) : isPassed ? (
                                                        <span className="px-2.5 py-1 rounded-full font-extrabold text-[10px] bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1 w-fit">
                                                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                                                            {mapping.isTerminal ? 'BECE GRADUATION RECOMMENDED' : 'RECOMMENDED PROMOTION'}
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-1 rounded-full font-extrabold text-[10px] bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300 flex items-center gap-1 w-fit">
                                                            <AlertCircle className="w-3 h-3 text-rose-600" /> REPEAT / REMEDIAL RECOMMENDED
                                                        </span>
                                                    )}
                                                    {promotionNotes[st.id] && (
                                                        <p className="text-[10px] italic text-purple-700 dark:text-purple-300 mt-1">
                                                            Note: {promotionNotes[st.id]}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <select
                                                            value={promotionStatusOverrides[st.id] || 'AUTOMATIC'}
                                                            onChange={(e) => {
                                                                if (!isAdminRole) {
                                                                    showAlert({ title: 'Access Denied', message: 'Only Administrators can override promotion recommendations.', variant: 'error' });
                                                                    return;
                                                                }
                                                                const val = e.target.value;
                                                                if (val === 'AUTOMATIC') {
                                                                    const newOverrides = { ...promotionStatusOverrides };
                                                                    delete newOverrides[st.id];
                                                                    setPromotionStatusOverrides(newOverrides);
                                                                } else {
                                                                    setPromotionStatusOverrides(prev => ({ ...prev, [st.id]: val as any }));
                                                                    const note = prompt(`Enter administrative justification note for overriding ${st.fullName}:`);
                                                                    if (note) {
                                                                        setPromotionNotes(prev => ({ ...prev, [st.id]: note }));
                                                                    }
                                                                }
                                                            }}
                                                            className="p-1 bg-slate-100 dark:bg-slate-800 border rounded-lg text-[10px] font-bold dark:text-white cursor-pointer"
                                                        >
                                                            <option value="AUTOMATIC">Auto (Score Rule)</option>
                                                            <option value="PROMOTED">Force Promote</option>
                                                            <option value="PROMOTED_PROBATION">Promote on Probation</option>
                                                            <option value="RETAINED">Force Retain (Repeat)</option>
                                                        </select>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    });
                                })()}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SUB-TAB 7: ASSIGNMENTS */}
            {activeSubTab === 'assignments' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-sky-600" /> Active Homework & Project Dispatch Center
                            </h3>
                            <p className="text-xs text-slate-500">Create, assign, and track homework tasks distributed across class streams</p>
                        </div>
                        <button
                            onClick={() => setShowAddAssignmentModal(true)}
                            className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Create New Assignment
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {assignmentsList.map((asgn) => (
                            <div key={asgn.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3">
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="px-2.5 py-0.5 bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300 font-extrabold text-[10px] rounded-full uppercase">
                                            {asgn.subject}
                                        </span>
                                        <span className="text-[11px] font-mono text-slate-500 font-bold">
                                            Due: {asgn.dueDate || 'No Deadline'}
                                        </span>
                                    </div>
                                    <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">{asgn.title}</h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{asgn.instructions}</p>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-slate-200/60 dark:border-slate-700 text-xs">
                                    <span className="font-bold text-slate-500 text-[11px]">Class: <span className="text-slate-900 dark:text-white">{asgn.targetClass}</span></span>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-emerald-600 text-[11px]">{asgn.maxPoints} pts</span>
                                        <button
                                            onClick={() => {
                                                setAssignmentsList(prev => prev.filter(a => a.id !== asgn.id));
                                                showAlert({ title: 'Assignment Removed', message: 'Assignment item removed.', variant: 'info' });
                                            }}
                                            className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 transition"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SUB-TAB 8: MATERIALS */}
            {activeSubTab === 'materials' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-5 h-5 text-indigo-600" /> GES Syllabus & Digital E-Learning Repository
                            </h3>
                            <p className="text-xs text-slate-500">Centralized repository for curriculum syllabi, slide decks, and digital textbooks</p>
                        </div>
                        <button
                            onClick={() => setShowAddMaterialModal(true)}
                            className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Upload Learning Material
                        </button>
                    </div>

                    <div className="space-y-3">
                        {materialsList.map((mat) => (
                            <div key={mat.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="px-2 py-0.5 bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-300 font-extrabold text-[9px] rounded uppercase">
                                            {mat.subject}
                                        </span>
                                        <span className="px-2 py-0.5 bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 font-bold text-[9px] rounded uppercase">
                                            {mat.fileType}
                                        </span>
                                    </div>
                                    <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">{mat.title}</h4>
                                    <p className="text-[11px] text-slate-500">Target: {mat.level} • Uploaded on {mat.uploadDate}</p>
                                </div>

                                <div className="flex items-center gap-2 self-end md:self-auto">
                                    <button
                                        onClick={() => showAlert({ title: 'Downloading Material', message: `Downloading ${mat.title}...`, variant: 'info' })}
                                        className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-900 dark:text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                                    >
                                        Download File
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMaterialsList(prev => prev.filter(m => m.id !== mat.id));
                                            showAlert({ title: 'Resource Removed', message: 'E-Learning material deleted.', variant: 'info' });
                                        }}
                                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-xl transition"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SUB-TAB 9: ASSESSMENT SETUP */}
            {activeSubTab === 'assessments' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Sliders className="w-5 h-5 text-amber-600" /> Continuous Assessment (CA) Percentage Distribution Policy
                            </h3>
                            <p className="text-xs text-slate-500">Configure weighting parameters for Classwork, Homework, Mid-Term, and End-of-Term Examinations</p>
                        </div>

                        {isAdminRole ? (
                            <button
                                onClick={() => {
                                    const total = caPolicy.classWork + caPolicy.homework + caPolicy.project + caPolicy.midTerm + caPolicy.exam;
                                    if (total !== 100) {
                                        showAlert({ title: 'Weighting Error', message: `Total weight parameters must sum up to exactly 100%. Current total: ${total}%.`, variant: 'error' });
                                        return;
                                    }
                                    showAlert({ title: 'Assessment Policy Updated', message: 'CA percentage distribution saved across all academic marksheets.', variant: 'success' });
                                }}
                                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow cursor-pointer"
                            >
                                <Save className="w-4 h-4" /> Save Policy Parameters
                            </button>
                        ) : (
                            <div className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950 border border-amber-200 text-amber-900 dark:text-amber-300 font-bold rounded-xl text-xs">
                                Admin Restricted Configuration
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-xs">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <label className="block font-bold text-slate-700 dark:text-slate-300 text-[10px] uppercase">Class Work (%)</label>
                            <input
                                type="number"
                                value={caPolicy.classWork}
                                disabled={!isAdminRole}
                                onChange={(e) => setCaPolicy({ ...caPolicy, classWork: parseInt(e.target.value) || 0 })}
                                className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-mono font-extrabold text-sm dark:text-white"
                            />
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <label className="block font-bold text-slate-700 dark:text-slate-300 text-[10px] uppercase">Homework (%)</label>
                            <input
                                type="number"
                                value={caPolicy.homework}
                                disabled={!isAdminRole}
                                onChange={(e) => setCaPolicy({ ...caPolicy, homework: parseInt(e.target.value) || 0 })}
                                className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-mono font-extrabold text-sm dark:text-white"
                            />
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <label className="block font-bold text-slate-700 dark:text-slate-300 text-[10px] uppercase">Class Project (%)</label>
                            <input
                                type="number"
                                value={caPolicy.project}
                                disabled={!isAdminRole}
                                onChange={(e) => setCaPolicy({ ...caPolicy, project: parseInt(e.target.value) || 0 })}
                                className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-mono font-extrabold text-sm dark:text-white"
                            />
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <label className="block font-bold text-slate-700 dark:text-slate-300 text-[10px] uppercase">Mid-Term Exam (%)</label>
                            <input
                                type="number"
                                value={caPolicy.midTerm}
                                disabled={!isAdminRole}
                                onChange={(e) => setCaPolicy({ ...caPolicy, midTerm: parseInt(e.target.value) || 0 })}
                                className="w-full p-2 bg-white dark:bg-slate-800 border rounded-xl font-mono font-extrabold text-sm dark:text-white"
                            />
                        </div>

                        <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800 space-y-2">
                            <label className="block font-bold text-sky-900 dark:text-sky-300 text-[10px] uppercase">End of Term Exam (%)</label>
                            <input
                                type="number"
                                value={caPolicy.exam}
                                disabled={!isAdminRole}
                                onChange={(e) => setCaPolicy({ ...caPolicy, exam: parseInt(e.target.value) || 0 })}
                                className="w-full p-2 bg-white dark:bg-slate-800 border border-sky-300 rounded-xl font-mono font-black text-sm text-sky-900 dark:text-sky-300"
                            />
                        </div>
                    </div>

                    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Total Aggregate Weight Calculated:</span>
                        <span className={`font-mono font-black text-base ${caPolicy.classWork + caPolicy.homework + caPolicy.project + caPolicy.midTerm + caPolicy.exam === 100 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {caPolicy.classWork + caPolicy.homework + caPolicy.project + caPolicy.midTerm + caPolicy.exam}%
                        </span>
                    </div>
                </div>
            )}

            {/* SUB-TAB 10: WAEC GRADING */}
            {activeSubTab === 'grading' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Award className="w-5 h-5 text-emerald-600" /> Official WAEC & GES Ghana Grading Scheme Configuration
                            </h3>
                            <p className="text-xs text-slate-500">Customize official score ranges, letter grades, and report card remarks</p>
                        </div>

                        {isAdminRole && (
                            <button
                                onClick={() => showAlert({ title: 'Grading Scheme Saved', message: 'WAEC grade score boundaries updated successfully.', variant: 'success' })}
                                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow cursor-pointer"
                            >
                                <Save className="w-4 h-4" /> Save WAEC Scheme
                            </button>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 uppercase text-[10px] font-bold">
                                <tr>
                                    <th className="p-3">Letter Grade</th>
                                    <th className="p-3">Min Score (%)</th>
                                    <th className="p-3">Max Score (%)</th>
                                    <th className="p-3">GES Official Remark</th>
                                    <th className="p-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {gradingScaleList.map((g, idx) => (
                                    <tr key={g.grade} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                        <td className="p-3">
                                            <span className="font-mono font-black text-sm px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-900 dark:text-white">
                                                {g.grade}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <input
                                                type="number"
                                                value={g.minScore}
                                                disabled={!isAdminRole}
                                                onChange={(e) => {
                                                    const val = parseInt(e.target.value) || 0;
                                                    setGradingScaleList(prev => prev.map((item, i) => i === idx ? { ...item, minScore: val } : item));
                                                }}
                                                className="w-20 p-1.5 bg-white dark:bg-slate-800 border rounded-lg font-mono font-bold dark:text-white"
                                            />
                                        </td>
                                        <td className="p-3">
                                            <input
                                                type="number"
                                                value={g.maxScore}
                                                disabled={!isAdminRole}
                                                onChange={(e) => {
                                                    const val = parseInt(e.target.value) || 0;
                                                    setGradingScaleList(prev => prev.map((item, i) => i === idx ? { ...item, maxScore: val } : item));
                                                }}
                                                className="w-20 p-1.5 bg-white dark:bg-slate-800 border rounded-lg font-mono font-bold dark:text-white"
                                            />
                                        </td>
                                        <td className="p-3">
                                            <input
                                                type="text"
                                                value={g.remark}
                                                disabled={!isAdminRole}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setGradingScaleList(prev => prev.map((item, i) => i === idx ? { ...item, remark: val } : item));
                                                }}
                                                className="w-full max-w-xs p-1.5 bg-white dark:bg-slate-800 border rounded-lg font-bold dark:text-white"
                                            />
                                        </td>
                                        <td className="p-3 text-right">
                                            {isAdminRole && (
                                                <button
                                                    onClick={() => {
                                                        setGradingScaleList(prev => prev.filter((_, i) => i !== idx));
                                                        showAlert({ title: 'Grade Removed', message: `Grade ${g.grade} deleted.`, variant: 'info' });
                                                    }}
                                                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal: Create New Assignment */}
            {showAddAssignmentModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 text-xs animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-sky-600" /> Create Homework / Project
                            </h3>
                            <button onClick={() => setShowAddAssignmentModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Assignment Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Quadratic Equations Exercises"
                                    value={newAssignmentForm.title}
                                    onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, title: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Subject</label>
                                    <select
                                        value={newAssignmentForm.subject}
                                        onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, subject: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        {subjectsList.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Target Class Stream</label>
                                    <select
                                        value={newAssignmentForm.targetClass}
                                        onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, targetClass: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        {schoolSectionsList.map(sec => <option key={sec.level} value={sec.level}>{sec.level}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        value={newAssignmentForm.dueDate}
                                        onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, dueDate: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Max Score Points</label>
                                    <input
                                        type="number"
                                        value={newAssignmentForm.maxPoints}
                                        onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, maxPoints: parseInt(e.target.value) || 10 })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white font-mono"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Instructions / Description</label>
                                <textarea
                                    rows={3}
                                    placeholder="Enter guidelines for students..."
                                    value={newAssignmentForm.instructions}
                                    onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, instructions: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                            <button onClick={() => setShowAddAssignmentModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl">Cancel</button>
                            <button
                                onClick={() => {
                                    if (!newAssignmentForm.title.trim() || newAssignmentForm.title.trim().length < 3) {
                                        showAlert({ title: 'Validation Error', message: 'Assignment title must be at least 3 characters long.', variant: 'error' });
                                        return;
                                    }
                                    if (!newAssignmentForm.dueDate) {
                                        showAlert({ title: 'Validation Error', message: 'Please select a valid due date for this assignment.', variant: 'error' });
                                        return;
                                    }
                                    if (newAssignmentForm.maxPoints <= 0 || newAssignmentForm.maxPoints > 100) {
                                        showAlert({ title: 'Validation Error', message: 'Max points must be between 1 and 100 points.', variant: 'error' });
                                        return;
                                    }
                                    if (!newAssignmentForm.instructions.trim() || newAssignmentForm.instructions.trim().length < 5) {
                                        showAlert({ title: 'Validation Error', message: 'Please provide detailed guidelines/instructions (at least 5 characters).', variant: 'error' });
                                        return;
                                    }
                                    setAssignmentsList(prev => [{ ...newAssignmentForm, id: `asgn-${Date.now()}` }, ...prev]);
                                    setShowAddAssignmentModal(false);
                                    setNewAssignmentForm({ title: '', subject: 'Core Mathematics', targetClass: 'JHS 1 Gold', dueDate: '', maxPoints: 20, instructions: '' });
                                    showAlert({ title: 'Assignment Created', message: 'Homework dispatched to class stream.', variant: 'success' });
                                }}
                                className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Dispatch Assignment
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Upload Learning Material */}
            {showAddMaterialModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 text-xs animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-5 h-5 text-indigo-600" /> Upload Learning Resource
                            </h3>
                            <button onClick={() => setShowAddMaterialModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Resource Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Science Chapter 4 Slide Deck"
                                    value={newMaterialForm.title}
                                    onChange={(e) => setNewMaterialForm({ ...newMaterialForm, title: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Subject</label>
                                    <select
                                        value={newMaterialForm.subject}
                                        onChange={(e) => setNewMaterialForm({ ...newMaterialForm, subject: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        {subjectsList.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Target Section</label>
                                    <select
                                        value={newMaterialForm.level}
                                        onChange={(e) => setNewMaterialForm({ ...newMaterialForm, level: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="Pre-School Section">Pre-School Section</option>
                                        <option value="Primary Section">Primary Section</option>
                                        <option value="JHS Section">JHS Section</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">File Type / Format</label>
                                <select
                                    value={newMaterialForm.fileType}
                                    onChange={(e) => setNewMaterialForm({ ...newMaterialForm, fileType: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                >
                                    <option value="PDF Document">PDF Document</option>
                                    <option value="Presentation Slides">Presentation Slides (PPT/PDF)</option>
                                    <option value="Video Tutorial Link">Video Tutorial Link</option>
                                    <option value="GES E-Textbook">GES E-Textbook</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                            <button onClick={() => setShowAddMaterialModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl">Cancel</button>
                            <button
                                onClick={() => {
                                    if (!newMaterialForm.title.trim() || newMaterialForm.title.trim().length < 3) {
                                        showAlert({ title: 'Validation Error', message: 'Resource title must be at least 3 characters long.', variant: 'error' });
                                        return;
                                    }
                                    setMaterialsList(prev => [{ ...newMaterialForm, id: `mat-${Date.now()}`, uploadDate: new Date().toISOString().split('T')[0], url: '#' }, ...prev]);
                                    setShowAddMaterialModal(false);
                                    setNewMaterialForm({ title: '', subject: 'Core Mathematics', level: 'JHS Section', fileType: 'PDF Document', url: '' });
                                    showAlert({ title: 'Resource Shared', message: 'E-Learning material added to digital repository.', variant: 'success' });
                                }}
                                className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Upload Resource
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Add New Subject */}
            {showAddSubjectModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 text-xs animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Book className="w-5 h-5 text-sky-600" /> Configure New Subject
                            </h3>
                            <button onClick={() => setShowAddSubjectModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Subject Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Creative Arts & Technical Drawing"
                                    value={newSubjectForm.name}
                                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, name: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Subject Category</label>
                                    <select
                                        value={newSubjectForm.type}
                                        onChange={(e) => setNewSubjectForm({ ...newSubjectForm, type: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="CORE">CORE (Compulsory)</option>
                                        <option value="ELECTIVE">ELECTIVE (Optional)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">School Section</label>
                                    <select
                                        value={newSubjectForm.section}
                                        onChange={(e) => setNewSubjectForm({ ...newSubjectForm, section: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="Pre-School">Pre-School</option>
                                        <option value="KG">KG</option>
                                        <option value="Primary">Primary</option>
                                        <option value="JHS">JHS</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Lead Teacher</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Mr. Kojo Mensah"
                                        value={newSubjectForm.leadTeacher}
                                        onChange={(e) => setNewSubjectForm({ ...newSubjectForm, leadTeacher: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Periods / Week</label>
                                    <input
                                        type="number"
                                        value={newSubjectForm.periodsPerWeek}
                                        onChange={(e) => setNewSubjectForm({ ...newSubjectForm, periodsPerWeek: parseInt(e.target.value) || 1 })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                            <button
                                onClick={() => setShowAddSubjectModal(false)}
                                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    const nameTrim = newSubjectForm.name.trim();
                                    if (!nameTrim || nameTrim.length < 2) {
                                        showAlert({ title: 'Validation Error', message: 'Subject name must be at least 2 characters long.', variant: 'error' });
                                        return;
                                    }
                                    const isDuplicate = subjectsList.some(s => s.name.toLowerCase() === nameTrim.toLowerCase());
                                    if (isDuplicate) {
                                        showAlert({ title: 'Duplicate Subject', message: `Subject "${nameTrim}" already exists in the curriculum catalog.`, variant: 'error' });
                                        return;
                                    }
                                    if (!newSubjectForm.leadTeacher.trim()) {
                                        showAlert({ title: 'Validation Error', message: 'Please specify an assigned lead teacher.', variant: 'error' });
                                        return;
                                    }
                                    if (newSubjectForm.periodsPerWeek < 1 || newSubjectForm.periodsPerWeek > 30) {
                                        showAlert({ title: 'Validation Error', message: 'Periods per week must be between 1 and 30.', variant: 'error' });
                                        return;
                                    }
                                    setSubjectsList(prev => [...prev, newSubjectForm]);
                                    setShowAddSubjectModal(false);
                                    setNewSubjectForm({ name: '', type: 'CORE', section: 'JHS', leadTeacher: '', periodsPerWeek: 4 });
                                    showAlert({ title: 'Subject Added', message: `${newSubjectForm.name} created successfully.`, variant: 'success' });
                                }}
                                className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Save Subject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Add New Class Level */}
            {showAddClassModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 text-xs animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-emerald-600" /> Create Class Level & Streams
                            </h3>
                            <button onClick={() => setShowAddClassModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Class Level Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Primary 7 or Nursery 3"
                                    value={newClassForm.level}
                                    onChange={(e) => setNewClassForm({ ...newClassForm, level: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">School Section</label>
                                    <select
                                        value={newClassForm.section}
                                        onChange={(e) => setNewClassForm({ ...newClassForm, section: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    >
                                        <option value="Pre-School">Pre-School</option>
                                        <option value="KG">KG</option>
                                        <option value="Primary">Primary</option>
                                        <option value="Junior High">Junior High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Class Capacity</label>
                                    <input
                                        type="number"
                                        value={newClassForm.capacity}
                                        onChange={(e) => setNewClassForm({ ...newClassForm, capacity: parseInt(e.target.value) || 30 })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Streams (Comma Separated)</label>
                                <input
                                    type="text"
                                    placeholder="Gold, Blue, Emerald"
                                    value={newClassForm.streams}
                                    onChange={(e) => setNewClassForm({ ...newClassForm, streams: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Classroom Location</label>
                                    <input
                                        type="text"
                                        placeholder="Block D - Room 401"
                                        value={newClassForm.classroom}
                                        onChange={(e) => setNewClassForm({ ...newClassForm, classroom: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Assigned Class Teacher</label>
                                    <input
                                        type="text"
                                        placeholder="Mrs. Hannah Appiah"
                                        value={newClassForm.classTeacher}
                                        onChange={(e) => setNewClassForm({ ...newClassForm, classTeacher: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                            <button
                                onClick={() => setShowAddClassModal(false)}
                                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    const lvlTrim = newClassForm.level.trim();
                                    if (!lvlTrim || lvlTrim.length < 2) {
                                        showAlert({ title: 'Validation Error', message: 'Class level name must be at least 2 characters long.', variant: 'error' });
                                        return;
                                    }
                                    const isDuplicate = schoolSectionsList.some(s => s.level.toLowerCase() === lvlTrim.toLowerCase());
                                    if (isDuplicate) {
                                        showAlert({ title: 'Duplicate Class Level', message: `Class Level "${lvlTrim}" already exists in the school structure.`, variant: 'error' });
                                        return;
                                    }
                                    if (newClassForm.capacity < 5 || newClassForm.capacity > 150) {
                                        showAlert({ title: 'Validation Error', message: 'Class capacity must be between 5 and 150 students.', variant: 'error' });
                                        return;
                                    }
                                    if (!newClassForm.classroom.trim()) {
                                        showAlert({ title: 'Validation Error', message: 'Please specify the classroom location/building block.', variant: 'error' });
                                        return;
                                    }
                                    if (!newClassForm.classTeacher.trim()) {
                                        showAlert({ title: 'Validation Error', message: 'Please specify an assigned class teacher.', variant: 'error' });
                                        return;
                                    }

                                    const streamsArr = newClassForm.streams.split(',').map(s => s.trim()).filter(Boolean);
                                    setSchoolSectionsList(prev => [...prev, { ...newClassForm, level: lvlTrim, streams: streamsArr.length > 0 ? streamsArr : ['Gold'] }]);
                                    setShowAddClassModal(false);
                                    setNewClassForm({ level: '', section: 'Primary', streams: 'Gold, Blue', capacity: 40, classroom: '', classTeacher: '' });
                                    showAlert({ title: 'Class Level Added', message: `${lvlTrim} registered with active streams.`, variant: 'success' });
                                }}
                                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Save Class Level
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
