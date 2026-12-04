import React, { useState } from 'react';
import { GraduationCap, CheckCircle, Save, BookOpen, Calendar, Edit, Award, Shield, Plus, Clock, Send, CheckCircle2, FileText } from 'lucide-react';
import { Student, AssessmentRecord, User } from '../../types';
import { useModal } from '../../context/ModalContext';

interface TeacherProps {
    students: Student[];
    assessments: AssessmentRecord[];
    onSaveAssessmentScore: (score: AssessmentRecord) => void;
    currentUser?: User;
}

export const TeacherPortalModule: React.FC<TeacherProps> = ({
    students,
    assessments,
    onSaveAssessmentScore,
    currentUser,
}) => {
    const { showAlert } = useModal();

    const isTeacher = currentUser?.role === 'TEACHER' || currentUser?.role === 'CLASS_TEACHER' || currentUser?.role === 'SUBJECT_TEACHER';
    const assignedClasses = (currentUser?.classesAssigned && currentUser.classesAssigned.length > 0)
        ? currentUser.classesAssigned
        : ['JHS 1 Gold', 'JHS 2 Blue'];
    const assignedSubjects = (currentUser?.subjectsAssigned && currentUser.subjectsAssigned.length > 0)
        ? currentUser.subjectsAssigned
        : ['Core Mathematics', 'ICT & Coding'];

    const [selectedClass, setSelectedClass] = useState(assignedClasses[0] || 'JHS 1 Gold');
    const [selectedSubject, setSelectedSubject] = useState(assignedSubjects[0] || 'Core Mathematics');
    const [activeTab, setActiveTab] = useState<'attendance' | 'marksheet' | 'leave'>('marksheet');
    const [attendanceState, setAttendanceState] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE'>>({
        'std-1001': 'PRESENT',
        'std-1003': 'PRESENT',
    });

    // Staff Self-Service Leave State
    const [myLeaveRequests, setMyLeaveRequests] = useState([
        {
            id: 'lve-101',
            leaveType: 'Annual Leave',
            startDate: '2026-10-05',
            endDate: '2026-10-12',
            totalDays: 6,
            reason: 'Attending WAEC Ghana Curriculum Workshop & Seminar',
            reliefStaff: 'Mr. Emmanuel Mensah',
            status: 'APPROVED',
            approvedBy: 'Headteacher / HR Office',
        },
        {
            id: 'lve-102',
            leaveType: 'Sick Leave',
            startDate: '2026-07-14',
            endDate: '2026-07-15',
            totalDays: 2,
            reason: 'Medical Consultation at Ridge Hospital Accra',
            reliefStaff: 'Mrs. Grace Kamau',
            status: 'APPROVED',
            approvedBy: 'HR Office',
        }
    ]);
    const [showLeaveForm, setShowLeaveForm] = useState(false);
    const [leaveType, setLeaveType] = useState('Annual Leave');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [reliefStaff, setReliefStaff] = useState('');

    const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
    const [scoreForm, setScoreForm] = useState<Partial<AssessmentRecord>>({});

    const classStudents = students.filter((s) =>
        s.classStream === selectedClass ||
        s.level === selectedClass ||
        selectedClass.includes(s.level) ||
        s.classStream?.includes(selectedClass)
    );

    const handleSaveScore = (studentId: string, studentName: string) => {
        const cw = Number(scoreForm.classWorkScore) || 9;
        const hw = Number(scoreForm.homeworkScore) || 10;
        const prj = Number(scoreForm.projectScore) || 9;
        const mid = Number(scoreForm.midTermScore) || 9;
        const ex = Number(scoreForm.examScore) || 54;
        const total = cw + hw + prj + mid + ex;

        let grade = 'F';
        if (total >= 90) grade = 'A+';
        else if (total >= 80) grade = 'A';
        else if (total >= 70) grade = 'B+';
        else if (total >= 60) grade = 'B';
        else if (total >= 50) grade = 'C';

        const record: AssessmentRecord = {
            id: `ass-${studentId}-${selectedSubject}`,
            studentId,
            studentName,
            subject: selectedSubject,
            term: 'Term 3',
            academicYear: '2025/2026',
            classWorkScore: cw,
            homeworkScore: hw,
            projectScore: prj,
            midTermScore: mid,
            examScore: ex,
            totalScore: total,
            grade,
            remarks: scoreForm.remarks || 'Good academic performance.',
        };

        onSaveAssessmentScore(record);
        setEditingScoreId(null);
        showAlert({
            title: 'Scores Saved',
            message: `Scores saved for ${studentName} in ${selectedSubject}! Calculated Grade: ${grade} (${total}/100)`,
            variant: 'success'
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300 font-sans">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="font-serif text-2xl font-black text-slate-900 flex items-center gap-2">
                        <GraduationCap className="w-6 h-6 text-emerald-700" />
                        Teacher Marksheet Workspace & Attendance Register
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        Continuous Assessment (CA) score entry, automated grade boundary calculation, and daily attendance roll call
                    </p>
                </div>

                {/* Class & Subject Selector */}
                <div className="flex items-center gap-2 text-xs font-bold">
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="p-2 bg-[#064e3b] text-white border border-emerald-700 rounded-xl"
                    >
                        {assignedClasses.map((ac: string) => (
                            <option key={ac} value={ac}>{ac}</option>
                        ))}
                    </select>

                    <select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        className="p-2 bg-emerald-800 text-amber-400 border border-emerald-700 rounded-xl"
                    >
                        {assignedSubjects.map((asub: string) => (
                            <option key={asub} value={asub}>{asub}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                    { id: 'marksheet', label: 'Continuous Assessment (CA)', icon: BookOpen, desc: 'Score Entry & Grading' },
                    { id: 'attendance', label: 'Daily Roll Call', icon: CheckCircle, desc: 'Class Attendance Register' },
                    { id: 'leave', label: 'Leave Applications', icon: Clock, desc: 'Absence & Leave Requests' },
                ].map((item) => {
                    const isActive = activeTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-emerald-900 to-slate-900 border-emerald-500 shadow-md text-white ring-2 ring-emerald-500/20'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-5 h-5" />
                                </div>
                            </div>
                            <h3 className={`font-bold text-xs ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h3>
                            <p className={`text-[10px] mt-0.5 ${isActive ? 'text-emerald-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* Marksheet View */}
            {activeTab === 'marksheet' && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden space-y-4 p-4">
                    <div className="flex justify-between items-center px-2">
                        <span className="text-xs font-bold text-slate-600">
                            CA Assessment Weights: Classwork (10%) + Homework (10%) + Project (10%) + Midterm (10%) + End-Term Exam (60%) = 100%
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Roll No</th>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3 text-center">Classwork (10)</th>
                                    <th className="p-3 text-center">Homework (10)</th>
                                    <th className="p-3 text-center">Project (10)</th>
                                    <th className="p-3 text-center">Mid-Term (10)</th>
                                    <th className="p-3 text-center">Exam (60)</th>
                                    <th className="p-3 text-center">Total (100)</th>
                                    <th className="p-3 text-center">Grade</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {classStudents.map((st) => {
                                    const existingScore = assessments.find((a) => a.studentId === st.id && a.subject === selectedSubject);
                                    const isEditing = editingScoreId === st.id;

                                    return (
                                        <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="p-3 font-mono font-bold text-emerald-900">{st.admissionNo}</td>
                                            <td className="p-3 font-bold text-slate-800">{st.fullName}</td>

                                            <td className="p-3 text-center">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        defaultValue={existingScore?.classWorkScore || 9}
                                                        onChange={(e) => setScoreForm({ ...scoreForm, classWorkScore: Number(e.target.value) })}
                                                        className="w-12 p-1 text-center bg-slate-50 border rounded font-bold"
                                                    />
                                                ) : (
                                                    existingScore?.classWorkScore || 9
                                                )}
                                            </td>

                                            <td className="p-3 text-center">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        defaultValue={existingScore?.homeworkScore || 10}
                                                        onChange={(e) => setScoreForm({ ...scoreForm, homeworkScore: Number(e.target.value) })}
                                                        className="w-12 p-1 text-center bg-slate-50 border rounded font-bold"
                                                    />
                                                ) : (
                                                    existingScore?.homeworkScore || 10
                                                )}
                                            </td>

                                            <td className="p-3 text-center">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        defaultValue={existingScore?.projectScore || 9}
                                                        onChange={(e) => setScoreForm({ ...scoreForm, projectScore: Number(e.target.value) })}
                                                        className="w-12 p-1 text-center bg-slate-50 border rounded font-bold"
                                                    />
                                                ) : (
                                                    existingScore?.projectScore || 9
                                                )}
                                            </td>

                                            <td className="p-3 text-center">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        max={10}
                                                        defaultValue={existingScore?.midTermScore || 9}
                                                        onChange={(e) => setScoreForm({ ...scoreForm, midTermScore: Number(e.target.value) })}
                                                        className="w-12 p-1 text-center bg-slate-50 border rounded font-bold"
                                                    />
                                                ) : (
                                                    existingScore?.midTermScore || 9
                                                )}
                                            </td>

                                            <td className="p-3 text-center font-bold font-mono">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        value={scoreForm.examScore !== undefined ? scoreForm.examScore : (existingScore?.examScore || 0)}
                                                        onChange={(e) => setScoreForm({ ...scoreForm, examScore: Number(e.target.value) })}
                                                        className="w-14 p-1 text-center bg-slate-50 border rounded font-bold"
                                                    />
                                                ) : (
                                                    existingScore ? existingScore.examScore : '-'
                                                )}
                                            </td>

                                            <td className="p-3 text-center font-bold text-slate-900 font-mono text-sm">
                                                {existingScore ? existingScore.totalScore : '-'}
                                            </td>

                                            <td className="p-3 text-center">
                                                <span className="bg-emerald-800 text-amber-400 font-extrabold text-xs px-2 py-0.5 rounded-full">
                                                    {existingScore ? existingScore.grade : 'UNGRADED'}
                                                </span>
                                            </td>

                                            <td className="p-3 text-right">
                                                {isEditing ? (
                                                    <button
                                                        onClick={() => handleSaveScore(st.id, st.fullName)}
                                                        className="px-3 py-1 bg-emerald-800 text-white rounded font-bold text-xs"
                                                    >
                                                        Save Score
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => {
                                                            setEditingScoreId(st.id);
                                                            setScoreForm(existingScore || {});
                                                        }}
                                                        className="px-2.5 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded font-bold text-xs"
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Attendance View */}
            {activeTab === 'attendance' && (
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-serif text-lg font-bold text-slate-900">Morning Roll Call Register</h3>
                        <button
                            onClick={() => showAlert({
                                title: 'Attendance Register Submitted',
                                message: `Attendance for ${selectedClass} submitted & parent SMS alerts dispatched!`,
                                variant: 'success'
                            })}
                            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs cursor-pointer shadow"
                        >
                            Submit Attendance Register
                        </button>
                    </div>

                    <div className="space-y-3 text-xs">
                        {classStudents.map((st) => (
                            <div key={st.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100">
                                <div>
                                    <strong className="block text-slate-900">{st.fullName}</strong>
                                    <span className="text-[10px] text-slate-400">{st.admissionNo}</span>
                                </div>
                                <div className="flex gap-2">
                                    {(['PRESENT', 'LATE', 'ABSENT'] as const).map((stt) => (
                                        <button
                                            key={stt}
                                            type="button"
                                            onClick={() => setAttendanceState({ ...attendanceState, [st.id]: stt })}
                                            className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${(attendanceState[st.id] || 'PRESENT') === stt
                                                ? stt === 'PRESENT'
                                                    ? 'bg-emerald-800 text-white shadow'
                                                    : stt === 'LATE'
                                                        ? 'bg-amber-400 text-slate-950 shadow'
                                                        : 'bg-rose-600 text-white shadow'
                                                : 'bg-slate-200 text-slate-600'
                                                }`}
                                        >
                                            {stt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Leave View (Staff Self-Service) */}
            {activeTab === 'leave' && (
                <div className="space-y-4">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Annual Leave Balance</span>
                            <strong className="text-xl font-black text-emerald-800">15 / 21 Days</strong>
                            <span className="text-[10px] text-slate-500 block mt-0.5">Remaining for Academic Year</span>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sick Leave Allowance</span>
                            <strong className="text-xl font-black text-sky-800">8 / 10 Days</strong>
                            <span className="text-[10px] text-slate-500 block mt-0.5">Fully Paid Medical Allowance</span>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Casual / Compassionate</span>
                            <strong className="text-xl font-black text-amber-600">5 Days</strong>
                            <span className="text-[10px] text-slate-500 block mt-0.5">Available On Request</span>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Submit Application</span>
                            <button
                                onClick={() => setShowLeaveForm(!showLeaveForm)}
                                className="w-full py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                            >
                                <Plus className="w-4 h-4 text-amber-400" />
                                {showLeaveForm ? 'Close Application Form' : 'Request Leave'}
                            </button>
                        </div>
                    </div>

                    {/* New Leave Application Form */}
                    {showLeaveForm && (
                        <div className="bg-emerald-950 text-white p-5 rounded-3xl space-y-4 shadow-xl border border-emerald-800 animate-in fade-in duration-200">
                            <div className="flex justify-between items-center border-b border-emerald-800/80 pb-3">
                                <h3 className="font-serif font-black text-lg text-amber-400 flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-emerald-400" />
                                    Staff Self-Service Leave Application Form
                                </h3>
                                <span className="text-xs text-emerald-200">Applicant: <strong>{currentUser?.fullName || 'Teaching Staff'}</strong></span>
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    if (!startDate || !endDate || !reason) {
                                        showAlert({
                                            title: 'Missing Required Fields',
                                            message: 'Please provide start date, end date, and reason for leave.',
                                            variant: 'warning',
                                        });
                                        return;
                                    }

                                    const diffMs = new Date(endDate).getTime() - new Date(startDate).getTime();
                                    const totalDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1);

                                    const newReq = {
                                        id: `lve-${Date.now().toString().slice(-4)}`,
                                        leaveType,
                                        startDate,
                                        endDate,
                                        totalDays,
                                        reason,
                                        reliefStaff: reliefStaff || 'Assigned Class Teacher',
                                        status: 'PENDING',
                                        approvedBy: 'Under HR / Headteacher Review',
                                    };

                                    setMyLeaveRequests([newReq, ...myLeaveRequests]);
                                    setShowLeaveForm(false);
                                    setStartDate('');
                                    setEndDate('');
                                    setReason('');
                                    setReliefStaff('');

                                    showAlert({
                                        title: 'Leave Application Submitted',
                                        message: `Your request for ${totalDays} day(s) of ${leaveType} has been submitted to the Headteacher and HR office for approval!`,
                                        variant: 'success',
                                    });
                                }}
                                className="space-y-4 text-xs"
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-emerald-200 font-bold mb-1">Leave Category</label>
                                        <select
                                            value={leaveType}
                                            onChange={(e) => setLeaveType(e.target.value)}
                                            className="w-full p-2.5 bg-emerald-900 border border-emerald-700 rounded-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                                        >
                                            <option value="Annual Leave">Annual Leave</option>
                                            <option value="Sick Leave">Sick Leave</option>
                                            <option value="Maternity / Paternity">Maternity / Paternity Leave</option>
                                            <option value="Study & Exam Leave">Study & Examination Leave</option>
                                            <option value="Casual / Emergency">Casual / Emergency Leave</option>
                                            <option value="Compassionate Leave">Compassionate Leave</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-emerald-200 font-bold mb-1">Start Date</label>
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full p-2.5 bg-emerald-900 border border-emerald-700 rounded-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-emerald-200 font-bold mb-1">End Date</label>
                                        <input
                                            type="date"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className="w-full p-2.5 bg-emerald-900 border border-emerald-700 rounded-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-emerald-200 font-bold mb-1">Detailed Reason for Absence</label>
                                        <input
                                            type="text"
                                            placeholder="Explain reason for leave request..."
                                            value={reason}
                                            onChange={(e) => setReason(e.target.value)}
                                            className="w-full p-2.5 bg-emerald-900 border border-emerald-700 rounded-xl text-white placeholder-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-emerald-200 font-bold mb-1">Relief Teacher / Covering Staff</label>
                                        <input
                                            type="text"
                                            placeholder="Nominated covering staff member..."
                                            value={reliefStaff}
                                            onChange={(e) => setReliefStaff(e.target.value)}
                                            className="w-full p-2.5 bg-emerald-900 border border-emerald-700 rounded-xl text-white placeholder-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowLeaveForm(false)}
                                        className="px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-emerald-200 rounded-xl font-bold"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl font-extrabold shadow flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <Send className="w-4 h-4" /> Submit Leave Application
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* My Submitted Leave History Table */}
                    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                        <h3 className="font-serif font-black text-base text-slate-900 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-emerald-800" />
                            My Leave Application History & Status
                        </h3>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-sans">
                                <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
                                    <tr>
                                        <th className="p-3">Reference No</th>
                                        <th className="p-3">Leave Type</th>
                                        <th className="p-3">Duration</th>
                                        <th className="p-3 text-center">Days</th>
                                        <th className="p-3">Reason</th>
                                        <th className="p-3">Relief Staff</th>
                                        <th className="p-3 text-center">Approval Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {myLeaveRequests.map((lve) => (
                                        <tr key={lve.id} className="hover:bg-slate-50">
                                            <td className="p-3 font-mono font-bold text-emerald-900">{lve.id}</td>
                                            <td className="p-3 font-bold text-slate-900">{lve.leaveType}</td>
                                            <td className="p-3 text-slate-600 font-mono">{lve.startDate} &rarr; {lve.endDate}</td>
                                            <td className="p-3 text-center font-bold text-slate-900">{lve.totalDays}</td>
                                            <td className="p-3 text-slate-600 max-w-[220px] truncate">{lve.reason}</td>
                                            <td className="p-3 text-slate-500">{lve.reliefStaff}</td>
                                            <td className="p-3 text-center">
                                                <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${lve.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                                                    lve.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                                                        'bg-amber-100 text-amber-800'
                                                    }`}>
                                                    {lve.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
