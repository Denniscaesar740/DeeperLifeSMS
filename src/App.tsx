import React, { useState } from 'react';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

// ─── Role-Specific Dashboard Components ─────────────────────
import { RoleDashboardRouter } from './components/dashboard/RoleDashboardRouter';
import { StudentDashboard, StudentSubTab } from './components/dashboard/StudentDashboard';
import { CashierDashboard } from './components/dashboard/CashierDashboard';
import { AccountantDashboard } from './components/dashboard/AccountantDashboard';
import { AdmissionsDashboard } from './components/dashboard/AdmissionsDashboard';
import { AuditorDashboard } from './components/dashboard/AuditorDashboard';

// ─── Module Components ──────────────────────────────────────
import { BranchManagement } from './components/branches/BranchManagement';
import { AdmissionsModule } from './components/admissions/AdmissionsModule';
import { StudentInformationSystem } from './components/students/StudentInformationSystem';
import { TeacherPortalModule } from './components/teachers/TeacherPortalModule';
import { AcademicsManagementModule } from './components/academics/AcademicsManagementModule';
import { ExaminationsAndReportCards } from './components/academics/ExaminationsAndReportCards';
import { FinanceAndFeesModule } from './components/finance/FinanceAndFeesModule';
import { StaffHrAndPayrollModule } from './components/hr/StaffHrAndPayrollModule';
import { ProcurementAndAccountingModule } from './components/procurement/ProcurementAndAccountingModule';
import { CommunicationCenterModule } from './components/communication/CommunicationCenterModule';
import { OperationsHub } from './components/operations/OperationsHub';
import { AuditLogsAndSettings } from './components/audit/AuditLogsAndSettings';
import { ParentPortalModule } from './components/parents/ParentPortalModule';

// ─── Role-Specific Page Components ──────────────────────────
import { TeacherMyStudentsPage } from './components/teachers/TeacherMyStudentsPage';
import { TeacherClassResourcesPage } from './components/teachers/TeacherClassResourcesPage';
import { TeacherMyTimetablePage } from './components/teachers/TeacherMyTimetablePage';
import { HeadteacherStudentBodyPage } from './components/headteacher/HeadteacherStudentBodyPage';
import { HeadteacherStaffOverviewPage } from './components/headteacher/HeadteacherStaffOverviewPage';
import { HeadteacherResultsPage } from './components/headteacher/HeadteacherResultsPage';
import { BranchAdminStudentRegisterPage } from './components/branches/BranchAdminStudentRegisterPage';
import { BranchAdminStaffPage } from './components/branches/BranchAdminStaffPage';
import { BranchAdminExamsPage } from './components/branches/BranchAdminExamsPage';
import { BranchAdminFinancePage } from './components/branches/BranchAdminFinancePage';
import { BranchAdminOperationsPage } from './components/branches/BranchAdminOperationsPage';
import { BranchAdminCommunicationPage } from './components/branches/BranchAdminCommunicationPage';
import { AdmissionsEnrolledStudentsPage } from './components/admissions/AdmissionsEnrolledStudentsPage';
import { AdmissionsOfficerDesk } from './components/admissions/AdmissionsOfficerDesk';
import { SuperAdminStaffDirectoryPage } from './components/admin/SuperAdminStaffDirectoryPage';
import { SuperAdminTimetablePage } from './components/admin/SuperAdminTimetablePage';
import { AdmissionPortal } from './components/admissions/portal/AdmissionPortal';
import { TeacherScoreEntryModule } from './components/teachers/TeacherScoreEntryModule';
import { TeacherCommunicationHub } from './components/teachers/TeacherCommunicationHub';
import { AuditorProcurementReview } from './components/audit/AuditorProcurementReview';
import { AuditorFinanceReview } from './components/audit/AuditorFinanceReview';
import { AuditorStudentRegister } from './components/audit/AuditorStudentRegister';
import { AuditorAcademicReview } from './components/audit/AuditorAcademicReview';
import { AccountantPayrollModule } from './components/hr/AccountantPayrollModule';
import { HeadteacherCommunicationPage } from './components/headteacher/HeadteacherCommunicationPage';
import { HeadteacherTimetablePage } from './components/headteacher/HeadteacherTimetablePage';
import { AdmissionsCommunicationPage } from './components/admissions/AdmissionsCommunicationPage';
import { AccountantCommunicationPage } from './components/hr/AccountantCommunicationPage';
import { BranchAdminCampusDetailsPage } from './components/branches/BranchAdminCampusDetailsPage';
import { BranchAdminTimetablePage } from './components/branches/BranchAdminTimetablePage';
import { BranchAdminAdmissionsPage } from './components/branches/BranchAdminAdmissionsPage';
import { AccountantFinanceModule } from './components/finance/AccountantFinanceModule';
import { AccountantProcurementModule } from './components/procurement/AccountantProcurementModule';
import { TeacherLeaveAndAttendancePage } from './components/teachers/TeacherLeaveAndAttendancePage';
import { HeadteacherLeaveAndAttendancePage } from './components/headteacher/HeadteacherLeaveAndAttendancePage';
import { BranchAdminLeaveAndAttendancePage } from './components/branches/BranchAdminLeaveAndAttendancePage';
import { SuperAdminLeaveAndAttendancePage } from './components/admin/SuperAdminLeaveAndAttendancePage';
import { StaffPersonalLeaveAndAttendancePage } from './components/hr/StaffPersonalLeaveAndAttendancePage';
import { ParentLeaveAndAttendancePage } from './components/parents/ParentLeaveAndAttendancePage';
import { StudentLeaveAndAttendancePage } from './components/students/StudentLeaveAndAttendancePage';

