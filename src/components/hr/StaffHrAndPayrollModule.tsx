import React, { useState, useEffect, useCallback } from 'react';
import {
    Users,
    DollarSign,
    FileText,
    Award,
    Calendar,
    CheckCircle2,
    Clock,
    Plus,
    Printer,
    Download,
    Eye,
    Building2,
    CreditCard,
    ShieldCheck,
    Search,
    Filter,
    X,
    TrendingUp,
    Loader2,
    LayoutGrid,
    List,
    ClipboardCheck,
    LogIn,
    LogOut,
    UserCheck,
    UserX,
    AlertCircle,
    Star,
    Send
} from 'lucide-react';
import { Staff, PayrollRecord, StaffAppraisal, StaffLeaveRequest, StaffAttendanceRecord } from '../../types';
import { api } from '../../lib/api';

import { useModal } from '../../context/ModalContext';

import { ValidatedInput } from '../common/ValidatedInput';
import { validateName, validateEmail, validateGhanaPhone, validateAmount } from '../../utils/validation';
import { printStaffPayslip } from '../../utils/printUtils';

export function StaffHrAndPayrollModule() {
    const { showAlert } = useModal();
    const [activeSubTab, setActiveSubTab] = useState<'payroll' | 'directory' | 'appraisals' | 'leave' | 'attendance'>('payroll');
    const [directoryViewMode, setDirectoryViewMode] = useState<'LIST' | 'GRID'>('LIST');

    // Data States
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [isLoadingStaff, setIsLoadingStaff] = useState(false);
    const [isSavingStaff, setIsSavingStaff] = useState(false);
    const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
    const [appraisals, setAppraisals] = useState<StaffAppraisal[]>([]);
    const [leaveRequests, setLeaveRequests] = useState<StaffLeaveRequest[]>([]);

    // Staff Attendance States
    const [staffAttendance, setStaffAttendance] = useState<StaffAttendanceRecord[]>([]);
    const [attendanceSummary, setAttendanceSummary] = useState<any>(null);
    const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [isMarkingAttendance, setIsMarkingAttendance] = useState(false);
    const [attendanceEdits, setAttendanceEdits] = useState<Record<string, string>>({});

    // Leave modal state
    const [showNewLeaveModal, setShowNewLeaveModal] = useState(false);
    const [isSavingLeave, setIsSavingLeave] = useState(false);
    const [newLeave, setNewLeave] = useState({
        staffId: '', staffName: '', staffNo: '', department: '', branchId: '', branchName: '',
        leaveType: 'Annual' as string, startDate: '', endDate: '', reason: '', contactDuringLeave: '', reliefStaffName: '',
    });

    // Appraisal modal state
    const [showNewAppraisalModal, setShowNewAppraisalModal] = useState(false);
    const [isSavingAppraisal, setIsSavingAppraisal] = useState(false);
    const [newAppraisal, setNewAppraisal] = useState({
        staffId: '', staffName: '', staffNo: '', jobTitle: '', department: '', branchId: '', branchName: '',
        reviewPeriod: 'Term 3 - 2026',
        evaluatorName: '',
        teachingScore: 3, punctualityScore: 3, teamworkScore: 3,
        professionalDevelopmentScore: 3, studentEngagementScore: 3,
        overallRating: 'SATISFACTORY' as string,
        keyAchievements: '', areasForImprovement: '', developmentPlan: '',
    });

    // Filters & Modals
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);
    const [selectedStaffDetail, setSelectedStaffDetail] = useState<Staff | null>(null);
    const [showNewStaffModal, setShowNewStaffModal] = useState(false);
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [createdSuccessStaff, setCreatedSuccessStaff] = useState<Staff | null>(null);

    // Ghana GRA PAYE Tax Calculator Helper
    const calculateGhanaPaye = (chargeableIncome: number): number => {
        if (chargeableIncome <= 490) return 0;
        if (chargeableIncome <= 600) return (chargeableIncome - 490) * 0.05;
        if (chargeableIncome <= 730) return 5.5 + (chargeableIncome - 600) * 0.10;
        if (chargeableIncome <= 3890) return 18.5 + (chargeableIncome - 730) * 0.175;
        if (chargeableIncome <= 19890) return 571.5 + (chargeableIncome - 3890) * 0.25;
        return 4571.5 + (chargeableIncome - 19890) * 0.30;
    };

    // Load Staff & Generate Payroll Master Records on mount
    useEffect(() => {
        let isMounted = true;
        async function fetchStaff() {
            setIsLoadingStaff(true);
            try {
                const res = await api.hr.getStaff();
                if (isMounted && res && res.staff) {
                    setStaffList(res.staff);

                    // Dynamically map staff records to active month payroll register
                    const records: PayrollRecord[] = res.staff.map((stfItem: any, idx: number) => {
                        const basic = stfItem.salaryGHS || (idx % 2 === 0 ? 3500 : 2800);
                        const gross = basic + 250;
                        const ssnitStaff = basic * 0.055;
                        const ssnitEmployer = basic * 0.13;
                        const taxableIncome = Math.max(0, gross - ssnitStaff);
                        const graTax = calculateGhanaPaye(taxableIncome);
                        const totalDeductions = ssnitStaff + graTax;
                        const netSalary = gross - totalDeductions;

                        return {
                            id: `pr-${stfItem.id}`,
                            payrollNo: `PAY-2026-090${idx + 1}`,
                            staffId: stfItem.id,
                            staffName: stfItem.fullName || stfItem.name,
                            department: stfItem.department || 'Academic Staff',
                            monthYear: 'September 2026',
                            basicSalaryGHS: basic,
                            allowancesGHS: { rent: 100, transport: 100, responsibility: 50 },
                            grossSalaryGHS: gross,
                            ssnitEmployeeGHS: Number(ssnitStaff.toFixed(2)),
                            ssnitEmployerGHS: Number(ssnitEmployer.toFixed(2)),
                            graTaxPayeGHS: Number(graTax.toFixed(2)),
                            otherDeductionsGHS: { loanRepayment: 0, welfareUnion: 0, tier3Voluntary: 0 },
                            totalDeductionsGHS: Number(totalDeductions.toFixed(2)),
                            netSalaryGHS: Number(netSalary.toFixed(2)),
                            paymentMethod: idx % 3 === 0 ? 'MTN MoMo' : 'Bank Transfer',
                            bankName: idx % 3 === 0 ? undefined : 'GCB Bank Ghana',
                            accountNumber: idx % 3 === 0 ? undefined : '1011928374',
                            momoNumber: idx % 3 === 0 ? stfItem.phone || '0244123456' : undefined,
                            status: 'PAID',
                            paymentDate: '2026-09-01',
                        };
                    });
                    setPayrollRecords(records);
                }
            } catch (err) {
                console.error('Failed to load staff list:', err);
            } finally {
                if (isMounted) setIsLoadingStaff(false);
            }
        }
        fetchStaff();

        // Fetch Leave Requests from API
        async function fetchLeave() {
            try {
                const res = await api.hr.getLeaveRequests();
                if (isMounted && res?.leaveRequests) setLeaveRequests(res.leaveRequests);
            } catch { }
        }
        fetchLeave();

        // Fetch Appraisals from API
        async function fetchAppraisals() {
            try {
                const res = await api.hr.getAppraisals();
                if (isMounted && res?.appraisals) setAppraisals(res.appraisals);
            } catch { }
        }
        fetchAppraisals();

        return () => { isMounted = false; };
    }, []);

    // Fetch staff attendance when date changes
    const fetchAttendance = useCallback(async () => {
        try {
            const [recRes, sumRes] = await Promise.allSettled([
                api.hr.getStaffAttendance({ date: attendanceDate }),
                api.hr.getStaffAttendanceSummary({ date: attendanceDate }),
            ]);
            if (recRes.status === 'fulfilled' && recRes.value?.records) setStaffAttendance(recRes.value.records);
            if (sumRes.status === 'fulfilled') setAttendanceSummary(sumRes.value);
        } catch { }
    }, [attendanceDate]);

    useEffect(() => {
        if (activeSubTab === 'attendance') fetchAttendance();
    }, [activeSubTab, attendanceDate, fetchAttendance]);

    // ─── Leave Request Handlers ───────────────────────
    const handleCreateLeave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLeave.staffId || !newLeave.leaveType || !newLeave.startDate || !newLeave.endDate) {
            showAlert({ title: 'Validation Error', message: 'Please fill in all required fields.', variant: 'error' });
            return;
        }
        setIsSavingLeave(true);
        try {
            const res = await api.hr.createLeaveRequest(newLeave);
            if (res?.leaveRequest) {
                setLeaveRequests(prev => [res.leaveRequest, ...prev]);
                setShowNewLeaveModal(false);
                setNewLeave({ staffId: '', staffName: '', staffNo: '', department: '', branchId: '', branchName: '', leaveType: 'Annual', startDate: '', endDate: '', reason: '', contactDuringLeave: '', reliefStaffName: '' });
                showAlert({ title: 'Leave Request Submitted', message: `Leave request for ${res.leaveRequest.staffName} submitted successfully.`, variant: 'success' });
            }
        } catch (err: any) {
            showAlert({ title: 'Error', message: err.message || 'Failed to submit leave request.', variant: 'error' });
        } finally {
            setIsSavingLeave(false);
        }
    };

    const handleApproveLeave = async (id: string, action: 'APPROVE' | 'ENDORSE' | 'REJECT', reliefStaffName?: string) => {
        try {
            const userRole = 'HR_MANAGER';
            const userName = 'Central HR Desk';
            const res = await api.hr.approveLeave(id, action, '', userName, userRole, '', reliefStaffName);
            if (res?.leaveRequest) {
                setLeaveRequests(prev => prev.map(l => (l.id === id || l._id === id) ? res.leaveRequest : l));
                showAlert({
                    title: res.isEndorsed ? 'Leave Endorsed (Tier 1)' : res.isFinalApproved ? 'Leave Final Approved (Tier 2)' : 'Leave Declined',
                    message: res.message,
                    variant: action === 'REJECT' ? 'warning' : 'success'
                });
            }
        } catch (err: any) {
            showAlert({ title: 'Error', message: err.message || 'Action failed.', variant: 'error' });
        }
    };

    // ─── Staff Attendance Handler ──────────────────────
    const handleBulkMarkAttendance = async () => {
        if (staffList.length === 0) return;
        setIsMarkingAttendance(true);
        try {
            const records = staffList.map(s => ({
                staffId: s.id || (s as any)._id,
                staffName: s.fullName,
                staffNo: s.staffNo,
                department: s.department,
                branchId: s.branchId,
                branchName: s.branchName,
                status: attendanceEdits[s.id || (s as any)._id] || 'PRESENT',
                clockInTime: attendanceEdits[s.id || (s as any)._id] === 'ABSENT' ? '' : new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
            }));
            const res = await api.hr.markStaffAttendanceBulk({ date: attendanceDate, records, markedBy: 'Admin' });
            showAlert({ title: 'Attendance Marked', message: res.message || `${records.length} staff attendance recorded.`, variant: 'success' });
            await fetchAttendance();
            setAttendanceEdits({});
        } catch (err: any) {
            showAlert({ title: 'Error', message: err.message || 'Failed to mark attendance.', variant: 'error' });
        } finally {
            setIsMarkingAttendance(false);
        }
    };

    // ─── Appraisal Handler ────────────────────────────
    const handleCreateAppraisal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAppraisal.staffId || !newAppraisal.evaluatorName) {
            showAlert({ title: 'Validation Error', message: 'Please select a staff member and evaluator.', variant: 'error' });
            return;
        }
        setIsSavingAppraisal(true);
        try {
            const res = await api.hr.createAppraisal(newAppraisal);
            if (res?.appraisal) {
                setAppraisals(prev => [res.appraisal, ...prev]);
                setShowNewAppraisalModal(false);
                showAlert({ title: 'Appraisal Submitted', message: `Performance appraisal for ${res.appraisal.staffName} saved.`, variant: 'success' });
            }
        } catch (err: any) {
            showAlert({ title: 'Error', message: err.message || 'Failed to save appraisal.', variant: 'error' });
        } finally {
            setIsSavingAppraisal(false);
        }
    };

    // New Staff Form State
    const [newStaff, setNewStaff] = useState({
        fullName: '',
        gender: 'Male' as 'Male' | 'Female',
        phone: '',
        email: '',
        jobTitle: '',
        department: 'Mathematics & STEM',
        branchName: 'Accra Central Campus (Dansoman)',
        employmentType: 'Full-Time' as 'Full-Time' | 'Part-Time' | 'Contract',
        salaryGHS: 3500,
    });

    const handleCreateStaff = async (e: React.FormEvent) => {
        e.preventDefault();

        const nameVal = validateName(newStaff.fullName, 'Staff Full Name');
        if (!nameVal.isValid) {
            showAlert({ title: 'Validation Error', message: nameVal.error || 'Invalid staff full name.', variant: 'error' });
            return;
        }

        const emailVal = validateEmail(newStaff.email);
        if (!emailVal.isValid) {
            showAlert({ title: 'Validation Error', message: emailVal.error || 'Invalid email address.', variant: 'error' });
            return;
        }

        const phoneVal = validateGhanaPhone(newStaff.phone);
        if (!phoneVal.isValid) {
            showAlert({ title: 'Validation Error', message: phoneVal.error || 'Invalid phone number.', variant: 'error' });
            return;
        }

        const salaryVal = validateAmount(newStaff.salaryGHS, 100, 50000);
        if (!salaryVal.isValid) {
            showAlert({ title: 'Validation Error', message: salaryVal.error || 'Invalid base salary.', variant: 'error' });
            return;
        }

        setIsSavingStaff(true);
        try {
            const payload = {
                fullName: newStaff.fullName,
                gender: newStaff.gender,
                phone: newStaff.phone,
                email: newStaff.email,
                jobTitle: newStaff.jobTitle || 'Teacher',
                department: newStaff.department,
                branchId: 'br-accra',
                branchName: newStaff.branchName,
                employmentType: newStaff.employmentType,
                salaryGHS: Number(newStaff.salaryGHS),
                classesAssigned: ['Primary 5'],
                subjectsAssigned: ['General Studies'],
                status: 'ACTIVE',
            };

            const res = await api.hr.createStaff(payload);
            const created = res.staff || res;
            setStaffList([created, ...staffList]);
            setShowNewStaffModal(false);
            setCreatedSuccessStaff(created);
            setNewStaff({
                fullName: '',
                gender: 'Male',
                phone: '',
                email: '',
                jobTitle: '',
                department: 'Mathematics & STEM',
                branchName: 'Accra Central Campus (Dansoman)',
                employmentType: 'Full-Time',
                salaryGHS: 3500,
            });
            showAlert({
                title: 'Staff Member Onboarded',
                message: `${created.fullName} has been registered and saved to the database.`,
                variant: 'success'
            });
        } catch (err: any) {
            console.error('Failed to create staff:', err);
            showAlert({
                title: 'Staff Creation Failed',
                message: err.message || 'Failed to save staff member to database.',
                variant: 'error'
            });
        } finally {
            setIsSavingStaff(false);
        }
    };



    // Calculate Summary Stats
    const totalGrossPayroll = payrollRecords.reduce((acc, p) => acc + p.grossSalaryGHS, 0);
    const totalSsnitRemitted = payrollRecords.reduce((acc, p) => acc + p.ssnitEmployeeGHS + p.ssnitEmployerGHS, 0);
    const totalGraTax = payrollRecords.reduce((acc, p) => acc + p.graTaxPayeGHS, 0);
    const totalNetPaid = payrollRecords.reduce((acc, p) => acc + p.netSalaryGHS, 0);

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Header & Sub-Tab Navigation */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 lg:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                    <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                        Staff HR & Ghana Payroll Engine
                    </h1>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Manage DL Schools staff onboarding, GRA PAYE & SSNIT Tier 1/2 payroll calculations, appraisals, and leave approvals.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowNewStaffModal(true)}
                        className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm border-b-2 border-pink-700 cursor-pointer"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Onboard New Staff
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-700 gap-1.5">
                <button
                    onClick={() => setActiveSubTab('payroll')}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${activeSubTab === 'payroll'
                        ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                >
                    <DollarSign className="h-3.5 w-3.5" />
                    Ghana Payroll & Payslips
                </button>
                <button
                    onClick={() => setActiveSubTab('directory')}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${activeSubTab === 'directory'
                        ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                >
                    <Users className="h-3.5 w-3.5" />
                    Staff Directory ({staffList.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('appraisals')}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${activeSubTab === 'appraisals'
                        ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                >
                    <Award className="h-3.5 w-3.5" />
                    Performance Appraisals
                </button>
                <button
                    onClick={() => setActiveSubTab('leave')}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${activeSubTab === 'leave'
                        ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                >
                    <Calendar className="h-3.5 w-3.5" />
                    Leave Approvals ({leaveRequests.filter((l) => l.status === 'PENDING').length} Pending)
                </button>
                <button
                    onClick={() => setActiveSubTab('attendance')}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${activeSubTab === 'attendance'
                        ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Staff Attendance
                </button>
            </div>

            {/* TAB 1: GHANA PAYROLL ENGINE */}
            {activeSubTab === 'payroll' && (
                <div className="space-y-4">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Total Gross Payroll
                            </p>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                                GHS {totalGrossPayroll.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h3>
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                                <TrendingUp className="h-3 w-3" /> July 2026 Salary Batch
                            </span>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                GRA PAYE Tax Remittance
                            </p>
                            <h3 className="text-xl font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                                GHS {totalGraTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h3>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
                                Ghana Revenue Authority Tax
                            </span>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                SSNIT Pension (Tier 1 & 2)
                            </p>
                            <h3 className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                                GHS {totalSsnitRemitted.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h3>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
                                5.5% Employee + 13% Employer
                            </span>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Total Net Salary Paid
                            </p>
                            <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                GHS {totalNetPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h3>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
                                Direct Bank & MoMo Transfers
                            </span>
                        </div>
                    </div>

                    {/* Payroll Table */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <FileText className="h-5 w-5 text-indigo-600" />
                                July 2026 Staff Payroll Master Register
                            </h3>
                            <div className="relative">
                                <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search staff or payroll ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9 pr-4 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                                <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400">
                                    <tr>
                                        <th className="p-4">Staff Member</th>
                                        <th className="p-4">Basic Salary</th>
                                        <th className="p-4">Gross Salary</th>
                                        <th className="p-4">SSNIT (5.5%)</th>
                                        <th className="p-4">GRA PAYE Tax</th>
                                        <th className="p-4">Net Salary</th>
                                        <th className="p-4">Disbursement Method</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                    {payrollRecords
                                        .filter((p) => p.staffName.toLowerCase().includes(searchTerm.toLowerCase()))
                                        .map((rec) => (
                                            <tr key={rec.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                                                <td className="p-4">
                                                    <div className="font-semibold text-slate-900 dark:text-white">
                                                        {rec.staffName}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {rec.department} • {rec.payrollNo}
                                                    </div>
                                                </td>
                                                <td className="p-4">GHS {rec.basicSalaryGHS.toFixed(2)}</td>
                                                <td className="p-4 font-semibold text-slate-900 dark:text-white">
                                                    GHS {rec.grossSalaryGHS.toFixed(2)}
                                                </td>
                                                <td className="p-4 text-amber-600 dark:text-amber-400 font-mono">
                                                    GHS {rec.ssnitEmployeeGHS.toFixed(2)}
                                                </td>
                                                <td className="p-4 text-indigo-600 dark:text-indigo-400 font-mono">
                                                    GHS {rec.graTaxPayeGHS.toFixed(2)}
                                                </td>
                                                <td className="p-4 font-bold text-emerald-600 dark:text-emerald-400">
                                                    GHS {rec.netSalaryGHS.toFixed(2)}
                                                </td>
                                                <td className="p-4">
                                                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 font-medium">
                                                        {rec.paymentMethod}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <span
                                                        className={`text-xs px-2.5 py-1 rounded-full font-bold ${rec.status === 'PAID'
                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                                                            }`}
                                                    >
                                                        {rec.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right space-x-2">
                                                    <button
                                                        onClick={() => setSelectedPayslip(rec)}
                                                        className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" /> View Payslip
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: STAFF DIRECTORY */}
            {activeSubTab === 'directory' && (
                <div className="space-y-4">
                    {/* View Controls Toolbar */}
                    <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                                Institutional Staff & Teachers Registry ({staffList.length} Active Members)
                            </h3>
                            <p className="text-[11px] text-slate-500">View faculty directory, employment types, basic salary allocations, and contract status.</p>
                        </div>
                        <div className="flex items-center bg-slate-100 dark:bg-slate-700 p-1 rounded-xl border border-slate-200 dark:border-slate-600">
                            <button
                                onClick={() => setDirectoryViewMode('LIST')}
                                className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${directoryViewMode === 'LIST'
                                    ? 'bg-sky-800 text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                            >
                                <List className="w-3.5 h-3.5" /> List
                            </button>
                            <button
                                onClick={() => setDirectoryViewMode('GRID')}
                                className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${directoryViewMode === 'GRID'
                                    ? 'bg-sky-800 text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                            >
                                <LayoutGrid className="w-3.5 h-3.5" /> Grid
                            </button>
                        </div>
                    </div>

                    {directoryViewMode === 'LIST' ? (
                        /* DEFAULT LIST VIEW TABLE REDESIGN */
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs font-sans">
                                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-700">
                                        <tr>
                                            <th className="p-3">Staff ID</th>
                                            <th className="p-3">Faculty / Staff Member</th>
                                            <th className="p-3">Designation & Dept</th>
                                            <th className="p-3">Campus Branch</th>
                                            <th className="p-3 text-right">Basic Salary</th>
                                            <th className="p-3 text-center">Status</th>
                                            <th className="p-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                                        {staffList.map((stf, idx) => {
                                            const sName = stf.fullName || (stf as any).name || 'Staff Member';
                                            const sNo = stf.staffNo || (stf as any).id || `STF-${idx + 1}`;
                                            const sTitle = stf.jobTitle || (stf as any).title || 'Teacher';
                                            const sDept = stf.department || 'Academic';
                                            const sBranch = stf.branchName || 'Accra Central';
                                            const sStatus = stf.status || 'ACTIVE';
                                            const sSalary = stf.salaryGHS ?? (stf as any).salary ?? 0;

                                            const initials = sName.trim().split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
                                            const colorBgs = ['bg-sky-600', 'bg-indigo-600', 'bg-pink-600', 'bg-emerald-600', 'bg-purple-600', 'bg-teal-600'];
                                            const avatarBg = colorBgs[idx % colorBgs.length];

                                            return (
                                                <tr key={stf.id || (stf as any)._id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/40 transition-colors">
                                                    <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">{sNo}</td>
                                                    <td className="p-3">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className={`w-8 h-8 rounded-full ${avatarBg} text-white font-bold flex items-center justify-center text-[11px] shrink-0 shadow-sm`}>
                                                                {initials}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-slate-900 dark:text-white block">{sName}</span>
                                                                <span className="text-[11px] text-slate-400 font-normal block">{stf.email || 'No email registered'}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-3">
                                                        <span className="font-bold text-slate-800 dark:text-slate-200 block">{sTitle}</span>
                                                        <span className="text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-medium inline-block mt-0.5">{sDept}</span>
                                                    </td>
                                                    <td className="p-3 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">{sBranch}</td>
                                                    <td className="p-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                                        GHS {Number(sSalary).toLocaleString()}
                                                    </td>
                                                    <td className="p-3 text-center whitespace-nowrap">
                                                        <span className="inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                            {sStatus}
                                                        </span>
                                                    </td>
                                                    <td className="p-3 text-right whitespace-nowrap">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button
                                                                onClick={() => setSelectedStaffDetail(stf)}
                                                                className="px-3 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:hover:bg-sky-900 dark:text-sky-300 rounded-lg text-[11px] font-bold transition cursor-pointer flex items-center gap-1 border border-sky-200/80 dark:border-sky-800"
                                                            >
                                                                <Eye className="w-3.5 h-3.5" /> View Details
                                                            </button>
                                                            <button className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-semibold transition cursor-pointer whitespace-nowrap">
                                                                Edit
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        /* GRID VIEW CARDS REDESIGN */
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {staffList.map((stf, idx) => {
                                const sName = stf.fullName || (stf as any).name || 'Staff Member';
                                const sNo = stf.staffNo || (stf as any).id || `STF-${idx + 1}`;
                                const sTitle = stf.jobTitle || (stf as any).title || 'Teacher';
                                const sDept = stf.department || 'Academic';
                                const sBranch = stf.branchName || 'Accra Central';
                                const sStatus = stf.status || 'ACTIVE';
                                const sSalary = stf.salaryGHS ?? (stf as any).salary ?? 0;

                                const initials = sName.trim().split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
                                const colorBgs = ['bg-sky-600', 'bg-indigo-600', 'bg-pink-600', 'bg-emerald-600', 'bg-purple-600', 'bg-teal-600'];
                                const avatarBg = colorBgs[idx % colorBgs.length];

                                return (
                                    <div
                                        key={stf.id || (stf as any)._id || idx}
                                        className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition space-y-3.5 flex flex-col justify-between group"
                                    >
                                        <div className="space-y-3">
                                            {/* Avatar & Basic Info */}
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full ${avatarBg} text-white font-extrabold flex items-center justify-center text-xs shadow-sm ring-2 ring-white dark:ring-slate-800`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-sky-600 transition-colors">
                                                            {sName}
                                                        </h3>
                                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                            {sTitle}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-600 font-bold">
                                                    {sNo}
                                                </span>
                                            </div>

                                            {/* Details Box */}
                                            <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-700/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50">
                                                <div>
                                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Department</span>
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">{sDept}</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Campus</span>
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">{sBranch}</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Status</span>
                                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 block">{sStatus}</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Basic Salary</span>
                                                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 block">GHS {Number(sSalary).toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                                            <button
                                                onClick={() => setSelectedStaffDetail(stf)}
                                                className="w-full py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> View Details
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: APPRAISALS */}
            {activeSubTab === 'appraisals' && (
                <div className="space-y-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Award className="h-5 w-5 text-indigo-600" />
                                Staff Performance Evaluations & Appraisals ({appraisals.length})
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">Evaluate teaching quality, punctuality, teamwork, and professional development.</p>
                        </div>
                        <button
                            onClick={() => setShowNewAppraisalModal(true)}
                            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm border-b-2 border-indigo-700 cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            New Appraisal
                        </button>
                    </div>

                    {appraisals.length === 0 ? (
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center shadow-sm">
                            <Star className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                            <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">No Appraisals Found</h4>
                            <p className="text-[11px] text-slate-400 mt-1">Click "New Appraisal" to submit a staff performance evaluation.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {appraisals.map((apr) => (
                                <div key={apr.id} className="bg-white dark:bg-slate-800 p-4 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm space-y-3">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                                        <div>
                                            <h4 className="font-bold text-slate-900 dark:text-white text-sm">{apr.staffName}</h4>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {apr.jobTitle} &bull; {apr.reviewPeriod} &bull; Evaluator: {apr.evaluatorName}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${apr.overallRating === 'EXCELLENT' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' :
                                                apr.overallRating === 'VERY_GOOD' ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300' :
                                                    apr.overallRating === 'SATISFACTORY' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' :
                                                        'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                                                }`}>
                                                {apr.overallRating?.replace(/_/g, ' ')}
                                            </span>
                                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${apr.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' :
                                                apr.status === 'SUBMITTED' ? 'bg-sky-50 text-sky-600' :
                                                    'bg-slate-100 text-slate-500'
                                                }`}>
                                                {apr.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-5 gap-2 text-xs p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                        {[
                                            { label: 'Teaching', val: apr.teachingScore },
                                            { label: 'Punctuality', val: apr.punctualityScore },
                                            { label: 'Teamwork', val: apr.teamworkScore },
                                            { label: 'Prof. Dev.', val: apr.professionalDevelopmentScore || '-' },
                                            { label: 'Engagement', val: apr.studentEngagementScore || '-' },
                                        ].map(({ label, val }) => (
                                            <div key={label} className="text-center">
                                                <span className="text-slate-400 block text-[10px]">{label}</span>
                                                <span className="font-bold text-slate-800 dark:text-slate-200">{val}/5</span>
                                            </div>
                                        ))}
                                    </div>
                                    {(apr.keyAchievements || apr.developmentPlan) && (
                                        <div className="text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
                                            {apr.keyAchievements && <p><strong className="text-slate-700 dark:text-slate-300">Key Achievements:</strong> {apr.keyAchievements}</p>}
                                            {apr.developmentPlan && <p><strong className="text-slate-700 dark:text-slate-300">Development Plan:</strong> {apr.developmentPlan}</p>}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 4: LEAVE MANAGEMENT */}
            {activeSubTab === 'leave' && (
                <div className="space-y-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-indigo-600" />
                                Staff Leave & Absence Management
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">Manage leave requests, approvals, and absence tracking for all staff members.</p>
                        </div>
                        <button
                            onClick={() => setShowNewLeaveModal(true)}
                            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm border-b-2 border-teal-700 cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Submit Leave Request
                        </button>
                    </div>

                    {/* Leave Summary Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Total Requests</p>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{leaveRequests.length}</h3>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200 dark:border-amber-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-amber-600">Pending</p>
                            <h3 className="text-lg font-bold text-amber-700 dark:text-amber-400">{leaveRequests.filter(l => l.status === 'PENDING').length}</h3>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-emerald-600">Approved</p>
                            <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{leaveRequests.filter(l => l.status === 'APPROVED').length}</h3>
                        </div>
                        <div className="bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-200 dark:border-red-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-red-600">Rejected</p>
                            <h3 className="text-lg font-bold text-red-700 dark:text-red-400">{leaveRequests.filter(l => l.status === 'REJECTED').length}</h3>
                        </div>
                    </div>

                    {leaveRequests.length === 0 ? (
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center shadow-sm">
                            <Calendar className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                            <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">No Leave Requests</h4>
                            <p className="text-[11px] text-slate-400 mt-1">Click "Submit Leave Request" to create one.</p>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 dark:bg-slate-900/50 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                        <tr>
                                            <th className="p-3">Staff Member</th>
                                            <th className="p-3">Leave Type</th>
                                            <th className="p-3">Duration</th>
                                            <th className="p-3">Days</th>
                                            <th className="p-3">Reason</th>
                                            <th className="p-3">Status</th>
                                            <th className="p-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                                        {leaveRequests.map((lve) => (
                                            <tr key={lve.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/40">
                                                <td className="p-3">
                                                    <span className="font-bold text-slate-900 dark:text-white block">{lve.staffName}</span>
                                                    <span className="text-[10px] text-slate-400">{lve.department || lve.leaveNo}</span>
                                                </td>
                                                <td className="p-3">
                                                    <span className="px-2 py-0.5 bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 rounded text-[10px] font-bold">
                                                        {lve.leaveType}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">{lve.startDate} &rarr; {lve.endDate}</td>
                                                <td className="p-3 font-bold text-slate-900 dark:text-white">{lve.totalDays}</td>
                                                <td className="p-3 max-w-[200px] truncate text-slate-500">{lve.reason || '\u2014'}</td>
                                                <td className="p-3">
                                                    <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full ${lve.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300' :
                                                        lve.status === 'HEADTEACHER_ENDORSED' ? 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 animate-pulse' :
                                                            lve.status === 'REJECTED' ? 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-950 dark:text-rose-300' :
                                                                'bg-sky-100 text-sky-900 border border-sky-300'
                                                        }`}>
                                                        {lve.status === 'APPROVED' ? '✓ TIER-2 FINAL APPROVED' : lve.status === 'HEADTEACHER_ENDORSED' ? '⏳ TIER-1 ENDORSED (Awaiting HR)' : lve.status}
                                                    </span>
                                                    {lve.reliefStaffName && (
                                                        <span className="block text-[10px] text-slate-500 font-medium mt-0.5">Relief: {lve.reliefStaffName}</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right whitespace-nowrap">
                                                    {lve.status === 'PENDING' || lve.status === 'HEADTEACHER_ENDORSED' ? (
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {lve.status === 'PENDING' && (
                                                                <button
                                                                    onClick={() => handleApproveLeave(lve.id, 'ENDORSE', lve.reliefStaffName)}
                                                                    className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-[10px] font-black transition cursor-pointer flex items-center gap-1 shadow-sm"
                                                                >
                                                                    Tier-1 Endorse
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => handleApproveLeave(lve.id, 'APPROVE', lve.reliefStaffName)}
                                                                className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[10px] font-black transition cursor-pointer flex items-center gap-1 shadow-sm"
                                                            >
                                                                <CheckCircle2 className="w-3 h-3" /> Tier-2 Final Approve
                                                            </button>
                                                            <button
                                                                onClick={() => handleApproveLeave(lve.id, 'REJECT')}
                                                                className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-[10px] font-extrabold transition cursor-pointer flex items-center gap-1 border border-rose-300"
                                                            >
                                                                <X className="w-3 h-3" /> Decline
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] text-slate-400 font-mono">{lve.approvedBy ? `Cleared by: ${lve.approvedBy}` : '\u2014'}</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 5: STAFF ATTENDANCE */}
            {activeSubTab === 'attendance' && (
                <div className="space-y-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <ClipboardCheck className="h-5 w-5 text-teal-600" />
                                Daily Staff Attendance Register
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">Mark daily attendance for all staff. Clock-in/out times are automatically tracked.</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="date"
                                value={attendanceDate}
                                onChange={(e) => setAttendanceDate(e.target.value)}
                                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs dark:text-white focus:ring-2 focus:ring-teal-500"
                            />
                            <button
                                onClick={handleBulkMarkAttendance}
                                disabled={isMarkingAttendance}
                                className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm border-b-2 border-teal-700 cursor-pointer disabled:opacity-50"
                            >
                                {isMarkingAttendance ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                                Submit Attendance
                            </button>
                        </div>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Total Staff</p>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{attendanceSummary?.totalStaff || staffList.length}</h3>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-emerald-600">Present</p>
                            <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{attendanceSummary?.present || 0}</h3>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200 dark:border-amber-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-amber-600">Late</p>
                            <h3 className="text-lg font-bold text-amber-700 dark:text-amber-400">{attendanceSummary?.late || 0}</h3>
                        </div>
                        <div className="bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-200 dark:border-red-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-red-600">Absent</p>
                            <h3 className="text-lg font-bold text-red-700 dark:text-red-400">{attendanceSummary?.absent || 0}</h3>
                        </div>
                        <div className="bg-sky-50 dark:bg-sky-950/30 p-3 rounded-xl border border-sky-200 dark:border-sky-800 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-sky-600">Attendance Rate</p>
                            <h3 className="text-lg font-bold text-sky-700 dark:text-sky-400">{attendanceSummary?.attendanceRate || 0}%</h3>
                        </div>
                    </div>

                    {/* Daily Attendance Register Table */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="p-3 border-b border-slate-200 dark:border-slate-700">
                            <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                                Attendance for {attendanceDate} &mdash; {staffList.length} Staff Members
                            </h4>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50 dark:bg-slate-900/50 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                    <tr>
                                        <th className="p-3">Staff Member</th>
                                        <th className="p-3">Department</th>
                                        <th className="p-3">Campus</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Clock In</th>
                                        <th className="p-3">Clock Out</th>
                                        <th className="p-3">Hours</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                                    {staffList.map((stf, idx) => {
                                        const existingRecord = staffAttendance.find(a => a.staffId === (stf.id || (stf as any)._id));
                                        const sId = stf.id || (stf as any)._id;
                                        const currentStatus = attendanceEdits[sId] || existingRecord?.status || 'PRESENT';

                                        return (
                                            <tr key={sId || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/40">
                                                <td className="p-3">
                                                    <span className="font-bold text-slate-900 dark:text-white block">{stf.fullName}</span>
                                                    <span className="text-[10px] text-slate-400">{stf.staffNo}</span>
                                                </td>
                                                <td className="p-3 text-slate-600 dark:text-slate-400">{stf.department || 'Academic'}</td>
                                                <td className="p-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">{stf.branchName || 'Main Campus'}</td>
                                                <td className="p-3">
                                                    <select
                                                        value={currentStatus}
                                                        onChange={(e) => setAttendanceEdits(prev => ({ ...prev, [sId]: e.target.value }))}
                                                        className={`text-[11px] px-2 py-1 rounded-lg border font-bold cursor-pointer ${currentStatus === 'PRESENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800' :
                                                            currentStatus === 'LATE' ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800' :
                                                                currentStatus === 'ABSENT' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800' :
                                                                    currentStatus === 'ON_LEAVE' ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800' :
                                                                        'bg-slate-50 text-slate-700 border-slate-200'
                                                            }`}
                                                    >
                                                        <option value="PRESENT">Present</option>
                                                        <option value="LATE">Late</option>
                                                        <option value="ABSENT">Absent</option>
                                                        <option value="ON_LEAVE">On Leave</option>
                                                        <option value="HALF_DAY">Half Day</option>
                                                    </select>
                                                </td>
                                                <td className="p-3 font-mono text-slate-600 dark:text-slate-400">{existingRecord?.clockInTime || '\u2014'}</td>
                                                <td className="p-3 font-mono text-slate-600 dark:text-slate-400">{existingRecord?.clockOutTime || '\u2014'}</td>
                                                <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{existingRecord?.hoursWorked ? `${existingRecord.hoursWorked}h` : '\u2014'}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* NEW LEAVE REQUEST MODAL */}
            {showNewLeaveModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 my-8">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Submit Leave Request</h3>
                            <button onClick={() => setShowNewLeaveModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleCreateLeave} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Staff Member *</label>
                                <select
                                    required
                                    value={newLeave.staffId}
                                    onChange={(e) => {
                                        const stf = staffList.find(s => (s.id || (s as any)._id) === e.target.value);
                                        if (stf) setNewLeave({ ...newLeave, staffId: e.target.value, staffName: stf.fullName, staffNo: stf.staffNo, department: stf.department, branchId: stf.branchId, branchName: stf.branchName });
                                    }}
                                    className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white"
                                >
                                    <option value="">Select staff member...</option>
                                    {staffList.map(s => <option key={s.id || (s as any)._id} value={s.id || (s as any)._id}>{s.fullName} ({s.staffNo})</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Leave Type *</label>
                                    <select
                                        required
                                        value={newLeave.leaveType}
                                        onChange={(e) => setNewLeave({ ...newLeave, leaveType: e.target.value })}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white"
                                    >
                                        {['Annual', 'Sick', 'Maternity', 'Paternity', 'Study', 'Casual', 'Compassionate', 'Unpaid'].map(t => (
                                            <option key={t} value={t}>{t} Leave</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Relief Staff</label>
                                    <input
                                        type="text"
                                        value={newLeave.reliefStaffName}
                                        onChange={(e) => setNewLeave({ ...newLeave, reliefStaffName: e.target.value })}
                                        placeholder="Name of replacement"
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Start Date *</label>
                                    <input type="date" required value={newLeave.startDate} onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">End Date *</label>
                                    <input type="date" required value={newLeave.endDate} onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Reason for Leave</label>
                                <textarea
                                    value={newLeave.reason}
                                    onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                                    rows={3}
                                    placeholder="Describe reason for leave..."
                                    className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white resize-none"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setShowNewLeaveModal(false)}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSavingLeave}
                                    className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-bold hover:bg-teal-700 transition flex items-center gap-2 cursor-pointer disabled:opacity-50">
                                    {isSavingLeave ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : 'Submit Leave Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* NEW APPRAISAL MODAL */}
            {showNewAppraisalModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 my-8">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">New Staff Performance Appraisal</h3>
                            <button onClick={() => setShowNewAppraisalModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleCreateAppraisal} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Staff Member *</label>
                                    <select required value={newAppraisal.staffId}
                                        onChange={(e) => {
                                            const stf = staffList.find(s => (s.id || (s as any)._id) === e.target.value);
                                            if (stf) setNewAppraisal({ ...newAppraisal, staffId: e.target.value, staffName: stf.fullName, staffNo: stf.staffNo, jobTitle: stf.jobTitle, department: stf.department, branchId: stf.branchId, branchName: stf.branchName });
                                        }}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white">
                                        <option value="">Select staff...</option>
                                        {staffList.map(s => <option key={s.id || (s as any)._id} value={s.id || (s as any)._id}>{s.fullName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Evaluator Name *</label>
                                    <input type="text" required value={newAppraisal.evaluatorName}
                                        onChange={(e) => setNewAppraisal({ ...newAppraisal, evaluatorName: e.target.value })}
                                        placeholder="e.g. Headteacher Adjei"
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Review Period</label>
                                    <input type="text" value={newAppraisal.reviewPeriod}
                                        onChange={(e) => setNewAppraisal({ ...newAppraisal, reviewPeriod: e.target.value })}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Overall Rating</label>
                                    <select value={newAppraisal.overallRating}
                                        onChange={(e) => setNewAppraisal({ ...newAppraisal, overallRating: e.target.value })}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white">
                                        {['EXCELLENT', 'VERY_GOOD', 'SATISFACTORY', 'NEEDS_IMPROVEMENT', 'UNSATISFACTORY'].map(r => (
                                            <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-5 gap-3">
                                {[
                                    { key: 'teachingScore', label: 'Teaching' },
                                    { key: 'punctualityScore', label: 'Punctuality' },
                                    { key: 'teamworkScore', label: 'Teamwork' },
                                    { key: 'professionalDevelopmentScore', label: 'Prof. Dev.' },
                                    { key: 'studentEngagementScore', label: 'Engagement' },
                                ].map(({ key, label }) => (
                                    <div key={key}>
                                        <label className="text-[10px] font-semibold text-slate-500 block">{label}</label>
                                        <select value={(newAppraisal as any)[key]}
                                            onChange={(e) => setNewAppraisal({ ...newAppraisal, [key]: Number(e.target.value) })}
                                            className="w-full mt-1 p-2 bg-slate-50 dark:bg-slate-900 border rounded-lg text-sm dark:text-white text-center font-bold">
                                            {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v}</option>)}
                                        </select>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Key Achievements</label>
                                <textarea value={newAppraisal.keyAchievements}
                                    onChange={(e) => setNewAppraisal({ ...newAppraisal, keyAchievements: e.target.value })}
                                    rows={2} className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white resize-none" />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Development Plan</label>
                                <textarea value={newAppraisal.developmentPlan}
                                    onChange={(e) => setNewAppraisal({ ...newAppraisal, developmentPlan: e.target.value })}
                                    rows={2} className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white resize-none" />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setShowNewAppraisalModal(false)}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSavingAppraisal}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition flex items-center gap-2 cursor-pointer disabled:opacity-50">
                                    {isSavingAppraisal ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Submit Appraisal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* PAYSLIP PREVIEW MODAL */}
            {selectedPayslip && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-6 my-8">
                        {/* Payslip Header */}
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-lg">
                                    DL
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                                        DL SCHOOLS GHANA - OFFICIAL PAYSLIP
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Month: {selectedPayslip.monthYear} • Reference: {selectedPayslip.payrollNo}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedPayslip(null)}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Staff Particulars */}
                        <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl text-xs">
                            <div>
                                <span className="text-slate-400">Employee Name:</span>
                                <p className="font-bold text-slate-900 dark:text-white text-sm">
                                    {selectedPayslip.staffName}
                                </p>
                            </div>
                            <div>
                                <span className="text-slate-400">Department / Role:</span>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">
                                    {selectedPayslip.department}
                                </p>
                            </div>
                            <div>
                                <span className="text-slate-400">Payment Channel:</span>
                                <p className="font-medium text-slate-800 dark:text-slate-200">
                                    {selectedPayslip.paymentMethod} {selectedPayslip.bankName ? `(${selectedPayslip.bankName})` : ''}
                                </p>
                            </div>
                            <div>
                                <span className="text-slate-400">Account / MoMo No:</span>
                                <p className="font-mono text-slate-800 dark:text-slate-200">
                                    {selectedPayslip.accountNumber || selectedPayslip.momoNumber}
                                </p>
                            </div>
                        </div>

                        {/* Earnings vs Deductions Breakdown */}
                        <div className="grid grid-cols-2 gap-6 text-sm">
                            {/* EARNINGS */}
                            <div className="space-y-3">
                                <h4 className="font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-1 text-xs uppercase text-emerald-600">
                                    Gross Earnings (GHS)
                                </h4>
                                <div className="flex justify-between text-xs">
                                    <span>Basic Salary:</span>
                                    <span className="font-mono">GHS {selectedPayslip.basicSalaryGHS.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>Rent Allowance:</span>
                                    <span className="font-mono">GHS {selectedPayslip.allowancesGHS.rent.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>Transport Allowance:</span>
                                    <span className="font-mono">GHS {selectedPayslip.allowancesGHS.transport.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>Responsibility Allowance:</span>
                                    <span className="font-mono">GHS {selectedPayslip.allowancesGHS.responsibility.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-sm border-t border-slate-200 dark:border-slate-700 pt-2">
                                    <span>Total Gross Income:</span>
                                    <span className="font-mono text-emerald-600">GHS {selectedPayslip.grossSalaryGHS.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* DEDUCTIONS */}
                            <div className="space-y-3">
                                <h4 className="font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-1 text-xs uppercase text-red-600">
                                    Statutory & Voluntary Deductions
                                </h4>
                                <div className="flex justify-between text-xs">
                                    <span>SSNIT Employee (5.5%):</span>
                                    <span className="font-mono text-red-600">GHS {selectedPayslip.ssnitEmployeeGHS.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>GRA PAYE Income Tax:</span>
                                    <span className="font-mono text-red-600">GHS {selectedPayslip.graTaxPayeGHS.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>Staff Loan Repayment:</span>
                                    <span className="font-mono text-red-600">GHS {selectedPayslip.otherDeductionsGHS.loanRepayment.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>Union / Welfare Dues:</span>
                                    <span className="font-mono text-red-600">GHS {selectedPayslip.otherDeductionsGHS.welfareUnion.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-sm border-t border-slate-200 dark:border-slate-700 pt-2">
                                    <span>Total Deductions:</span>
                                    <span className="font-mono text-red-600">GHS {selectedPayslip.totalDeductionsGHS.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Net Pay Banner */}
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl flex items-center justify-between">
                            <div>
                                <span className="text-xs uppercase font-bold text-emerald-700 dark:text-emerald-300">
                                    NET SALARY DISBURSED
                                </span>
                                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                    GHS {selectedPayslip.netSalaryGHS.toFixed(2)}
                                </p>
                            </div>
                            <button
                                onClick={() => printStaffPayslip(selectedPayslip)}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-sm transition flex items-center gap-2 cursor-pointer"
                            >
                                <Printer className="h-4 w-4" /> Print Payslip
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ONBOARD NEW STAFF MODAL */}
            {showNewStaffModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                                Onboard New Staff Member
                            </h3>
                            <button onClick={() => setShowNewStaffModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>

                        <form onSubmit={handleCreateStaff} className="space-y-4">
                            <ValidatedInput
                                label="Full Name"
                                required
                                value={newStaff.fullName}
                                onValueChange={(val) => setNewStaff({ ...newStaff, fullName: val })}
                                validator={(val) => validateName(val, 'Staff Full Name')}
                                placeholder="e.g. Dr. Kwame Mensah"
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <ValidatedInput
                                    label="Job Title"
                                    required
                                    value={newStaff.jobTitle}
                                    onValueChange={(val) => setNewStaff({ ...newStaff, jobTitle: val })}
                                    validator={(val) => validateName(val, 'Job Title')}
                                    placeholder="e.g. Senior Physics Lecturer"
                                />
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Basic Monthly Salary (GHS)</label>
                                    <input
                                        type="number"
                                        required
                                        value={newStaff.salaryGHS}
                                        onChange={(e) => setNewStaff({ ...newStaff, salaryGHS: Number(e.target.value) })}
                                        className="w-full mt-1.5 p-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm dark:text-white font-mono font-bold"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <ValidatedInput
                                    label="Email Address"
                                    type="email"
                                    required
                                    value={newStaff.email}
                                    onValueChange={(val) => setNewStaff({ ...newStaff, email: val })}
                                    validator={validateEmail}
                                    placeholder="kmensah@dlschools.edu.gh"
                                />
                                <ValidatedInput
                                    label="Phone Number"
                                    required
                                    value={newStaff.phone}
                                    onValueChange={(val) => setNewStaff({ ...newStaff, phone: val })}
                                    validator={validateGhanaPhone}
                                    placeholder="0244123456"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowNewStaffModal(false)}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingStaff}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {isSavingStaff ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        'Complete Staff Onboarding'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Success & Confirmation Modal Card */}
            {createdSuccessStaff && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sky-500/30 font-sans space-y-5 animate-in fade-in zoom-in-95">
                        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Staff Member Onboarded!</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Record successfully created and saved to MongoDB database.
                            </p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                                <span className="text-slate-400 font-medium">Staff ID</span>
                                <span className="font-mono font-bold text-sky-700 dark:text-sky-400 px-2 py-0.5 bg-sky-50 dark:bg-sky-950 rounded">{createdSuccessStaff.staffNo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Full Name</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{createdSuccessStaff.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Job Title</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.jobTitle}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Department</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.department}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Campus</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.branchName}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCreatedSuccessStaff(null)}
                                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                            >
                                Dismiss
                            </button>
                            <button
                                onClick={() => {
                                    setActiveSubTab('directory');
                                    setCreatedSuccessStaff(null);
                                }}
                                className="flex-1 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold transition shadow-md cursor-pointer border-b-2 border-pink-700"
                            >
                                View in Directory
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detailed Staff Profile Modal */}
            {selectedStaffDetail && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden font-sans border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
                        <div className="bg-slate-900 text-white p-5 relative">
                            <button
                                onClick={() => setSelectedStaffDetail(null)}
                                className="absolute right-4 top-4 p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md">
                                    {(selectedStaffDetail.fullName || (selectedStaffDetail as any).name || 'ST').trim().split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <span className="text-[10px] font-mono bg-slate-800 text-sky-400 px-2 py-0.5 rounded font-bold">
                                        {selectedStaffDetail.staffNo || (selectedStaffDetail as any).id || 'STF'}
                                    </span>
                                    <h3 className="text-base font-bold text-white mt-0.5">{selectedStaffDetail.fullName || (selectedStaffDetail as any).name}</h3>
                                    <p className="text-xs text-slate-400">{selectedStaffDetail.jobTitle || (selectedStaffDetail as any).title}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 space-y-4 text-xs text-slate-700 dark:text-slate-300 max-h-[75vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div>
                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Department</span>
                                    <span className="font-bold text-slate-900 dark:text-white">{selectedStaffDetail.department || 'Academic'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Campus Branch</span>
                                    <span className="font-bold text-slate-900 dark:text-white">{selectedStaffDetail.branchName || 'Accra Central'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Employment</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStaffDetail.employmentType || 'Full-Time'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Basic Salary</span>
                                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">GHS {Number(selectedStaffDetail.salaryGHS ?? (selectedStaffDetail as any).salary ?? 0).toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-[10px] text-slate-400">Assigned Academic Duties</h4>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                                    <div>
                                        <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">Assigned Classes</span>
                                        <div className="flex flex-wrap gap-1">
                                            {(Array.isArray(selectedStaffDetail.classesAssigned) ? selectedStaffDetail.classesAssigned : (Array.isArray((selectedStaffDetail as any).classes) ? (selectedStaffDetail as any).classes : [])).length > 0 ? (
                                                (Array.isArray(selectedStaffDetail.classesAssigned) ? selectedStaffDetail.classesAssigned : (Array.isArray((selectedStaffDetail as any).classes) ? (selectedStaffDetail as any).classes : [])).map((c: string, i: number) => (
                                                    <span key={i} className="bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-[11px] px-2.5 py-0.5 rounded-md font-bold">
                                                        {c}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-slate-400 italic">No classes assigned</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700">
                                        <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">Assigned Subjects</span>
                                        <div className="flex flex-wrap gap-1">
                                            {(Array.isArray(selectedStaffDetail.subjectsAssigned) ? selectedStaffDetail.subjectsAssigned : (Array.isArray((selectedStaffDetail as any).subjects) ? (selectedStaffDetail as any).subjects : [])).length > 0 ? (
                                                (Array.isArray(selectedStaffDetail.subjectsAssigned) ? selectedStaffDetail.subjectsAssigned : (Array.isArray((selectedStaffDetail as any).subjects) ? (selectedStaffDetail as any).subjects : [])).map((s: string, i: number) => (
                                                    <span key={i} className="bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] px-2.5 py-0.5 rounded-md font-medium">
                                                        {s}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-slate-400 italic">No subjects assigned</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-[10px] text-slate-400">Contact Channels</h4>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl flex items-center gap-2 border border-slate-100 dark:border-slate-800">
                                        <span className="font-mono text-slate-800 dark:text-slate-200">{selectedStaffDetail.phone || 'No phone'}</span>
                                    </div>
                                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl flex items-center gap-2 border border-slate-100 dark:border-slate-800 truncate">
                                        <span className="font-mono text-slate-800 dark:text-slate-200 truncate">{selectedStaffDetail.email || 'No email'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setSelectedStaffDetail(null)}
                                className="px-5 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition cursor-pointer"
                            >
                                Close Detailed Dossier
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

