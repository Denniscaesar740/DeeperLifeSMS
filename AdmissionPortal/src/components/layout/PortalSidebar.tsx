import React from 'react';
import { 
    LayoutDashboard, 
    FileText, 
    Bell, 
    User, 
    PlusCircle, 
    Search, 
    CheckCircle2, 
    LogOut,
    GraduationCap,
    ChevronRight,
    Shield
} from 'lucide-react';
import { ParentUser } from '../../types';

export type SidebarTab = 'overview' | 'applications' | 'notifications' | 'profile';

interface PortalSidebarProps {
    activeTab: SidebarTab;
    setActiveTab: (tab: SidebarTab) => void;
    parent: ParentUser;
    onStartNewApplication: () => void;
    onTrackApplication: () => void;
    onCheckStatus: () => void;
    onLogout: () => void;
    onAdminLogin?: () => void;
}

export const PortalSidebar: React.FC<PortalSidebarProps> = ({
    activeTab,
    setActiveTab,
    parent,
    onStartNewApplication,
    onTrackApplication,
    onCheckStatus,
    onLogout,
    onAdminLogin
}) => {
    const navItems = [
        { id: 'overview' as SidebarTab, label: 'Dashboard', icon: LayoutDashboard },
        { id: 'applications' as SidebarTab, label: 'My Applications', icon: FileText },
        { id: 'notifications' as SidebarTab, label: 'Notifications', icon: Bell },
        { id: 'profile' as SidebarTab, label: 'Parent Profile', icon: User },
    ];

    return (
        <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col justify-between shrink-0 shadow-sm transition-all duration-300">
            {/* Header & User Info */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-700/60">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-accent-pink flex items-center justify-center text-white font-bold text-lg shadow-md">
                        {parent.name ? parent.name[0].toUpperCase() : 'P'}
                    </div>
                    <div className="overflow-hidden">
                        <h2 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                            {parent.name}
                        </h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {parent.email}
                        </p>
                    </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-primary/10 text-brand-primary dark:bg-brand-primary/20 text-xs font-semibold">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Parent Portal</span>
                </div>
            </div>

            {/* Navigation Menu */}
            <div className="p-3 space-y-6 flex-1 overflow-y-auto">
                <div>
                    <p className="px-3 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                        Main Navigation
                    </p>
                    <nav className="space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                                        isActive
                                            ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/25'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`} />
                                        <span>{item.label}</span>
                                    </div>
                                    {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Quick Actions Section */}
                <div>
                    <p className="px-3 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                        Quick Actions
                    </p>
                    <div className="space-y-1.5">
                        <button
                            onClick={onStartNewApplication}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-brand-primary bg-brand-primary/5 hover:bg-brand-primary/10 dark:bg-brand-primary/10 dark:hover:bg-brand-primary/20 transition-all border border-brand-primary/20"
                        >
                            <PlusCircle className="w-4 h-4" />
                            <span>New Application</span>
                        </button>

                        <button
                            onClick={onTrackApplication}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                        >
                            <Search className="w-4 h-4 text-gray-400" />
                            <span>Track Application</span>
                        </button>

                        <button
                            onClick={onCheckStatus}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                        >
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <span>Check Admission Status</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer / Actions */}
            <div className="p-3 border-t border-gray-100 dark:border-gray-700/60 space-y-1">
                {onAdminLogin && (
                    <button
                        onClick={onAdminLogin}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                    >
                        <Shield className="w-4 h-4 text-amber-500" />
                        <span>Staff Login</span>
                    </button>
                )}

                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                </button>
            </div>
        </aside>
    );
};
