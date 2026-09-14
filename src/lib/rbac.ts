import { RoleType } from '../types';

/**
 * Institutional Role-Based Access Control (RBAC) Specification Engine
 * Enforces permissions, tab visibility, access levels, and security restrictions for all 10 DL Schools User Roles:
 * 1. Super Administrator
 * 2. Branch Administrator (Mrs. Grace Kamau)
 * 3. Headteacher
 * 4. Teacher (Mr. Boakye)
 * 5. Accountant
 * 6. Cashier
 * 7. Admissions Officer
 * 8. Parent Portal (Mr. Owusu)
 * 9. Student Portal (Ezekiel)
 * 10. System Auditor
 */

export interface RoleDefinition {
    role: RoleType;
    title: string;
    accessLevel: string;
    allowedTabs: string[];
    dashboardName: string;
    capabilities: string[];
    restrictions: string[];
}

export const ROLE_ACCESS_DEFINITIONS: Record<string, RoleDefinition> = {
    SUPER_ADMIN: {
        role: 'SUPER_ADMIN',
        title: 'Super Administrator',
        accessLevel: 'Full System Access (All Branches)',
        allowedTabs: [
            'dashboard', 'branches', 'admissions', 'students',
            'teachers', 'examinations', 'timetable', 'finance', 'hr_payroll',
            'procurement', 'communication', 'operations', 'audit_settings',
            'student_subjects', 'student_timetable', 'student_assignments',
            'student_results', 'student_reportcard', 'student_attendance',
            'student_library', 'student_announcements', 'student_profile'
        ],
        dashboardName: 'Global EduMaster Executive Dashboard',
        capabilities: [
            'View Global Dashboard & System Statistics',
            'View All Branch Analytics',
            'User Management (Create, Edit, Delete, Suspend, Reset Passwords, Assign Roles, Manage Permissions)',
            'Branch Management (Create, Edit, Delete, Activate/Deactivate, Transfer Students/Staff)',
            'Academic Management (Years, Terms, Classes, Subjects, Timetables, Curriculum, Promotions)',
            'Student Management (Create, Edit, Delete, Transfer, Archive, View All Students)',
            'Parent Management (View, Create, Edit, Link Parents)',
            'Staff Management (All Staff Records, Leave, Promotions, Transfers, Contracts)',
            'Full Admissions Access',
            'Finance (Fees, Payments, Expenses, Payroll, Refunds, Discounts, Scholarships)',
            'All Reports (Financial, Academic, Audit Reports)',
            'Entire System Settings & Multi-Branch Configurations'
        ],
        restrictions: []
    },
    BRANCH_ADMIN: {
        role: 'BRANCH_ADMIN',
        title: 'Branch Administrator (Mrs. Grace Kamau)',
        accessLevel: 'Assigned Branch Only',
        allowedTabs: [
            'dashboard', 'branches', 'admissions', 'students',
            'teachers', 'examinations', 'timetable', 'finance', 'communication', 'operations',
            'student_subjects', 'student_timetable', 'student_assignments',
            'student_results', 'student_reportcard', 'student_attendance',
            'student_library', 'student_announcements', 'student_profile'
        ],
        dashboardName: 'Branch Operations Dashboard',
        capabilities: [
            'View Branch Dashboard & Local Analytics',
            'Student Management (View, Register, Edit, Transfer Within Branch)',
            'Staff Management (View Branch Staff, Create Branch Staff, Assign Teachers)',
            'Admissions (Review Applications, Approve Admissions, Reject Applications)',
            'Academic (Manage Classes, Subjects, Timetable, Attendance, Results Approval)',
            'Finance (View Payments, View Fees, View Financial Reports)',
            'Communication (Branch Announcements & Comms)',
            'Reports (Branch Specific Reports)'
        ],
        restrictions: [
            'Cannot access other campus branches outside assigned branch',
            'Cannot modify global system settings',
            'Cannot manage Super Admin accounts'
        ]
    },
    HEADTEACHER: {
        role: 'HEADTEACHER',
        title: 'Headteacher',
        accessLevel: 'Academic Management',
        allowedTabs: [
            'dashboard', 'students', 'teachers',
            'examinations', 'timetable', 'communication',
            'student_subjects', 'student_timetable', 'student_assignments',
            'student_results', 'student_reportcard', 'student_attendance',
            'student_library', 'student_announcements', 'student_profile'
        ],
        dashboardName: 'School Academic Supervision Dashboard',
        capabilities: [
            'View School Dashboard',
            'Students (View Students, View Student Profiles)',
            'Teachers (View Teachers, Assign Teachers)',
            'Academics (Classes, Subjects, Timetable, Attendance, Approve Results, Publish Report Cards, Student Promotion)',
            'Discipline (Student Discipline & Conduct)',
            'Reports (Academic & Curriculum Performance Reports)'
        ],
        restrictions: [
            'Cannot edit fee payments or financial ledger',
            'Cannot access HR payroll records',
            'Cannot create or manage system user credentials'
        ]
    },
    TEACHER: {
        role: 'TEACHER',
        title: 'Teacher (Mr. Boakye)',
        accessLevel: 'Assigned Classes & Subjects Only',
        allowedTabs: [
            'dashboard', 'students', 'teachers',
            'examinations', 'timetable', 'communication',
            'student_subjects', 'student_timetable', 'student_assignments',
            'student_results', 'student_reportcard', 'student_attendance',
            'student_library', 'student_announcements', 'student_profile'
        ],
        dashboardName: 'Teacher Portal Dashboard',
        capabilities: [
            'View Teacher Dashboard & Class Schedule',
            'Students (View Assigned Students & Profiles)',
            'Attendance (Mark Daily Class Attendance, Edit Same-Day Attendance)',
            'Assessments (Enter Continuous Assessment, Enter Exam Scores, View Subject Results)',
            'Learning (Upload Lesson Notes, Upload Assignments, Grade Assignments, Upload Learning Materials)',
            'Reports (View Class Performance Analytics)',
            'Communication (Message Parents, Issue Class Announcements)'
        ],
        restrictions: [
            'Cannot view or edit other teachers\' assigned classes',
            'Cannot edit school fee records',
            'Cannot publish final terminal report cards',
            'Cannot manage student admissions'
        ]
    },
    ACCOUNTANT: {
        role: 'ACCOUNTANT',
        title: 'Accountant',
        accessLevel: 'Financial Management',
        allowedTabs: [
            'dashboard', 'finance', 'hr_payroll', 'procurement',
            'communication', 'operations'
        ],
        dashboardName: 'Finance Control Dashboard',
        capabilities: [
            'View Finance Dashboard & Financial Analytics',
            'Fees (Create Fee Structure, Edit Fee Structure)',
            'Payments (View Payments, Verify Payments, Record Off-line Payments)',
            'Finance (Expenses, Income, Refunds, Scholarships, Discounts)',
            'Reports (Financial Reports, Outstanding Fees, Revenue Reports)',
            'Payroll (GRA PAYE & SSNIT Payroll Processing)'
        ],
        restrictions: [
            'Cannot edit student academic scores or grades',
            'Cannot assign or manage teachers',
            'Cannot approve student admissions'
        ]
    },
    CASHIER: {
        role: 'CASHIER',
        title: 'Cashier',
        accessLevel: 'Payment Collection',
        allowedTabs: [
            'dashboard', 'finance'
        ],
        dashboardName: 'Front Desk Cashier Till',
        capabilities: [
            'View Cashier Dashboard & POS Till Summary',
            'Student Fees (Search Student, View Outstanding Balance)',
            'Payments (Receive Fee Payments, Print Receipts, Reprint Receipts)',
            'Daily Operations (Daily Cash Till Report, Daily Collections Log)'
        ],
        restrictions: [
            'Cannot change fee structures or pricing',
            'Cannot refund fee payments',
            'Cannot edit official financial reports',
            'Cannot edit student personal information'
        ]
    },
    ADMISSIONS_OFFICER: {
        role: 'ADMISSIONS_OFFICER',
        title: 'Admissions Officer',
        accessLevel: 'Admissions Only',
        allowedTabs: [
            'dashboard', 'admissions', 'students', 'communication'
        ],
        dashboardName: 'Admissions Pipeline Dashboard',
        capabilities: [
            'View Admissions Dashboard',
            'Applicants (View Applicants, Verify Supporting Documents, Schedule Interviews, Schedule Entrance Exams)',
            'Admissions (Accept Applicants, Reject Applicants, Waitlist Applicants, Generate Admission Letters)',
            'Reports (Admissions & Enrollment Funnel Reports)'
        ],
        restrictions: [
            'Cannot edit existing student academic records',
            'Cannot process fee payments or financial receipts',
            'Cannot publish terminal results'
        ]
    },
    PARENT: {
        role: 'PARENT',
        title: 'Parent Portal (Mr. Owusu)',
        accessLevel: 'Linked Children Only',
        allowedTabs: [
            'dashboard', 'finance', 'communication',
            'student_subjects', 'student_timetable', 'student_assignments',
            'student_results', 'student_reportcard', 'student_attendance',
            'student_library', 'student_announcements', 'student_profile'
        ],
        dashboardName: 'Parent Guardian Portal',
        capabilities: [
            'View Parent Dashboard',
            'Children (View Linked Child Profile & Health Notes)',
            'Attendance (View Attendance Record & Absence Logs)',
            'Academics (View Published Academic Results, Download Official Report Cards, View Assignments)',
            'Finance (View Billed Fees, View Outstanding Balance, Make Online Mobile Money Payment, Download Receipts)',
            'Communication (Receive School Broadcast Announcements, Message Form Teacher, Request Meeting)',
            'Other (View Class Timetable, View Academic Calendar, Apply for Student Absence Leave)'
        ],
        restrictions: [
            'Cannot edit student scores or grades',
            'Cannot access teacher marksheets or exam score entry',
            'Cannot view another parent\'s child records',
            'Cannot edit attendance logs',
            'Cannot alter fee billing records'
        ]
    },
    STUDENT: {
        role: 'STUDENT',
        title: 'Student Portal (Ezekiel)',
        accessLevel: 'Own Records Only',
        allowedTabs: [
            'dashboard', 'communication',
            'student_subjects', 'student_timetable', 'student_assignments',
            'student_results', 'student_reportcard', 'student_attendance',
            'student_library', 'student_announcements', 'student_profile'
        ],
        dashboardName: 'Student Portal Dashboard',
        capabilities: [
            'View Student Dashboard',
            'Academics (View Registered Subjects, View Timetable, View Assessment Scores, Download Report Card)',
            'Learning (View Lesson Notes, Download Learning Materials, Submit Homework Assignments, Take Online Quizzes)',
            'Attendance (View Personal Attendance Record)',
            'Library (View Borrowed Books & Due Dates)',
            'Communication (View School Broadcast Announcements, View School Calendar)',
            'Profile (View Personal Information)'
        ],
        restrictions: [
            'Cannot edit academic scores or grades',
            'Cannot edit attendance records',
            'Cannot view other students\' profiles or results',
            'Cannot access financial or fee records'
        ]
    },

    AUDITOR: {
        role: 'AUDITOR',
        title: 'System Auditor',
        accessLevel: 'Read-Only Access',
        allowedTabs: [
            'dashboard', 'finance', 'examinations', 'students', 'procurement', 'audit_settings'
        ],
        dashboardName: 'System Auditor Control Panel',
        capabilities: [
            'View Audit Dashboard',
            'Financial Records (View Payments, Receipts, Expenses, Refunds)',
            'Academic Records (View Terminal Results, Attendance Registers)',
            'User Activity (View Login History, User Activity Logs, Audit Logs)',
            'Reports (Export Audit Reports, Compliance Reports)',
            'Security (Review System Logs, Review Permission Changes)'
        ],
        restrictions: [
            'Cannot create any records (Read-Only Lock)',
            'Cannot edit existing records',
            'Cannot delete records',
            'Cannot approve financial or academic transactions',
            'Cannot reset user passwords'
        ]
    }
};

