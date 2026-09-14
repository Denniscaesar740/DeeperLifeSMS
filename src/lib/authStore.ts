import { User, RoleType } from '../types';

const DEMO_USERS: Record<RoleType, User> = {
    SUPER_ADMIN: {
        id: 'usr-super',
        username: 'superadmin',
        email: 'superadmin@dlschools.edu.gh',
        fullName: 'Dr. W. F. Kumuyi / Head Office Admin',
        role: 'SUPER_ADMIN',
        branchId: 'ALL',
        branchName: 'Head Office (All Campuses)',
        phone: '+233 24 000 0000',

        permissions: ['ALL_PERMISSIONS', 'MANAGE_BRANCHES', 'MANAGE_USERS', 'VIEW_AUDIT_LOGS', 'MANAGE_FINANCE', 'APPROVE_RESULTS'],
    },
    HEAD_OFFICE_ADMIN: {
        id: 'usr-ho',
        username: 'nationaladmin',
        email: 'national@dlschools.edu.gh',
        fullName: 'Pastor Edward Duodu',
        role: 'HEAD_OFFICE_ADMIN',
        branchId: 'ALL',
        branchName: 'Head Office (National)',
        permissions: ['VIEW_BRANCHES', 'VIEW_FINANCE', 'MANAGE_USERS', 'APPROVE_RESULTS'],
    },
    BRANCH_ADMIN: {
        id: 'usr-bradmin',
        username: 'accraadmin',
        email: 'accra.admin@dlschools.edu.gh',
        fullName: 'Mrs. Grace Kamau',
        role: 'BRANCH_ADMIN',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',

        permissions: ['VIEW_BRANCH', 'MANAGE_STUDENTS', 'MANAGE_STAFF', 'APPROVE_RESULTS', 'VIEW_FINANCE'],
    },
    HEADTEACHER: {
        id: 'usr-head',
        username: 'headteacher',
        email: 'headteacher@dlschools.edu.gh',
        fullName: 'Mrs. Grace Kamau',
        role: 'HEADTEACHER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['APPROVE_RESULTS', 'MANAGE_STUDENTS', 'VIEW_ACADEMICS'],
    },
    TEACHER: {
        id: 'usr-teacher',
        username: 'fboakye',
        email: 'f.boakye@dlschools.edu.gh',
        fullName: 'Mr. Francis Boakye',
        role: 'TEACHER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',

        permissions: ['MARK_ATTENDANCE', 'ENTER_SCORES', 'CREATE_ASSIGNMENT'],
    },
    CLASS_TEACHER: {
        id: 'usr-classteacher',
        username: 'dadjei',
        email: 'd.adjei@dlschools.edu.gh',
        fullName: 'Mrs. Deborah Adjei',
        role: 'CLASS_TEACHER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MARK_ATTENDANCE', 'ENTER_SCORES', 'CLASS_REMARKS'],
    },
    SUBJECT_TEACHER: {
        id: 'usr-subteacher',
        username: 'subteacher',
        email: 'subteacher@dlschools.edu.gh',
        fullName: 'Mr. Kweku Mensah',
        role: 'SUBJECT_TEACHER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['ENTER_SCORES'],
    },
    ACCOUNTANT: {
        id: 'usr-accountant',
        username: 'accountant',
        email: 'accountant@dlschools.edu.gh',
        fullName: 'Mr. Solomon Addo',
        role: 'ACCOUNTANT',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_FINANCE', 'ISSUE_INVOICE', 'COLLECT_PAYMENT', 'APPROVE_REFUND'],
    },
    CASHIER: {
        id: 'usr-cashier',
        username: 'cashier',
        email: 'cashier@dlschools.edu.gh',
        fullName: 'Ms. Patience Owusu',
        role: 'CASHIER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['COLLECT_PAYMENT', 'ISSUE_RECEIPT'],
    },
    ADMISSIONS_OFFICER: {
        id: 'usr-admissions',
        username: 'admissions',
        email: 'admissions@dlschools.edu.gh',
        fullName: 'Mrs. Evelyn Boateng',
        role: 'ADMISSIONS_OFFICER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_ADMISSIONS', 'ENROLL_STUDENT'],
    },
    HR_MANAGER: {
        id: 'usr-hr',
        username: 'hrmanager',
        email: 'hr@dlschools.edu.gh',
        fullName: 'Mr. Daniel Tachie',
        role: 'HR_MANAGER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_STAFF', 'PROCESS_PAYROLL'],
    },
    LIBRARIAN: {
        id: 'usr-lib',
        username: 'librarian',
        email: 'library@dlschools.edu.gh',
        fullName: 'Mrs. Janet Quaye',
        role: 'LIBRARIAN',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_LIBRARY'],
    },
    STOREKEEPER: {
        id: 'usr-store',
        username: 'storekeeper',
        email: 'store@dlschools.edu.gh',
        fullName: 'Mr. Isaac Kwarteng',
        role: 'STOREKEEPER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_INVENTORY'],
    },
    TRANSPORT_MANAGER: {
        id: 'usr-trans',
        username: 'transport',
        email: 'transport@dlschools.edu.gh',
        fullName: 'Mr. Kwame Mensah',
        role: 'TRANSPORT_MANAGER',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_TRANSPORT'],
    },
    HOSTEL_ADMIN: {
        id: 'usr-hostel',
        username: 'hostel',
        email: 'hostel@dlschools.edu.gh',
        fullName: 'Mrs. Mary Osei',
        role: 'HOSTEL_ADMIN',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_HOSTEL'],
    },
    SCHOOL_NURSE: {
        id: 'usr-nurse',
        username: 'nurse',
        email: 'nurse@dlschools.edu.gh',
        fullName: 'Sister Beatrice Amoah',
        role: 'SCHOOL_NURSE',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['MANAGE_CLINIC'],
    },
    PARENT: {
        id: 'usr-parent',
        username: 'parent2026',
        email: 'parent.owusu@gmail.com',
        fullName: 'Mr. & Mrs. Owusu (Parent)',
        role: 'PARENT',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['VIEW_CHILD_REPORTS', 'PAY_FEES', 'VIEW_ASSIGNMENTS'],
    },
    STUDENT: {
        id: 'usr-student',
        username: 'std1001',
        email: 'ezekiel.owusu@student.dlschools.edu.gh',
        fullName: 'Ezekiel Amankwah Owusu (Student)',
        role: 'STUDENT',
        branchId: 'br-accra',
        branchName: 'Accra Central Campus (Dansoman)',
        permissions: ['VIEW_STUDENT_PORTAL', 'SUBMIT_ASSIGNMENT'],
    },
    AUDITOR: {
        id: 'usr-auditor',
        username: 'auditor',
        email: 'audit@dlschools.edu.gh',
        fullName: 'Elder Richard Baah',
        role: 'AUDITOR',
        branchId: 'ALL',
        branchName: 'Head Office (Auditor)',
        permissions: ['VIEW_AUDIT_LOGS', 'VIEW_FINANCE'],
    }
};

export class AuthStore {
    private static currentUser: User = DEMO_USERS.BRANCH_ADMIN;

    static getCurrentUser(): User {
        return this.currentUser;
    }

    static switchRole(role: RoleType): User {
        if (DEMO_USERS[role]) {
            this.currentUser = DEMO_USERS[role];
        }
        return this.currentUser;
    }

    static hasPermission(permission: string): boolean {
        if (this.currentUser.role === 'SUPER_ADMIN') return true;
        return this.currentUser.permissions.includes(permission) || this.currentUser.permissions.includes('ALL_PERMISSIONS');
    }

    static switchBranch(branchId: string, branchName: string): User {
        this.currentUser = {
            ...this.currentUser,
            branchId,
            branchName,
        };
        return this.currentUser;
    }

    static updateAvatar(avatarUrl: string): User {
        this.currentUser = {
            ...this.currentUser,
            avatarUrl,
        };
        return this.currentUser;
    }
}
