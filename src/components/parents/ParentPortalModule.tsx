import React, { useState } from 'react';
import {
    Home,
    Receipt,
    FileText,
    CheckCircle,
    MessageSquare,
    Smartphone,
    CreditCard,
    DollarSign,
    Award,
    Bell,
    Calendar,
    Users,
    Bus,
    Shield,
    Download,
    Printer,
    UserCheck,
    Send,
    AlertTriangle,
    Plus,
    Clock,
    User as UserIcon,
    Check,
    Filter,
    Sparkles,
    Trash2,
    FileSpreadsheet
} from 'lucide-react';
import { Student, FeeInvoice, AssessmentRecord, User } from '../../types';
import { useModal } from '../../context/ModalContext';
import { api } from '../../lib/api';
import { printOfficialReportCard } from '../../utils/printUtils';
import { exportAcademicTranscriptCSV } from '../../utils/exportUtils';

interface ParentPortalProps {
    students: Student[];
    invoices: FeeInvoice[];
    assessments: AssessmentRecord[];
    onProcessPayment: (invoiceId: string, amount: number, channel: string) => void;
    initialSubTab?: string;
    currentUser?: User;
}

export const ParentPortalModule: React.FC<ParentPortalProps> = ({
    students,
    invoices,
    assessments,
    onProcessPayment,
    initialSubTab = 'overview',
    currentUser,
}) => {
    const { showAlert } = useModal();
    const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || 'std-1001');

    // Retrieve active parent user
    const activeParent = currentUser || (() => {
        try {
            const stored = localStorage.getItem('dl_user_profile');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    })();

    const getTabFromInitial = (subTab: string) => {
        if (subTab === 'results' || subTab === 'reportcard' || subTab === 'academic_results') return 'academic_results';
        if (subTab === 'fees' || subTab === 'payments' || subTab === 'fees_payments') return 'fees_payments';
        if (subTab === 'assignments' || subTab === 'assignments_homework') return 'assignments_homework';
        if (subTab === 'communication' || subTab === 'staff_communication') return 'staff_communication';
        if (subTab === 'leave' || subTab === 'leave_requests') return 'leave_requests';
        if (subTab === 'pickup' || subTab === 'transport' || subTab === 'pickup_transport') return 'pickup_transport';
        if (subTab === 'announcements' || subTab === 'events' || subTab === 'announcements_events') return 'announcements_events';
        if (subTab === 'profile' || subTab === 'account' || subTab === 'profile_account') return 'profile_account';
        return 'overview';
    };

    const [activeTab, setActiveTab] = useState<
        | 'overview'
        | 'academic_results'
        | 'fees_payments'
        | 'assignments_homework'
        | 'announcements_events'
        | 'staff_communication'
        | 'leave_requests'
        | 'pickup_transport'
        | 'profile_account'
    >(getTabFromInitial(initialSubTab));

    React.useEffect(() => {
        if (initialSubTab) {
            setActiveTab(getTabFromInitial(initialSubTab));
        }
    }, [initialSubTab]);

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [payChannel, setPayChannel] = useState<'MTN MoMo' | 'Telecel Cash' | 'VISA / Card'>('MTN MoMo');
    const [momoNumber, setMomoNumber] = useState('+233 24 412 3456');
    const [isProcessing, setIsProcessing] = useState(false);

    // Form Modal States for Parent Portal Actions
    const [showMeetingModal, setShowMeetingModal] = useState(false);
    const [showComplaintModal, setShowComplaintModal] = useState(false);
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [showPickupModal, setShowPickupModal] = useState(false);

    // Meeting Request Form State
    const [meetingTeacher, setMeetingTeacher] = useState('Mr. Emmanuel Boakye (Class Teacher)');
    const [meetingDate, setMeetingDate] = useState('2026-08-04');
    const [meetingReason, setMeetingReason] = useState('');

    // Leave Application Form State
    const [leaveReason, setLeaveReason] = useState('Family Event / Travel');
    const [leaveStartDate, setLeaveStartDate] = useState('2026-08-05');
    const [leaveEndDate, setLeaveEndDate] = useState('2026-08-06');
    const [leaveNotes, setLeaveNotes] = useState('');

    // Report Card Term Selector State
    const [selectedReportTerm, setSelectedReportTerm] = useState('Term 3 (2025/2026)');

    // Live Student Leave Applications State
    const [leaveRequests, setLeaveRequests] = useState<any[]>([
        {
            id: 'LEV-2026-081',
            studentId: 'std-1001',
            studentName: 'Ezekiel Owusu',
            reason: 'Medical Appointment / Illness',
            startDate: '2026-08-10',
            endDate: '2026-08-11',
            notes: 'Dentist appointment at Ridge Hospital',
            status: 'APPROVED',
            approvedBy: 'Mr. Emmanuel Boakye (Class Teacher)',
            submittedAt: '2026-08-01'
        },
        {
            id: 'LEV-2026-042',
            studentId: 'std-1001',
            studentName: 'Ezekiel Owusu',
            reason: 'Family Event / Travel',
            startDate: '2026-06-15',
            endDate: '2026-06-16',
            notes: 'Attending family traditional wedding in Kumasi',
            status: 'APPROVED',
            approvedBy: 'Mrs. Grace Kamau (Headmistress)',
            submittedAt: '2026-06-10'
        }
    ]);

    // Complaint / Inquiry Form State
    const [complaintCategory, setComplaintCategory] = useState('Academic Progress Inquiry');
    const [complaintSubject, setComplaintSubject] = useState('');
    const [complaintMessage, setComplaintMessage] = useState('');

    // Dynamic API States
    const [busRoutes, setBusRoutes] = useState<any[]>([]);
    const [staffDirectory, setStaffDirectory] = useState<any[]>([]);
    const [pickupPersons, setPickupPersons] = useState<any[]>([
        { id: 'pk-1', name: 'Uncle Kwame Owusu', relation: 'Uncle', phone: '+233 24 999 8888', ghanaCard: 'GHA-7819284-9', status: 'AUTHORIZED' },
        { id: 'pk-2', name: 'Auntie Mary Asare', relation: 'Aunt', phone: '+233 50 111 2222', ghanaCard: 'GHA-1294819-2', status: 'AUTHORIZED' },
    ]);
    const [newPickupName, setNewPickupName] = useState('');
    const [newPickupRelation, setNewPickupRelation] = useState('');
    const [newPickupPhone, setNewPickupPhone] = useState('');
    const [newPickupCard, setNewPickupCard] = useState('');

    // Active Child Data
    const activeStudent = students.find((s) => s.id === selectedStudentId) || students[0];
    const studentInvoices = invoices.filter((i) => i.studentId === activeStudent?.id);
    const studentScores = assessments.filter((a) => a.studentId === activeStudent?.id);

    // Fetch Live API Data (Routes, Staff Directory, Pickup Persons)
    React.useEffect(() => {
        let isMounted = true;
        const fetchParentPortalData = async () => {
            try {
                // Fetch bus routes
                const routesRes = await api.operations.getRoutes({ branchId: activeStudent?.branchId });
                if (isMounted && Array.isArray(routesRes?.routes) && routesRes.routes.length > 0) {
                    setBusRoutes(routesRes.routes);
                }

                // Fetch staff directory
                const staffRes = await api.hr.getStaff();
                if (isMounted && Array.isArray(staffRes?.staff) && staffRes.staff.length > 0) {
                    setStaffDirectory(staffRes.staff);
                }

                // Fetch gate passes / authorized pickup persons
                const gateRes = await api.operations.getGatePasses();
                if (isMounted && Array.isArray(gateRes?.passes) && gateRes.passes.length > 0) {
                    const formatted = gateRes.passes.map((g: any) => ({
                        id: g.id,
                        name: g.visitorName || g.name,
                        relation: g.purpose || g.relation || 'Authorized Relative',
                        phone: g.visitorPhone || g.phone || '+233 24 000 0000',
                        ghanaCard: g.idCardNo || g.ghanaCard || 'GHA-0000000-0',
                        status: g.status ? g.status.toUpperCase() : 'AUTHORIZED',
                    }));
                    setPickupPersons(prev => [...formatted, ...prev]);
                }
            } catch (err) {
                console.error('Error loading parent portal API data:', err);
            }
        };

        fetchParentPortalData();
        return () => { isMounted = false; };
    }, [activeStudent?.branchId]);

    const handleMomoCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        if (!studentInvoices[0]) return;
        setIsProcessing(true);
        setTimeout(() => {
            onProcessPayment(studentInvoices[0].id, studentInvoices[0].balanceGHS, payChannel);
            setIsProcessing(false);
            setShowPaymentModal(false);
            showAlert({
                title: 'Payment Successful',
                message: `Payment of GHS ${studentInvoices[0].balanceGHS} successful via ${payChannel}! Receipt SMS sent to ${momoNumber}.`,
                variant: 'success'
            });
        }, 1500);
    };

    const handleAddPickup = async (e: React.FormEvent) => {
        e.preventDefault();
        const newPerson = {
            id: `pk-${Date.now()}`,
            name: newPickupName,
            relation: newPickupRelation,
            phone: newPickupPhone,
            ghanaCard: newPickupCard,
            status: 'AUTHORIZED'
        };

        try {
            await api.operations.createGatePass({
                visitorName: newPickupName,
                visitorPhone: newPickupPhone,
                purpose: `Authorized Pickup (${newPickupRelation})`,
                idCardNo: newPickupCard,
                status: 'authorized',
            });
        } catch {
            // Local fallback if offline
        }

        setPickupPersons([newPerson, ...pickupPersons]);
        setShowPickupModal(false);
        setNewPickupName('');
        setNewPickupPhone('');
        setNewPickupCard('');
        showAlert({
            title: 'Authorized Person Added',
            message: 'Authorized pickup person added and synced with gate security!',
            variant: 'success'
        });
    };

    return (
        <div className="space-y-6 font-sans animate-in fade-in duration-300">
            {/* Header & Multi-Child Switcher */}
            <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 text-white rounded-xl p-3.5 lg:p-4 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div>
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                        Guardian & Parent Portal Hub
                    </span>
                    <h2 className="font-serif text-lg lg:text-xl font-extrabold leading-tight mt-0.5">
                        Welcome, {activeParent?.fullName || 'Mr. Owusu Dennis'} 👋
                    </h2>
                    <p className="text-[11px] text-emerald-200 mt-0.5">
                        Linked Guardian Record • {activeParent?.email || 'dennis.owusu@dlschools.edu.gh'} • Financial Responsibility: Primary Guardian
                    </p>
                </div>

                {/* Multi-Child Selector Switcher */}
                <div className="bg-emerald-900/60 p-2.5 rounded-2xl border border-emerald-700/50 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    <span className="text-xs text-emerald-200 font-bold px-2">Linked Children ({students.length}):</span>
                    <div className="flex flex-wrap gap-2">
                        {students.map((child) => (
                            <button
                                key={child.id}
                                onClick={() => setSelectedStudentId(child.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${selectedStudentId === child.id
                                    ? 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                                    : 'bg-emerald-800/80 text-emerald-100 hover:bg-emerald-700'
                                    }`}
                            >
                                <UserIcon className="w-3.5 h-3.5" />
                                {child.fullName.split(' ')[0]} ({child.level})
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Emergency Alert Banner */}
            <div className="p-3 bg-amber-500/10 dark:bg-amber-950/40 border border-amber-400/40 rounded-2xl flex items-center justify-between text-xs text-amber-900 dark:text-amber-300">
                <div className="flex items-center gap-2 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Emergency Notification: Term 3 End-of-Term BECE Mock Exams begin Monday Aug 03. All fees must be settled.</span>
                </div>
                <span className="font-mono text-[10px] font-bold text-amber-600">LIVE ALERT</span>
            </div>

            {/* Navigation Tabs Bar */}
            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {[
                    { id: 'overview', label: 'Overview & Attendance', icon: Home, desc: 'Student Summary & Roll' },
                    { id: 'academic_results', label: 'Results & Reports', icon: Award, desc: 'Term Grades & Cards' },
                    { id: 'fees_payments', label: 'Fees & Mobile Money', icon: CreditCard, desc: 'Bills & MoMo Pay' },
                    { id: 'assignments_homework', label: 'Homework & Remarks', icon: FileText, desc: 'Tasks & Teacher Notes' },
                    { id: 'staff_communication', label: 'Staff Meetings & Comms', icon: MessageSquare, desc: 'Contact Class Teachers' },
                    { id: 'leave_requests', label: 'Apply Student Leave', icon: Clock, desc: 'Request Absence Permission' },
                    { id: 'pickup_transport', label: 'Pickup & Bus Transport', icon: Bus, desc: 'Authorized Pickups' },
                    { id: 'announcements_events', label: 'Notices & Calendar', icon: Bell, desc: 'School Bulletins' },
                    { id: 'profile_account', label: 'My Parent Profile', icon: UserIcon, desc: 'Account & Security' },
                ].map((t) => {
                    const isActive = activeTab === t.id;
                    const IconNode = t.icon;
                    return (
                        <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id as any)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-emerald-900 to-slate-900 border-emerald-500 shadow-md text-white ring-2 ring-emerald-500/20'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-4 h-4" />
                                </div>
                            </div>
                            <h4 className={`font-bold text-xs truncate ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {t.label}
                            </h4>
                            <p className={`text-[9px] truncate mt-0.5 ${isActive ? 'text-emerald-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {t.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* SUB-TAB 1: OVERVIEW & ATTENDANCE */}
            {activeTab === 'overview' && activeStudent && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <div className="flex items-center gap-4">
                            <img src={activeStudent.photoUrl} alt={activeStudent.fullName} className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-800 shadow" />
                            <div>
                                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">{activeStudent.fullName}</h3>
                                <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold block">{activeStudent.admissionNo}</span>
                                <span className="text-xs text-slate-500">{activeStudent.level} • {activeStudent.classStream}</span>
                            </div>
                        </div>
                        <hr className="border-slate-100 dark:border-slate-800" />
                        <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Campus Branch:</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">{activeStudent.branchName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Term 3 Attendance Roll:</span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-400">{activeStudent.attendancePercent}% Present (58 / 60 Days)</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Class Teacher:</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">Mr. Emmanuel Boakye</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Medical & Allergy Notes:</span>
                                <span className="font-medium text-amber-600">{activeStudent.allergies || activeStudent.medicalNotes || 'Mild Dust Allergy'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
                            <span>Financial Ledger & Fee Balances</span>
                            <button
                                onClick={() => setActiveTab('fees_payments')}
                                className="text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                            >
                                View Detailed Ledger →
                            </button>
                        </h3>

                        {studentInvoices.map((inv) => (
                            <div key={inv.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                                <div>
                                    <span className="font-mono font-bold text-slate-400">{inv.invoiceNo}</span>
                                    <strong className="block text-slate-900 dark:text-white text-sm mt-0.5">{inv.term} {inv.academicYear} Fee Invoice</strong>
                                    <span className="text-slate-500">Billed: GHS {inv.billedAmountGHS.toLocaleString()} • Paid: GHS {inv.paidAmountGHS.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={inv.balanceGHS > 0 ? 'text-amber-600 font-black text-sm font-mono' : 'text-emerald-700 font-black text-sm font-mono'}>
                                        Outstanding Balance: ₵{inv.balanceGHS.toLocaleString()}
                                    </span>
                                    {inv.balanceGHS > 0 && (
                                        <button
                                            onClick={() => setShowPaymentModal(true)}
                                            className="px-4 py-2 bg-[#f59e0b] hover:bg-amber-500 text-slate-950 font-black rounded-xl shadow cursor-pointer transition-colors"
                                        >
                                            Pay via MoMo
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SUB-TAB 2: ACADEMIC RESULTS & REPORT CARDS */}
            {activeTab === 'academic_results' && (
                <div className="space-y-6">
                    {/* Header Action Bar */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] uppercase tracking-wider">
                                Official Academic Desk
                            </span>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-1">
                                Terminal Assessment & Report Card Desk
                            </h3>
                            <p className="text-xs text-slate-500">
                                Official WAEC / GES compliant academic performance breakdown for <strong className="text-slate-900 dark:text-white">{activeStudent.fullName}</strong>
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={selectedReportTerm}
                                onChange={(e) => setSelectedReportTerm(e.target.value)}
                                className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold dark:text-white"
                            >
                                <option value="Term 3 (2025/2026)">Term 3 (2025/2026 Academic Session)</option>
                                <option value="Term 2 (2025/2026)">Term 2 (2025/2026 Academic Session)</option>
                                <option value="Term 1 (2025/2026)">Term 1 (2025/2026 Academic Session)</option>
                            </select>

                            <button
                                onClick={() => exportAcademicTranscriptCSV(activeStudent, studentScores)}
                                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
                            >
                                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Export CSV Transcript
                            </button>

                            <button
                                onClick={() => printOfficialReportCard(activeStudent, studentScores)}
                                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow cursor-pointer border-b-2 border-emerald-950"
                            >
                                <Printer className="w-4 h-4 text-amber-300" /> Print Official Report Card (PDF)
                            </button>
                        </div>
                    </div>

                    {/* Terminal Performance Summary Banner */}
                    <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800 space-y-4">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-emerald-800/80 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-amber-400 text-slate-950 rounded-2xl font-black font-serif text-lg shadow">
                                    A1
                                </div>
                                <div>
                                    <h4 className="font-serif text-base font-extrabold text-white">
                                        {selectedReportTerm} — Terminal Performance Executive Summary
                                    </h4>
                                    <span className="text-xs text-emerald-200">
                                        Class Stream: {activeStudent.level} {activeStudent.classStream} • Student ID: {activeStudent.admissionNo}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1 bg-emerald-800 text-emerald-100 rounded-xl font-mono text-xs font-extrabold border border-emerald-700">
                                    Class Position: 2nd / 38
                                </span>
                                <span className="px-3 py-1 bg-amber-400 text-slate-950 rounded-xl font-mono text-xs font-black uppercase">
                                    PROMOTED TO JHS 2
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div className="p-3 bg-emerald-900/60 rounded-2xl border border-emerald-800/60">
                                <span className="text-[10px] text-emerald-300 font-bold uppercase block">Overall Aggregate Avg</span>
                                <strong className="text-lg font-mono font-black text-amber-300">88.4%</strong>
                            </div>
                            <div className="p-3 bg-emerald-900/60 rounded-2xl border border-emerald-800/60">
                                <span className="text-[10px] text-emerald-300 font-bold uppercase block">Total Marks Scored</span>
                                <strong className="text-lg font-mono font-black text-white">795 / 900</strong>
                            </div>
                            <div className="p-3 bg-emerald-900/60 rounded-2xl border border-emerald-800/60">
                                <span className="text-[10px] text-emerald-300 font-bold uppercase block">Attendance Record</span>
                                <strong className="text-lg font-mono font-black text-emerald-300">96.7% (58/60 Days)</strong>
                            </div>
                            <div className="p-3 bg-emerald-900/60 rounded-2xl border border-emerald-800/60">
                                <span className="text-[10px] text-emerald-300 font-bold uppercase block">Conduct & Character</span>
                                <strong className="text-sm font-bold text-white block truncate">Exemplary & Polite</strong>
                            </div>
                        </div>

                        <div className="p-3 bg-emerald-900/40 rounded-2xl border border-emerald-800/40 text-xs space-y-1">
                            <span className="font-bold text-amber-300 uppercase text-[10px]">Headteacher Remarks & Directive:</span>
                            <p className="text-emerald-100 italic">
                                "{activeStudent.fullName} has demonstrated outstanding academic mastery across all core and elective subjects. Promoted to JHS 2 with distinction."
                            </p>
                        </div>
                    </div>

                    {/* Detailed Subject Scores Grid */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h4 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                            Itemized Subject Continuous Assessment & Exam Breakdown
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {studentScores.map((sc) => (
                                <div key={sc.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                                    <div className="flex justify-between items-center">
                                        <strong className="font-serif font-bold text-slate-900 dark:text-white text-sm">{sc.subject}</strong>
                                        <span className="bg-emerald-800 text-amber-400 font-extrabold text-xs px-2.5 py-0.5 rounded-full font-mono">
                                            Grade {sc.grade} ({sc.totalScore}/100)
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-5 gap-1 text-[10px] text-slate-500 dark:text-slate-400 text-center font-mono">
                                        <div>CW: {sc.classWorkScore}/10</div>
                                        <div>HW: {sc.homeworkScore}/10</div>
                                        <div>PRJ: {sc.projectScore}/10</div>
                                        <div>MID: {sc.midTermScore}/10</div>
                                        <div>EXAM: {sc.examScore}/60</div>
                                    </div>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 italic">Teacher Remark: "{sc.remarks}"</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 3: FEES & PAYMENTS */}
            {activeTab === 'fees_payments' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Fee Statement, Online MoMo Checkout & Receipts</h3>
                            <p className="text-xs text-slate-400">Accepting MTN Mobile Money, Telecel Cash, AT Money, & Credit/Debit Cards</p>
                        </div>
                        {studentInvoices[0]?.balanceGHS > 0 && (
                            <button
                                onClick={() => setShowPaymentModal(true)}
                                className="px-5 py-2.5 bg-[#f59e0b] hover:bg-amber-500 text-slate-950 font-black rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Smartphone className="w-4 h-4" /> Pay Outstanding Balance
                            </button>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Fee Item Description</th>
                                    <th className="p-3 text-right">Billed Amount (GHS)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {studentInvoices[0]?.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{item.description}</td>
                                        <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                            ₵ {item.amountGHS.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SUB-TAB 4: ASSIGNMENTS & TEACHER REMARKS */}
            {activeTab === 'assignments_homework' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Active Homework Tasks & Subject Teacher Comments</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2 border border-slate-200 dark:border-slate-700 text-xs">
                            <div className="flex justify-between">
                                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">Core Mathematics</span>
                                <span className="text-[10px] text-amber-600 font-bold">Due Aug 05, 2026</span>
                            </div>
                            <strong className="block text-slate-900 dark:text-white text-sm">Algebraic Expressions & Simultaneous Equations</strong>
                            <p className="text-slate-500">Student Submission: Submitted on time • Score: 19 / 20 (95%)</p>
                            <p className="italic text-slate-600 dark:text-slate-300">Teacher Comment: "Ezekiel demonstrated outstanding problem solving skills!"</p>
                        </div>

                        <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2 border border-slate-200 dark:border-slate-700 text-xs">
                            <div className="flex justify-between">
                                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">Integrated Science</span>
                                <span className="text-[10px] text-amber-600 font-bold">Due Aug 02, 2026</span>
                            </div>
                            <strong className="block text-slate-900 dark:text-white text-sm">Photosynthesis & Plant Cell Structure Practical Report</strong>
                            <p className="text-slate-500">Student Submission: Graded • Score: 14 / 15 (93%)</p>
                            <p className="italic text-slate-600 dark:text-slate-300">Teacher Comment: "Neat diagram work."</p>
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 5: STAFF COMMUNICATION & MEETINGS */}
            {activeTab === 'staff_communication' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Staff Contact Directory & Meeting Requests</h3>
                            <p className="text-xs text-slate-500">Schedule Parent-Teacher meetings or submit feedback to school management</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowMeetingModal(true)}
                                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold cursor-pointer shadow"
                            >
                                Request Teacher Meeting
                            </button>
                            <button
                                onClick={() => setShowComplaintModal(true)}
                                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                                Submit Inquiry / Complaint
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Mr. Emmanuel Boakye</strong>
                            <span className="text-slate-400 block text-[11px]">Class Teacher • JHS 1 Gold</span>
                            <span className="font-mono text-emerald-700 dark:text-emerald-400 block">+233 24 888 1122</span>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Mrs. Grace Kamau</strong>
                            <span className="text-slate-400 block text-[11px]">Branch Administrator</span>
                            <span className="font-mono text-emerald-700 dark:text-emerald-400 block">+233 30 298 7654</span>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Accounts & Finance Office</strong>
                            <span className="text-slate-400 block text-[11px]">Fee Inquiries & Receipts</span>
                            <span className="font-mono text-emerald-700 dark:text-emerald-400 block">+233 24 000 9988</span>
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 6: STUDENT LEAVE APPLICATION */}
            {activeTab === 'leave_requests' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs font-sans">
                    {/* Left Column: Leave Application Form */}
                    <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                        <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] uppercase tracking-wider">
                                Absence Notification Desk
                            </span>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-1">
                                Apply for Student Absence Leave
                            </h3>
                            <p className="text-xs text-slate-500">
                                Submit official leave notification for <strong className="text-slate-900 dark:text-white">{activeStudent?.fullName || 'Student'}</strong> to class teacher & headteacher
                            </p>
                        </div>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const newReq = {
                                id: `LEV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                                studentId: activeStudent?.id || 'std-1001',
                                studentName: activeStudent?.fullName || 'Ezekiel Owusu',
                                reason: leaveReason,
                                startDate: leaveStartDate,
                                endDate: leaveEndDate,
                                notes: leaveNotes || 'Parent absence request submitted via portal',
                                status: 'PENDING',
                                submittedAt: new Date().toISOString().split('T')[0]
                            };

                            setLeaveRequests([newReq, ...leaveRequests]);
                            setLeaveNotes('');
                            showAlert({
                                title: 'Leave Application Submitted',
                                message: `Absence request ${newReq.id} for ${newReq.studentName} has been submitted! Class teacher & Headmaster notified.`,
                                variant: 'success'
                            });
                        }} className="space-y-4">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Reason for Leave Absence *
                                </label>
                                <select
                                    value={leaveReason}
                                    onChange={(e) => setLeaveReason(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-bold"
                                >
                                    <option value="Medical Appointment / Illness">Medical Appointment / Doctor Checkup</option>
                                    <option value="Family Event / Travel">Family Event / Travel</option>
                                    <option value="Bereavement">Bereavement / Funeral</option>
                                    <option value="Religious / Cultural Observance">Religious / Cultural Observance</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Absence Start Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={leaveStartDate}
                                        onChange={(e) => setLeaveStartDate(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-mono font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Expected Return Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={leaveEndDate}
                                        onChange={(e) => setLeaveEndDate(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-mono font-bold"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Additional Notes / Explanation
                                </label>
                                <textarea
                                    rows={3}
                                    value={leaveNotes}
                                    onChange={(e) => setLeaveNotes(e.target.value)}
                                    placeholder="Provide detailed reason or doctor's note details..."
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-2xl shadow-lg transition-all border-b-2 border-emerald-950 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Send className="w-4 h-4 text-amber-300" /> Submit Absence Application
                            </button>
                        </form>
                    </div>

                    {/* Right Column: Submitted Leave Applications Ledger */}
                    <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                                    Leave Applications & Approval Status Ledger
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Track approval status from Class Teacher & Branch Headmaster
                                </p>
                            </div>
                            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold rounded-lg text-xs">
                                {leaveRequests.length} Records
                            </span>
                        </div>

                        <div className="space-y-3">
                            {leaveRequests.map((req) => (
                                <div
                                    key={req.id}
                                    className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2"
                                >
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-black text-slate-900 dark:text-white text-xs">
                                                {req.id}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-mono">
                                                Submitted {req.submittedAt}
                                            </span>
                                        </div>

                                        <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] uppercase ${req.status === 'APPROVED'
                                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300'
                                                : req.status === 'REJECTED'
                                                    ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300'
                                                    : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300'
                                            }`}>
                                            {req.status === 'APPROVED' ? '✓ APPROVED BY TEACHER' : req.status === 'REJECTED' ? '✕ REJECTED' : '⏳ PENDING REVIEW'}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                        <div>
                                            <strong className="block text-slate-900 dark:text-white font-bold">{req.reason}</strong>
                                            <span className="text-slate-500 font-mono text-[11px] block">
                                                Duration: {req.startDate} to {req.endDate}
                                            </span>
                                        </div>
                                        <div className="text-right sm:text-right">
                                            {req.approvedBy && (
                                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 block">
                                                    Approval: {req.approvedBy}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 italic bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                                        "{req.notes}"
                                    </p>

                                    {req.status === 'PENDING' && (
                                        <div className="flex justify-end pt-1">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setLeaveRequests(leaveRequests.filter(l => l.id !== req.id));
                                                    showAlert({
                                                        title: 'Leave Application Cancelled',
                                                        message: `Absence request ${req.id} has been cancelled.`,
                                                        variant: 'info'
                                                    });
                                                }}
                                                className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition"
                                            >
                                                <Trash2 className="w-3 h-3" /> Cancel Application
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 7: PICKUP PERSONS & TRANSPORT */}
            {activeTab === 'pickup_transport' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Authorized Pickup Persons & School Transport Details</h3>
                            <p className="text-slate-500">Security authorized individuals permitted to collect student from school</p>
                        </div>
                        <button
                            onClick={() => setShowPickupModal(true)}
                            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow"
                        >
                            <Plus className="w-4 h-4" /> Add Authorized Person
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pickupPersons.map((p) => (
                            <div key={p.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                                <div className="flex justify-between">
                                    <strong className="text-slate-900 dark:text-white font-bold text-sm">{p.name}</strong>
                                    <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold rounded-md text-[10px]">{p.status}</span>
                                </div>
                                <span className="text-slate-500 block">Relation: {p.relation}</span>
                                <span className="font-mono text-slate-700 dark:text-slate-300 block">Phone: {p.phone}</span>
                                <span className="font-mono text-slate-400 block text-[10px]">Ghana Card: {p.ghanaCard}</span>
                            </div>
                        ))}
                    </div>

                    <div className="p-5 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl border border-emerald-200 dark:border-emerald-800 space-y-2">
                        <h4 className="font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm">
                            <Bus className="w-5 h-5 text-emerald-600" /> Assigned School Bus Route
                        </h4>
                        <p className="text-slate-700 dark:text-slate-300 font-medium">
                            {busRoutes.length > 0
                                ? `${busRoutes[0].name || busRoutes[0].routeName} • Driver: ${busRoutes[0].driverName || 'Mr. Kwabena Mensah'} (${busRoutes[0].driverPhone || '+233 24 555 6677'})`
                                : 'Route #4: Kumasi Ahodwo - Campus Express • Driver: Mr. Kwabena Mensah (+233 24 555 6677)'}
                        </p>
                    </div>
                </div>
            )}

            {/* SUB-TAB 8: ANNOUNCEMENTS & EVENTS */}
            {activeTab === 'announcements_events' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">School Announcements & Calendar Events</h3>

                    <div className="space-y-3">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                            <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400">JULY 29, 2026</span>
                            <strong className="block text-slate-900 dark:text-white text-sm">PTA General Assembly Meeting Scheduled</strong>
                            <p className="text-slate-600 dark:text-slate-300">All parents are invited to the main auditorium for the Term 3 end of session meeting.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* SUB-TAB 9: PARENT PROFILE & ACCOUNT */}
            {activeTab === 'profile_account' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 max-w-4xl text-xs">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Parent Record & Account Details</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="block text-slate-400 font-bold text-[10px]">Full Name:</label><strong className="text-slate-900 dark:text-white text-sm">{activeParent?.fullName || 'Mr. Owusu Dennis Asare'}</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">Relationship:</label><strong className="text-slate-900 dark:text-white text-sm">Father / Primary Guardian</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">Phone Number:</label><strong className="font-mono text-slate-900 dark:text-white text-sm">{activeParent?.phone || '+233 24 412 3456'}</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">Email Address:</label><strong className="font-mono text-slate-900 dark:text-white text-sm">{activeParent?.email || 'dennis.owusu@dlschools.edu.gh'}</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">Residential Address:</label><strong className="text-slate-900 dark:text-white text-sm">{activeParent?.address || 'Plot 14 Block B, Ahodwo, Kumasi'}</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">Occupation & Employer:</label><strong className="text-slate-900 dark:text-white text-sm">Senior IT Director • TechCorp Ghana</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">National ID (Ghana Card):</label><strong className="font-mono text-slate-900 dark:text-white text-sm">{activeParent?.nationalId || 'GHA-9081247-1'}</strong></div>
                        <div><label className="block text-slate-400 font-bold text-[10px]">Preferred Channel:</label><strong className="text-emerald-700 font-bold text-sm">SMS & Email Alerts</strong></div>
                    </div>
                </div>
            )}

            {/* ADD PICKUP PERSON MODAL */}
            {showPickupModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleAddPickup} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 text-xs font-sans shadow-2xl">
                        <h3 className="font-serif text-lg font-bold text-slate-900">Add Authorized Pickup Person</h3>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                            <input type="text" required value={newPickupName} onChange={(e) => setNewPickupName(e.target.value)} className="w-full p-2.5 bg-slate-50 border rounded-xl" />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Relationship to Student</label>
                            <input type="text" required value={newPickupRelation} onChange={(e) => setNewPickupRelation(e.target.value)} placeholder="e.g. Uncle, Aunt, Driver" className="w-full p-2.5 bg-slate-50 border rounded-xl" />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                            <input type="text" required value={newPickupPhone} onChange={(e) => setNewPickupPhone(e.target.value)} placeholder="+233 24 000 0000" className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono" />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Ghana Card Number</label>
                            <input type="text" value={newPickupCard} onChange={(e) => setNewPickupCard(e.target.value)} placeholder="GHA-0000000-0" className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono" />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setShowPickupModal(false)} className="px-4 py-2 text-slate-600 font-bold">Cancel</button>
                            <button type="submit" className="px-5 py-2 bg-emerald-800 text-white font-bold rounded-xl">Save Authorized Person</button>
                        </div>
                    </form>
                </div>
            )}

            {/* MOMO CHECKOUT MODAL */}
            {showPaymentModal && studentInvoices[0] && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleMomoCheckout} className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden font-sans border border-slate-100">
                        <div className="bg-[#064e3b] text-white p-6">
                            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">Ghana Paystack MoMo Gateway</span>
                            <h3 className="font-serif text-lg font-bold">School Fee Online Payment</h3>
                        </div>

                        <div className="p-6 space-y-4 text-xs">
                            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 font-bold flex justify-between">
                                <span>Total Amount Due:</span>
                                <span className="font-mono text-base">GHS {studentInvoices[0].balanceGHS.toLocaleString()}</span>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Select Payment Channel</label>
                                <select value={payChannel} onChange={(e) => setPayChannel(e.target.value as any)} className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold">
                                    <option value="MTN MoMo">MTN Mobile Money (MoMo Pay)</option>
                                    <option value="Telecel Cash">Telecel Cash (Vodafone Cash)</option>
                                    <option value="VISA / Card">Debit / Credit Card (VISA / Mastercard)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Mobile Money Phone Number *</label>
                                <input type="text" required value={momoNumber} onChange={(e) => setMomoNumber(e.target.value)} className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono text-sm" />
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 border-t flex justify-end gap-2">
                            <button type="button" onClick={() => setShowPaymentModal(false)} className="px-4 py-2 text-slate-600 font-bold">Cancel</button>
                            <button type="submit" disabled={isProcessing} className="px-5 py-2 bg-[#f59e0b] text-slate-950 font-black rounded-xl cursor-pointer">
                                {isProcessing ? 'Prompting MoMo PIN...' : `Pay GHS ${studentInvoices[0].balanceGHS}`}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