import { api } from './lib/api';
import { NotificationCenterModal } from './components/notifications/NotificationCenterModal';
import { LoginPage } from './components/auth/LoginPage';

import { User, Branch, Student, AdmissionApplication, AssessmentRecord, FeeInvoice, AuditLogItem } from './types';

const DEFAULT_SUPERADMIN_USER: User = {
    id: 'usr-admin-1',
    username: 'superadmin',
    fullName: 'System Administrator',
    email: 'superadmin@dlschools.edu.gh',
    role: 'SUPER_ADMIN',
    branchId: 'ALL',
    branchName: 'All Campuses',
    permissions: ['*'],
};

function loadLocal<T>(key: string, fallback: T): T {
    try {
        const item = localStorage.getItem(key);
        if (item) {
            const parsed = JSON.parse(item);
            if (parsed) return parsed as unknown as T;
        }
    } catch (e) { }
    return fallback;
}

function saveLocal(key: string, data: any) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) { }
}

const TAB_TO_PATH: Record<string, string> = {
    dashboard: 'dashboard',
    branches: 'branches',
    admissions: 'admissions',
    admission_portal: 'admissions',
    students: 'students',
    teachers: 'teachers',
    academics: 'academics',
    examinations: 'exams',
    finance: 'finance',
    hr_payroll: 'hr',
    procurement: 'procurement',
    communication: 'communication',
    operations: 'operations',
    audit_settings: 'audit',
    parents: 'parents',
};

const PATH_TO_TAB: Record<string, NavTab> = {
    '': 'dashboard',
    'dashboard': 'dashboard',
    'branches': 'branches',
    'admissions': 'admissions',
    'admission': 'admission_portal',
    'admission-portal': 'admission_portal',
    'admission_portal': 'admission_portal',
    'students': 'students',
    'teachers': 'teachers',
    'academics': 'examinations',
    'exams': 'examinations',
    'examinations': 'examinations',
    'timetable': 'timetable',
    'finance': 'finance',
    'hr': 'hr_payroll',
    'payroll': 'hr_payroll',
    'procurement': 'procurement',
    'communication': 'communication',
    'operations': 'operations',
    'audit': 'audit_settings',
    'parents': 'admission_portal',
};

function getCurrentRouteTab(): NavTab {
    try {
        const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();

        // If explicitly on root URL or login path, return default dashboard
        if (!path || path === 'login') {
            return 'dashboard';
        }

        if (PATH_TO_TAB[path]) {
            return PATH_TO_TAB[path];
        }

        // Migration fallback for legacy hash URLs (#admission_portal -> /admissions)
        const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
        if (hash && PATH_TO_TAB[hash]) {
            const mappedTab = PATH_TO_TAB[hash];
            const cleanPath = `/${TAB_TO_PATH[mappedTab] || hash}`;
            window.history.replaceState(null, '', cleanPath);
            return mappedTab;
        }

        const saved = localStorage.getItem('dl_active_tab');
        if (saved && PATH_TO_TAB[saved] && saved !== 'admission_portal') return saved as NavTab;
    } catch (e) { }
    return 'dashboard';
}

function getInitialBranch(): string {
    try {
        const saved = localStorage.getItem('dl_active_branch');
        if (saved) return saved;
    } catch (e) { }
    return 'ALL';
}

