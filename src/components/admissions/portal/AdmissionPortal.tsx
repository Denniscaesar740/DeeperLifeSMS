import React, { useState } from 'react';
import { Branch } from '../../../types';

// ─── Portal Sub-Screens ─────────────────────────────────
import { AdmissionPortalLanding } from './AdmissionPortalLanding';
import { ParentRegistration } from './ParentRegistration';
import { ParentLogin } from './ParentLogin';
import { ApplicationForm } from './ApplicationForm';
import { ParentDashboard, PaymentScreen, ApplicationTracking, StatusChecker, OnlineAcceptance } from './ParentScreens';
import { PortalSuperAdminDashboard, PortalOfficerDashboard } from './AdminScreens';
import { BranchManagementPanel, ClassManagementPanel, EnrollmentScreen, ExportPanel } from './ManagementScreens';

type PortalScreen =
    | 'landing'
    | 'register'
    | 'login'
    | 'parent_dashboard'
    | 'application_form'
    | 'payment'
    | 'tracking'
    | 'status_check'
    | 'acceptance'
    | 'enrollment'
    | 'admin_dashboard'
    | 'officer_dashboard'
    | 'branch_management'
    | 'class_management'
    | 'export';

interface AdmissionPortalProps {
    branches: Branch[];
    userRole?: string;
}

export function AdmissionPortal({ branches, userRole }: AdmissionPortalProps) {
    const [screen, setScreen] = useState<PortalScreen>('landing');

    // Determine initial screen based on user role (when launched from admin context)
    const go = (s: PortalScreen) => setScreen(s);

    switch (screen) {
        case 'landing':
            return (
                <AdmissionPortalLanding
                    branches={branches}
                    onStartApplication={() => go('register')}
                    onLogin={() => go('login')}
                    onCheckStatus={() => go('status_check')}
                />
            );

        case 'login':
            return (
                <ParentLogin
                    onLoginSuccess={() => go('parent_dashboard')}
                    onGoToRegister={() => go('register')}
                    onGoToStatusCheck={() => go('status_check')}
                    onBack={() => go('landing')}
                />
            );

        case 'register':
            return (
                <ParentRegistration
                    branches={branches}
                    onRegisterSuccess={() => go('application_form')}
                    onGoToLogin={() => go('login')}
                    onBack={() => go('landing')}
                />
            );

        case 'application_form':
            return (
                <ApplicationForm
                    branches={branches}
                    onSubmit={() => go('payment')}
                    onBack={() => go('parent_dashboard')}
                />
            );

        case 'payment':
            return (
                <PaymentScreen
                    onBack={() => go('parent_dashboard')}
                    onPaymentComplete={() => go('parent_dashboard')}
                />
            );

        case 'parent_dashboard':
            return (
                <ParentDashboard
                    onStartNewApp={() => go('application_form')}
                    onPayment={() => go('payment')}
                    onTrack={() => go('tracking')}
                    onAcceptAdmission={() => go('acceptance')}
                    onLogout={() => go('landing')}
                />
            );

        case 'tracking':
            return <ApplicationTracking onBack={() => go('parent_dashboard')} />;

        case 'status_check':
            return <StatusChecker onBack={() => go('landing')} />;

        case 'acceptance':
            return <OnlineAcceptance onBack={() => go('parent_dashboard')} onComplete={() => go('parent_dashboard')} />;

        case 'enrollment':
            return <EnrollmentScreen onBack={() => go('admin_dashboard')} onComplete={() => go('admin_dashboard')} />;

        case 'admin_dashboard':
            return <PortalSuperAdminDashboard />;

        case 'officer_dashboard':
            return <PortalOfficerDashboard />;

        case 'branch_management':
            return <BranchManagementPanel />;

        case 'class_management':
            return <ClassManagementPanel />;

        case 'export':
            return <ExportPanel />;

        default:
            return (
                <AdmissionPortalLanding
                    branches={branches}
                    onStartApplication={() => go('register')}
                    onLogin={() => go('parent_dashboard')}
                    onCheckStatus={() => go('status_check')}
                />
            );
    }
}

export default AdmissionPortal;
