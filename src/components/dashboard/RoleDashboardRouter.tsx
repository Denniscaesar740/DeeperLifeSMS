import React from 'react';
import { User, Branch, Student, AdmissionApplication, AssessmentRecord, FeeInvoice, AuditLogItem } from '../../types';
import { EduMasterDashboard } from './EduMasterDashboard';
import { TeacherDashboard } from './TeacherDashboard';
import { StudentDashboard } from './StudentDashboard';
import { AccountantDashboard } from './AccountantDashboard';
import { ParentPortalModule } from '../parents/ParentPortalModule';
import { HeadteacherDashboard } from './HeadteacherDashboard';
import { BranchAdminDashboard } from './BranchAdminDashboard';
import { CashierDashboard } from './CashierDashboard';
import { AdmissionsDashboard } from './AdmissionsDashboard';
import { AuditorDashboard } from './AuditorDashboard';

interface RoleDashboardRouterProps {
    currentUser: User;
    branches: Branch[];
    students: Student[];
    admissions: AdmissionApplication[];
    assessments: AssessmentRecord[];
    invoices: FeeInvoice[];
    auditLogs: AuditLogItem[];
    onNavigateTab: (tab: any) => void;
    onAddStudent: (s: Student) => void;
    onSaveAssessmentScore: (a: AssessmentRecord) => void;
    onRecordPayment: (id: string, amount: number, method: string) => void;
}

export function RoleDashboardRouter(props: RoleDashboardRouterProps) {
    const role = (props.currentUser.role || 'SUPER_ADMIN').toUpperCase();

    if (role === 'BRANCH_ADMIN') {
        return (
            <BranchAdminDashboard
                branches={props.branches}
                students={props.students}
                onNavigateTab={props.onNavigateTab}
            />
        );
    }

    if (role === 'HEADTEACHER') {
        return (
            <HeadteacherDashboard
                students={props.students}
                assessments={props.assessments}
                branches={props.branches}
                onNavigateTab={props.onNavigateTab}
            />
        );
    }

    if (role === 'TEACHER') {
        return (
            <TeacherDashboard
                students={props.students}
                assessments={props.assessments}
                onNavigateToScores={() => props.onNavigateTab('teachers')}
            />
        );
    }

    if (role === 'STUDENT') {
        return <StudentDashboard assessments={props.assessments} />;
    }

    if (role === 'PARENT') {
        return (
            <ParentPortalModule
                students={props.students}
                invoices={props.invoices}
                assessments={props.assessments}
                currentUser={props.currentUser}
                onProcessPayment={(invId: string, amount: number, channel: string) => props.onRecordPayment(invId, amount, channel)}
            />
        );
    }

    if (role === 'ACCOUNTANT') {
        return <AccountantDashboard invoices={props.invoices} />;
    }

    if (role === 'CASHIER') {
        return (
            <CashierDashboard
                invoices={props.invoices}
                onRecordPayment={props.onRecordPayment}
            />
        );
    }

    if (role === 'ADMISSIONS_OFFICER') {
        return (
            <AdmissionsDashboard
                admissions={props.admissions}
                onNavigateTab={props.onNavigateTab}
            />
        );
    }

    if (role === 'AUDITOR') {
        return (
            <AuditorDashboard
                auditLogs={props.auditLogs}
                onNavigateTab={props.onNavigateTab}
            />
        );
    }

    // Default for SUPER_ADMIN
    return (
        <EduMasterDashboard
            currentUser={props.currentUser}
            branches={props.branches}
            students={props.students}
            invoices={props.invoices}
            assessments={props.assessments}
            admissions={props.admissions}
            onQuickAction={(act: string) => props.onNavigateTab(act)}
        />
    );
}