/**
 * Check if a specific navigation tab is permitted for a user role.
 */
export function isTabAllowedForRole(tabId: string, role?: string): boolean {
    const uRole = (role || 'SUPER_ADMIN').toUpperCase();
    if (uRole === 'SUPER_ADMIN') return true;

    const roleDef = ROLE_ACCESS_DEFINITIONS[uRole];
    if (roleDef) {
        return roleDef.allowedTabs.includes(tabId);
    }
    return ['dashboard'].includes(tabId);
}

/** User Management Capabilities (Create, Edit, Delete, Suspend, Reset Passwords) */
export function canManageUsers(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return uRole === 'SUPER_ADMIN';
}

/** Modify Entire System Settings & Multi-Branch Configurations */
export function canModifySystemSettings(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return uRole === 'SUPER_ADMIN';
}

/** Access Other Campus Branches Outside Assigned Branch */
export function canAccessOtherBranches(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return uRole === 'SUPER_ADMIN' || uRole === 'AUDITOR';
}

/** Admission Approvals & Rejections */
export function canApproveAdmissions(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'BRANCH_ADMIN', 'ADMISSIONS_OFFICER'].includes(uRole);
}

/** Academic Results Approval */
export function canApproveResults(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'BRANCH_ADMIN', 'HEADTEACHER'].includes(uRole);
}

/** Publish Terminal Report Cards */
export function canPublishResults(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'HEADTEACHER'].includes(uRole);
}

/** Enter / Edit Continuous Assessment & Exam Scores */
export function canEditScores(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'HEADTEACHER', 'TEACHER', 'CLASS_TEACHER', 'SUBJECT_TEACHER'].includes(uRole);
}

/** Fee Structure Configuration (Create / Edit Fee Items) */
export function canEditFeeStructure(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'ACCOUNTANT'].includes(uRole);
}

/** Payment Processing & Receipt Generation */
export function canProcessPayments(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'PARENT'].includes(uRole);
}

/** Refund Fee Payments */
export function canRefundPayments(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'ACCOUNTANT'].includes(uRole);
}

/** Payroll Processing (GRA PAYE & SSNIT) */
export function canProcessPayroll(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return ['SUPER_ADMIN', 'ACCOUNTANT', 'HR_MANAGER'].includes(uRole);
}

/** System Auditor Read-Only Lock (No mutation allowed) */
export function isReadOnlyRole(role?: string): boolean {
    const uRole = (role || '').toUpperCase();
    return uRole === 'AUDITOR';
}