export function App() {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!localStorage.getItem('dl_access_token'));
    const [currentUser, setCurrentUser] = useState<User>(() => loadLocal<User>('dl_user_profile', DEFAULT_SUPERADMIN_USER));
    const [activeBranchId, setActiveBranchId] = useState<string>(getInitialBranch);
    const [activeTab, setActiveTabState] = useState<NavTab>(getCurrentRouteTab);
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => loadLocal<boolean>('dl_sidebar_collapsed', false));
    const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

    const toggleSidebarCollapse = () => {
        setIsSidebarCollapsed((prev) => {
            const next = !prev;
            saveLocal('dl_sidebar_collapsed', next);
            return next;
        });
    };

    const setActiveTab = (tab: NavTab) => {
        setActiveTabState(tab);
        try {
            localStorage.setItem('dl_active_tab', tab);
            const pathSegment = TAB_TO_PATH[tab] || tab;
            const targetUrl = `/${pathSegment}`;
            if (window.location.pathname !== targetUrl) {
                window.history.pushState({ tab }, '', targetUrl);
            }
        } catch (e) { }
    };

    const handleSelectBranch = (branchId: string) => {
        setActiveBranchId(branchId);
        try {
            localStorage.setItem('dl_active_branch', branchId);
        } catch (e) { }
    };

    React.useEffect(() => {
        const handlePopState = () => {
            const currentTab = getCurrentRouteTab();
            setActiveTabState(currentTab);
        };

        const handleAuthExpired = () => {
            setIsAuthenticated(false);
        };

        // Clean legacy hash if present in URL
        if (window.location.hash) {
            const hashVal = window.location.hash.replace(/^#\/?/, '').toLowerCase();
            const mappedTab = PATH_TO_TAB[hashVal] || hashVal;
            const cleanPath = `/${TAB_TO_PATH[mappedTab] || mappedTab}`;
            window.history.replaceState(null, '', cleanPath);
        }

        window.addEventListener('popstate', handlePopState);
        window.addEventListener('dl_auth_expired', handleAuthExpired);
        return () => {
            window.removeEventListener('popstate', handlePopState);
            window.removeEventListener('dl_auth_expired', handleAuthExpired);
        };
    }, []);

    // Live MongoDB synced state (Always fetched directly from Database API)
    const [branches, setBranches] = useState<Branch[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
    const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
    const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);


    // Initial Fetch from Database API
    React.useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const { api } = await import('./lib/api');

                // Always fetch public branch list for login/landing UI
                try {
                    const bRes = await api.branches.getAll();
                    if (Array.isArray(bRes?.branches)) setBranches(bRes.branches);
                } catch { }

                // Only fetch protected data if user is authenticated!
                if (!isAuthenticated) return;

                const [aRes, sRes, fRes, acRes, auRes] = await Promise.allSettled([
                    api.admissions.getAll(),
                    api.students.getAll(),
                    api.finance.getInvoices(),
                    api.academics.getAssessments(),
                    api.audit.getLogs(),
                ]);

                if (aRes.status === 'fulfilled' && Array.isArray(aRes.value?.applications)) setAdmissions(aRes.value.applications);
                if (sRes.status === 'fulfilled' && Array.isArray(sRes.value?.students)) setStudents(sRes.value.students);
                if (fRes.status === 'fulfilled' && Array.isArray(fRes.value?.invoices)) setInvoices(fRes.value.invoices);
                if (acRes.status === 'fulfilled' && Array.isArray(acRes.value?.assessments)) setAssessments(acRes.value.assessments);
                if (auRes.status === 'fulfilled' && Array.isArray(auRes.value?.logs)) setAuditLogs(auRes.value.logs);
            } catch (e) {
                console.log('[SMS App] Waiting for authentication or DB connection...');
            }
        };
        fetchInitialData();
    }, [isAuthenticated]);

    // ─── Auth & Navigation Handlers ─────────────────────────
    const handleLoginSuccess = (user: User) => {
        setCurrentUser(user);
        if (user.branchId && user.branchId !== 'ALL') setActiveBranchId(user.branchId);
        setIsAuthenticated(true);
        setActiveTab('dashboard');
    };

    const handleRoleChange = (role: string) => {
        setCurrentUser((prev) => {
            const isGlobalAdmin = role === 'SUPER_ADMIN' || role === 'AUDITOR';
            const newBranchId = isGlobalAdmin ? (prev.branchId || 'ALL') : (prev.branchId === 'ALL' || !prev.branchId ? 'br-accra' : prev.branchId);
            const newBranchName = !isGlobalAdmin
                ? (prev.branchName && prev.branchName !== 'All Campuses' ? prev.branchName : 'Accra Central Campus (Dansoman)')
                : (newBranchId === 'ALL' ? 'All Campuses' : prev.branchName);
            return {
                ...prev,
                role: role as any,
                branchId: newBranchId,
                branchName: newBranchName,
            };
        });
        setActiveTab('dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('dl_access_token');
        localStorage.removeItem('dl_user_profile');
        setIsAuthenticated(false);
    };

    // ─── State Mutation Handlers (Persisted to MongoDB Database API) ───
    const handleAddBranch = async (branch: Branch) => {
        setBranches((prev) => [branch, ...prev]);
        try {
            const res = await api.branches.create(branch);
            if (res?.branch) {
                const created = { ...branch, ...res.branch, id: res.branch._id || res.branch.id || branch.id };
                setBranches((prev) => prev.map((b) => (b.id === branch.id ? created : b)));
            }
        } catch (e) {
            console.error('[SMS API] Branch create failed:', e);
        }
    };

    const handleUpdateBranch = async (branch: Branch) => {
        setBranches((prev) => prev.map((b) => (b.id === branch.id ? branch : b)));
        try {
            await api.branches.update(branch.id, branch);
        } catch (e) {
            console.error('[SMS API] Branch update failed:', e);
        }
    };

    const handleAddStudent = async (student: Student) => {
        setStudents((prev) => [student, ...prev]);
        try {
            const res = await api.students.create({
                fullName: student.fullName,
                gender: student.gender,
                level: student.level,
                classStream: student.classStream,
                branchId: student.branchId,
                parentName: student.parentName,
                parentPhone: student.parentPhone,
                parentEmail: student.parentEmail,
                dateOfBirth: student.dateOfBirth,
                photoUrl: student.photoUrl,
            });
            if (res?.student) {
                const created = { ...student, ...res.student, id: res.student._id || res.student.id || student.id };
                setStudents((prev) => prev.map((s) => (s.id === student.id ? created : s)));
            }
        } catch (e) {
            console.error('[SMS API] Student create failed:', e);
        }
    };

    const handleUpdateStudent = async (student: Student) => {
        setStudents((prev) => prev.map((s) => (s.id === student.id ? student : s)));
        try {
            await api.students.update(student.id, student);
        } catch (e) {
            console.error('[SMS API] Student update failed:', e);
        }
    };

    const handleSaveAssessmentScore = async (record: AssessmentRecord) => {
        setAssessments((prev) => {
            const idx = prev.findIndex((a) => a.id === record.id);
            if (idx >= 0) { const next = [...prev]; next[idx] = record; return next; }
            return [record, ...prev];
        });
        try {
            await api.academics.saveScore(record);
        } catch (e) {
            console.error('[SMS API] Assessment score save failed:', e);
        }
    };

    const handleRecordPayment = async (invoiceId: string, amount: number, method: string) => {
        setInvoices((prev) =>
            prev.map((inv) => {
                if (inv.id === invoiceId || inv.invoiceNo === invoiceId) {
                    const newPaid = inv.paidAmountGHS + amount;
                    const newBal = Math.max(0, inv.billedAmountGHS - newPaid);
                    let newStatus: 'PAID' | 'PARTIAL' | 'OVERDUE' = 'PARTIAL';
                    if (newBal === 0) newStatus = 'PAID';
                    return { ...inv, paidAmountGHS: newPaid, balanceGHS: newBal, status: newStatus };
                }
                return inv;
            })
        );
        try {
            await api.finance.recordPayment(invoiceId, amount, method);
        } catch (e) {
            console.error('[SMS API] Payment recording failed:', e);
        }
    };

    const handleApproveApplication = async (id: string) => {
        const targetApp = admissions.find((a) => a.id === id || a.applicationNo === id || (a as any)._id === id);

        // Update application status locally immediately
        setAdmissions((prev) => prev.map((a) => (a.id === id || a.applicationNo === id || (a as any)._id === id ? { ...a, status: 'APPROVED' } : a)));

        // Extract student details for optimistic student record creation
        const admissionNo = targetApp?.applicationNo ? targetApp.applicationNo.replace(/^ADM-/, 'DLS-') : `DLS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const applicantName = targetApp?.applicantName || 'Admitted Student';
        const gender = targetApp?.gender || 'Male';
        const dateOfBirth = targetApp?.dateOfBirth || '2016-05-15';
        const level = targetApp?.intendedLevel || 'Primary 1';
        const branchId = targetApp?.branchId || (isBranchScoped ? currentUser.branchId : 'br-accra');
        const branchName = targetApp?.branchName || (isBranchScoped ? currentUser.branchName : 'Accra Central Campus (Dansoman)');
        const parentName = targetApp?.parentName || 'Parent';
        const parentPhone = targetApp?.parentPhone || '';
        const parentEmail = targetApp?.parentEmail || '';
        const photoUrl = targetApp?.photoUrl || '';

        const lvlLower = (level || '').toLowerCase();
        const initialFee = (lvlLower.includes('creche') || lvlLower.includes('nursery') || lvlLower.includes('kg'))
            ? 1600
            : (lvlLower.includes('jhs') || lvlLower.includes('junior high'))
                ? 2400
                : 1800;

        const optimisticStudent: Student = {
            id: `std-${Date.now()}`,
            admissionNo,
            fullName: applicantName,
            gender: gender as 'Male' | 'Female',
            dateOfBirth,
            age: 8,
            level: level as any,
            classStream: 'Gold Stream',
            branchId,
            branchName,
            photoUrl,
            status: 'ACTIVE',
            admissionDate: new Date().toISOString().split('T')[0],
            parentName,
            parentPhone,
            parentEmail,
            emergencyPhone: parentPhone,
            feesBilled: initialFee,
            feesPaid: 0,
            feesBalance: initialFee,
            attendancePercent: 100,
        };

        // Immediately add student to local student records state
        setStudents((prev) => {
            const exists = prev.some((s) => s.admissionNo === admissionNo || (s.fullName.toLowerCase() === applicantName.toLowerCase() && s.parentPhone === parentPhone));
            if (exists) return prev;
            return [optimisticStudent, ...prev];
        });

        try {
            const res = await api.admissions.approve(id, { applicantName, parentPhone });
            const resData = res as any;

            if (resData?.student) {
                const realStudent: Student = {
                    ...optimisticStudent,
                    id: resData.student._id?.toString() || resData.student.id || optimisticStudent.id,
                    admissionNo: resData.student.admissionNo || resData.admissionNo || optimisticStudent.admissionNo,
                    fullName: resData.student.fullName || optimisticStudent.fullName,
                    photoUrl: resData.student.photoUrl || optimisticStudent.photoUrl,
                    branchId: resData.student.branchId || optimisticStudent.branchId,
                    branchName: resData.student.branchName || optimisticStudent.branchName,
                };

                setStudents((prev) => prev.map((s) => (s.id === optimisticStudent.id || s.admissionNo === realStudent.admissionNo ? realStudent : s)));
            }
        } catch (e) {
            console.error('[SMS API] Application approval sync warning:', e);
        }
    };

    const handleRejectApplication = async (id: string, reason?: string) => {
        setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'REJECTED' } : a)));
        try {
            await api.admissions.reject(id, reason || 'Declined');
        } catch (e) {
            console.error('[SMS API] Application rejection failed:', e);
        }
    };

    const handleScheduleInterview = async (id: string, date: string) => {
        setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'INTERVIEW_SCHEDULED', interviewDate: date } : a)));
        try {
            await api.admissions.schedule(id, date);
        } catch (e) {
            console.error('[SMS API] Interview scheduling failed:', e);
        }
    };

    const handleSubmitNewApplication = async (app: AdmissionApplication) => {
        setAdmissions((prev) => [app, ...prev]);
        try {
            const res = await api.admissions.submit(app);
            if (res?.application) {
                const created = { ...app, ...res.application, id: res.application._id || res.application.id || app.id };
                setAdmissions((prev) => prev.map((a) => (a.id === app.id ? created : a)));
            }
        } catch (e) {
            console.error('[SMS API] Admission submission failed:', e);
        }
    };


    const nav = (tab: string) => setActiveTab(tab as NavTab);
    const currentRole = currentUser.role;

    // ═════════════════════════════════════════════════════════
    // STRICT BRANCH DATA SCOPING ENGINE
    // Scopes all view & mutation operations to the user's branch
    // when logged into any branch-specific role.
    // ═════════════════════════════════════════════════════════
    const isBranchScoped = currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'AUDITOR';
    const effectiveBranchId = isBranchScoped
        ? (currentUser.branchId && currentUser.branchId !== 'ALL' ? currentUser.branchId : 'br-accra')
        : activeBranchId;

    const scopedStudents = effectiveBranchId !== 'ALL'
        ? students.filter((s) => s.branchId === effectiveBranchId)
        : students;

    const scopedAdmissions = effectiveBranchId !== 'ALL'
        ? admissions.filter((a) => a.branchId === effectiveBranchId || (a as any).targetBranchId === effectiveBranchId)
        : admissions;

    const scopedInvoices = effectiveBranchId !== 'ALL'
        ? invoices.filter((i) => {
            if (i.branchId) return i.branchId === effectiveBranchId;
            const std = students.find((s) => s.id === i.studentId);
            return std ? std.branchId === effectiveBranchId : false;
        })
        : invoices;

    const scopedAssessments = effectiveBranchId !== 'ALL'
        ? assessments.filter((a) => {
            const std = students.find((s) => s.id === a.studentId);
            return std ? std.branchId === effectiveBranchId : true;
        })
        : assessments;

    const scopedBranches = isBranchScoped
        ? branches.filter((b) => b.id === effectiveBranchId || (b as any).code === effectiveBranchId)
        : (activeBranchId !== 'ALL' ? branches.filter((b) => b.id === activeBranchId || (b as any).code === activeBranchId) : branches);

    // Branch-Scoped Mutation Handlers (Enforces branch assignment on new creations)
    const handleAddStudentScoped = (student: Student) => {
        if (isBranchScoped && currentUser.branchId) {
            const userBranch = branches.find(b => b.id === currentUser.branchId);
            student.branchId = currentUser.branchId;
            student.branchName = currentUser.branchName || userBranch?.name || student.branchName;
        }
        handleAddStudent(student);
    };

    const handleSubmitNewApplicationScoped = (app: AdmissionApplication) => {
        if (isBranchScoped && currentUser.branchId) {
            const userBranch = branches.find(b => b.id === currentUser.branchId);
            app.branchId = currentUser.branchId;
            app.branchName = currentUser.branchName || userBranch?.name || app.branchName;
        }
        handleSubmitNewApplication(app);
    };

    // ═════════════════════════════════════════════════════════
    // ROLE-ISOLATED CONTENT RENDERERS
    // Each role has its OWN dedicated renderer with scoped datasets
    // ═════════════════════════════════════════════════════════

    /** SUPER ADMIN — Full system access */
    const renderSuperAdminContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={scopedAdmissions} assessments={scopedAssessments} invoices={scopedInvoices} auditLogs={auditLogs}
                        onNavigateTab={nav} onAddStudent={handleAddStudent}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
            case 'branches':
                return <BranchManagement branches={branches} onAddBranch={handleAddBranch} onUpdateBranch={handleUpdateBranch} currentUserRole={currentUser.role} />;
            case 'admissions':
                return (
                    <AdmissionsModule admissions={admissions} branches={branches}
                        onApproveApplication={handleApproveApplication} onRejectApplication={handleRejectApplication}
                        onScheduleInterview={handleScheduleInterview} onSubmitNewApplication={handleSubmitNewApplication} />
                );
            case 'students':
                return <StudentInformationSystem students={students} branches={branches} onAddStudent={handleAddStudent} onUpdateStudent={handleUpdateStudent} />;
            case 'teachers':
                return <SuperAdminStaffDirectoryPage branches={branches} />;
            case 'timetable':
                return <SuperAdminTimetablePage branches={branches} />;
            case 'examinations':
                return <AcademicsManagementModule students={students} assessments={assessments} onSaveAssessmentScore={handleSaveAssessmentScore} currentUser={currentUser} />;
            case 'finance':
                return <FinanceAndFeesModule invoices={invoices} branches={branches} onRecordPayment={handleRecordPayment} />;
            case 'hr_payroll':
                return <StaffHrAndPayrollModule />;
            case 'procurement':
                return <ProcurementAndAccountingModule />;
            case 'communication':
                return <CommunicationCenterModule />;
            case 'operations':
                return <OperationsHub />;
            case 'audit_settings':
                return <AuditLogsAndSettings auditLogs={auditLogs} />;
            case 'leave_attendance':
                return <SuperAdminLeaveAndAttendancePage currentUser={currentUser} branches={branches} students={students} />;
            case 'admission_portal':
                return <AdmissionPortal branches={branches} userRole={currentUser.role} />;
            default:
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={branches} students={students}
                        admissions={admissions} assessments={assessments} invoices={invoices} auditLogs={auditLogs}
                        onNavigateTab={nav} onAddStudent={handleAddStudent}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
        }
    };

    /** BRANCH ADMIN — Assigned campus only */
    const renderBranchAdminContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={scopedAdmissions} assessments={scopedAssessments} invoices={scopedInvoices} auditLogs={auditLogs}
                        onNavigateTab={nav} onAddStudent={handleAddStudentScoped}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
            case 'branches':
                return <BranchAdminCampusDetailsPage branches={scopedBranches} />;
            case 'admissions':
                // Branch Admin: oversight + schedule tests only.
                // Approve/Enroll is the Admissions Officer's duty.
                return (
                    <BranchAdminAdmissionsPage admissions={scopedAdmissions} branches={scopedBranches}
                        onScheduleInterview={handleScheduleInterview} />
                );
            case 'students':
                return <BranchAdminStudentRegisterPage students={scopedStudents} branches={scopedBranches} onAddStudent={handleAddStudentScoped} />;
            case 'teachers':
                return <BranchAdminStaffPage onNavigateTab={nav} />;
            case 'timetable':
                return <BranchAdminTimetablePage branches={scopedBranches} />;
            case 'examinations':
                return <BranchAdminExamsPage students={scopedStudents} assessments={scopedAssessments} />;
            case 'finance':
                // Branch admins view campus finances — they do NOT record payments.
                // Payment recording is exclusively the Cashier's role.
                return <BranchAdminFinancePage invoices={scopedInvoices} branches={scopedBranches} />;
            case 'communication':
                return <BranchAdminCommunicationPage branches={scopedBranches} />;
            case 'operations':
                return <BranchAdminOperationsPage />;
            case 'leave_attendance':
                return <BranchAdminLeaveAndAttendancePage currentUser={currentUser} branches={scopedBranches} students={scopedStudents} />;
            case 'admission_portal':
                return <AdmissionPortal branches={scopedBranches} userRole={currentUser.role} />;
            default:
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={scopedAdmissions} assessments={scopedAssessments} invoices={scopedInvoices} auditLogs={auditLogs}
                        onNavigateTab={nav} onAddStudent={handleAddStudentScoped}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
        }
    };

    /** HEADTEACHER — Academic supervision, no finance */
    const renderHeadteacherContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={scopedAdmissions} assessments={scopedAssessments} invoices={scopedInvoices} auditLogs={auditLogs}
                        onNavigateTab={nav} onAddStudent={handleAddStudentScoped}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
            case 'students':
                return <HeadteacherStudentBodyPage students={scopedStudents} branches={scopedBranches} />;
            case 'teachers':
                return <HeadteacherStaffOverviewPage />;
            case 'timetable':
                return <HeadteacherTimetablePage />;
            case 'examinations':
                return <HeadteacherResultsPage students={scopedStudents} assessments={scopedAssessments} />;
            case 'communication':
                return <HeadteacherCommunicationPage />;
            case 'leave_attendance':
                return <HeadteacherLeaveAndAttendancePage currentUser={currentUser} students={scopedStudents} />;
            default:
                // Headteacher default: strip invoices and audit logs — outside their scope.
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={scopedAdmissions} assessments={scopedAssessments} invoices={[]} auditLogs={[]}
                        onNavigateTab={nav} onAddStudent={handleAddStudentScoped}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
        }
    };

    /** TEACHER — Classroom, scores, communication */
    const renderTeacherContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={[]} assessments={scopedAssessments} invoices={[]} auditLogs={[]}
                        onNavigateTab={nav} onAddStudent={handleAddStudentScoped}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
            case 'students':
                return <TeacherMyStudentsPage students={scopedStudents} assessments={scopedAssessments} currentUser={currentUser} />;
            case 'teachers':
                return <TeacherClassResourcesPage currentUser={currentUser} />;
            case 'timetable':
                return <TeacherMyTimetablePage currentUser={currentUser} />;
            case 'examinations':
                return <TeacherScoreEntryModule students={scopedStudents} assessments={scopedAssessments} onSaveAssessmentScore={handleSaveAssessmentScore} currentUser={currentUser} />;
            case 'communication':
                return <TeacherCommunicationHub currentUser={currentUser} students={scopedStudents} />;
            case 'leave_attendance':
                return <TeacherLeaveAndAttendancePage currentUser={currentUser} students={scopedStudents} />;
            default:
                // Teacher default: strip invoices and admissions — outside their scope.
                return (
                    <RoleDashboardRouter currentUser={currentUser} branches={scopedBranches} students={scopedStudents}
                        admissions={[]} assessments={scopedAssessments} invoices={[]} auditLogs={[]}
                        onNavigateTab={nav} onAddStudent={handleAddStudentScoped}
                        onSaveAssessmentScore={handleSaveAssessmentScore} onRecordPayment={handleRecordPayment} />
                );
        }
    };

    /** ACCOUNTANT — Finance, payroll, procurement */
    const renderAccountantContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <AccountantDashboard invoices={scopedInvoices} />;
            case 'finance':
                return <AccountantFinanceModule invoices={scopedInvoices} branches={scopedBranches} onRecordPayment={handleRecordPayment} />;
            case 'hr_payroll':
                return <AccountantPayrollModule />;
            case 'procurement':
                return <AccountantProcurementModule />;
            case 'communication':
                return <AccountantCommunicationPage />;
            case 'leave_attendance':
                return <StaffPersonalLeaveAndAttendancePage currentUser={currentUser} />;
            default:
                return <AccountantDashboard invoices={scopedInvoices} />;
        }
    };

    /** CASHIER — Point-of-sale payment collection only */
    // Cashiers have ONE job: collect fees. ALL tabs resolve to the same
    // CashierDashboard (which IS their full scope of work). No sub-pages.
    const renderCashierContent = () => (
        <CashierDashboard invoices={scopedInvoices} onRecordPayment={handleRecordPayment} />
    );

    /** ADMISSIONS OFFICER — Applicant pipeline */
    const renderAdmissionsContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <AdmissionsDashboard admissions={scopedAdmissions} onNavigateTab={nav} />;
            case 'admissions':
                return (
                    <AdmissionsOfficerDesk admissions={scopedAdmissions} branches={scopedBranches}
                        onApproveApplication={handleApproveApplication} onRejectApplication={handleRejectApplication}
                        onScheduleInterview={handleScheduleInterview} onSubmitNewApplication={handleSubmitNewApplicationScoped} />
                );
            case 'students':
                return <AdmissionsEnrolledStudentsPage students={scopedStudents} branches={scopedBranches} />;
            case 'communication':
                return <AdmissionsCommunicationPage />;
            case 'leave_attendance':
                return <StaffPersonalLeaveAndAttendancePage currentUser={currentUser} />;
            case 'admission_portal':
                return <AdmissionPortal branches={scopedBranches} userRole={currentUser.role} />;
            default:
                return <AdmissionsDashboard admissions={scopedAdmissions} onNavigateTab={nav} />;
        }
    };

    /** PARENT — View children's progress and pay fees */
    const renderParentContent = () => {
        if (activeTab === 'leave_attendance') {
            return <ParentLeaveAndAttendancePage currentUser={currentUser} students={students} />;
        }

        // Map active sidebar tab → the correct internal sub-tab of ParentPortalModule
        const getParentSubTab = (): string => {
            if (activeTab === 'finance') return 'fees_payments';
            if (activeTab === 'communication') return 'staff_communication';
            if (activeTab === 'student_subjects') return 'academic_results';
            if (activeTab === 'student_timetable') return 'overview';        // class timetable shown in overview
            if (activeTab === 'student_assignments') return 'assignments_homework';
            if (activeTab === 'student_results') return 'academic_results';
            if (activeTab === 'student_reportcard') return 'academic_results';
            if (activeTab === 'student_attendance') return 'overview';       // attendance shown in overview
            if (activeTab === 'student_library') return 'announcements_events';
            if (activeTab === 'student_announcements') return 'announcements_events';
            if (activeTab === 'student_profile') return 'profile_account';
            return 'overview'; // default: dashboard
        };

        return (
            <ParentPortalModule
                students={students}
                invoices={invoices}
                assessments={assessments}
                currentUser={currentUser}
                onProcessPayment={handleRecordPayment}
                initialSubTab={getParentSubTab()}
            />
        );
    };

    /** STUDENT — Personal academic portal */
    const renderStudentContent = () => {
        if (activeTab === 'leave_attendance') {
            return <StudentLeaveAndAttendancePage studentInfo={students[0]} />;
        }
        const subTab = activeTab.startsWith('student_') ? activeTab.replace('student_', '') : 'overview';
        return <StudentDashboard assessments={assessments} activeTab={subTab as StudentSubTab} />;
    };

    /** AUDITOR — Read-only system review */
    const renderAuditorContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <AuditorDashboard auditLogs={auditLogs} onNavigateTab={nav} />;
            case 'finance':
                return <AuditorFinanceReview invoices={invoices} branches={branches} />;
            case 'examinations':
                return <AuditorAcademicReview students={students} assessments={assessments} />;
            case 'students':
                return <AuditorStudentRegister students={students} branches={branches} />;
            case 'procurement':
                return <AuditorProcurementReview />;
            case 'audit_settings':
                return <AuditLogsAndSettings auditLogs={auditLogs} />;
            case 'leave_attendance':
                return <SuperAdminLeaveAndAttendancePage currentUser={currentUser} branches={branches} students={students} />;
            default:
                return <AuditorDashboard auditLogs={auditLogs} onNavigateTab={nav} />;
        }
    };

    // ═════════════════════════════════════════════════════════
    // MAIN ROLE DISPATCHER
    // ═════════════════════════════════════════════════════════
    const renderRoleAwareTabContent = () => {
        switch (currentRole) {
            case 'SUPER_ADMIN': return renderSuperAdminContent();
            case 'BRANCH_ADMIN': return renderBranchAdminContent();
            case 'HEADTEACHER': return renderHeadteacherContent();
            case 'TEACHER': return renderTeacherContent();
            case 'ACCOUNTANT': return renderAccountantContent();
            case 'CASHIER': return renderCashierContent();
            case 'ADMISSIONS_OFFICER': return renderAdmissionsContent();
            case 'PARENT': return renderParentContent();
            case 'STUDENT': return renderStudentContent();
            case 'AUDITOR': return renderAuditorContent();
            default: return renderSuperAdminContent();
        }
    };

    if (!isAuthenticated) {
        const path = typeof window !== 'undefined' ? window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() : '';
        const hash = typeof window !== 'undefined' ? window.location.hash.replace(/^#\/?/, '').toLowerCase() : '';

        // Admission portal is rendered ONLY if path or hash explicitly specifies admissions
        const isAdmissionPortalRoute = (path !== '' && path !== 'login') && (
            ['admissions', 'admission', 'admission-portal', 'admission_portal', 'portal'].includes(path) ||
            ['admissions', 'admission', 'admission-portal', 'admission_portal', 'portal'].includes(hash)
        );

        if (isAdmissionPortalRoute) {
            return <AdmissionPortal branches={branches} />;
        }
        return <LoginPage onLoginSuccess={handleLoginSuccess} />;
    }

    return (
        <div className={`flex h-screen bg-slate-100 dark:bg-slate-950 font-sans overflow-hidden ${isDarkMode ? 'dark' : ''}`}>
            {/* Main Navigation Sidebar */}
            <Sidebar
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isCollapsed={isSidebarCollapsed}
                onToggleCollapse={toggleSidebarCollapse}
                userRole={currentUser.role}
            />

            {/* Main Application Container */}
            <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                <Header
                    currentUser={currentUser}
                    branches={branches}
                    activeBranchId={activeBranchId}
                    onSelectBranch={handleSelectBranch}
                    onRoleChange={handleRoleChange}
                    onLogout={handleLogout}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onToggleSidebar={() => {
                        if (window.innerWidth >= 1024) {
                            toggleSidebarCollapse();
                        } else {
                            setIsSidebarOpen(!isSidebarOpen);
                        }
                    }}
                    onOpenNotifications={() => setIsNotificationOpen(true)}
                    isDarkMode={isDarkMode}
                    onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                />

                <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5 w-full mx-auto space-y-4 max-w-[1600px]">
                    {renderRoleAwareTabContent()}
                </main>
            </div>

            <NotificationCenterModal
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
            />
        </div>
    );
}

export default App;
