import React, { useState } from 'react';
import {
    Bell,
    CheckCheck,
    Check,
    Mail,
    MessageSquare,
    Smartphone,
    Calendar,
    RotateCw,
    X,
    Filter,
    Settings,
    AlertCircle,
    CheckCircle,
    Clock,
    Send
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';

export interface SystemNotification {
    id: string;
    title: string;
    message: string;
    category: 'ACADEMIC' | 'FINANCE' | 'SYSTEM' | 'ATTENDANCE' | 'ANNOUNCEMENT';
    channel: 'IN_APP' | 'EMAIL' | 'SMS' | 'PUSH';
    timestamp: string;
    read: boolean;
    status: 'DELIVERED' | 'FAILED' | 'PENDING' | 'SCHEDULED';
    recipient?: string;
    scheduledFor?: string;
}

interface NotificationCenterProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterProps> = ({
    isOpen,
    onClose,
}) => {
    const { showAlert } = useModal();
    const [activeTab, setActiveTab] = useState<'inbox' | 'preferences' | 'scheduled' | 'logs'>('inbox');
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

    // Notifications state
    const [notifications, setNotifications] = useState<SystemNotification[]>([
        {
            id: 'notif-1',
            title: 'Term 3 Continuous Assessment Results Published',
            message: 'Your Mathematics score (90.5% A1) has been verified and recorded by Mr. Boakye.',
            category: 'ACADEMIC',
            channel: 'IN_APP',
            timestamp: '10 mins ago',
            read: false,
            status: 'DELIVERED',
        },
        {
            id: 'notif-2',
            title: 'Fee Payment Receipt Issued (₵1,200.00)',
            message: 'Payment received via Paystack MoMo for Ezekiel Amankwah Owusu. Receipt #REC-9821.',
            category: 'FINANCE',
            channel: 'EMAIL',
            timestamp: '1 hour ago',
            read: false,
            status: 'DELIVERED',
            recipient: 'parent.owusu@gmail.com',
        },
        {
            id: 'notif-3',
            title: 'Punctuality & Attendance Alert',
            message: 'Student recorded present for morning roll call at 07:42 AM at Kumasi Main Campus.',
            category: 'ATTENDANCE',
            channel: 'SMS',
            timestamp: '4 hours ago',
            read: true,
            status: 'DELIVERED',
            recipient: '+233 24 123 4567',
        },
        {
            id: 'notif-4',
            title: 'Failed SMS Alert Retry Needed',
            message: 'Hubtel SMS dispatch failed due to network timeout: "Reopening fees due next week".',
            category: 'SYSTEM',
            channel: 'SMS',
            timestamp: 'Yesterday',
            read: false,
            status: 'FAILED',
            recipient: '+233 55 987 6543',
        },
    ]);

    // Notification Preferences state
    const [preferences, setPreferences] = useState({
        inApp: true,
        email: true,
        sms: true,
        push: true,
        academicAlerts: true,
        feeReminders: true,
        attendanceSMS: true,
        announcements: false,
    });

    // Scheduled Notifications state
    const [scheduledQueue, setScheduledQueue] = useState<SystemNotification[]>([
        {
            id: 'sch-1',
            title: 'End of Term 3 Report Cards Opening Broadcast',
            message: 'Official report cards are now accessible on the Parent & Student Portals.',
            category: 'ANNOUNCEMENT',
            channel: 'SMS',
            timestamp: 'Scheduled',
            read: false,
            status: 'SCHEDULED',
            scheduledFor: '2026-08-01 09:00 AM',
            recipient: 'All JHS Parents (142 Recipients)',
        },
        {
            id: 'sch-2',
            title: '2026/2027 Reopening Fees Due Notice',
            message: 'Friendly reminder that termly tuition fees are due before Sept 08 reopening.',
            category: 'FINANCE',
            channel: 'EMAIL',
            timestamp: 'Scheduled',
            read: false,
            status: 'SCHEDULED',
            scheduledFor: '2026-08-15 08:00 AM',
            recipient: 'All Unpaid Parents',
        },
    ]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const handleMarkAsRead = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    };

    const handleMarkAllAsRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const handleRetryNotification = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) =>
                n.id === id ? { ...n, status: 'DELIVERED', timestamp: 'Just now' } : n
            )
        );
        showAlert({
            title: 'SMS Retry Dispatched',
            message: 'Re-sent notification successfully via Hubtel SMS Gateway!',
            variant: 'success'
        });
    };

    if (!isOpen) return null;

    const filteredNotifications = notifications.filter((n) => {
        if (selectedCategory === 'ALL') return true;
        return n.category === selectedCategory;
    });

    return (
        <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex justify-end animate-in fade-in duration-200 font-sans">
            <div className="bg-white dark:bg-slate-900 w-full max-w-md h-full border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between">
                <div>
                    {/* Header */}
                    <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-xl">
                                <Bell className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    Notification Center
                                    {unreadCount > 0 && (
                                        <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-black text-[10px] rounded-full">
                                            {unreadCount} New
                                        </span>
                                    )}
                                </h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    In-App, Email, Hubtel SMS & Push Alert Logs
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 text-xs font-bold gap-4 bg-white dark:bg-slate-900">
                        <button
                            onClick={() => setActiveTab('inbox')}
                            className={`py-3 border-b-2 transition-all cursor-pointer ${activeTab === 'inbox'
                                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-900 dark:text-emerald-400 font-extrabold'
                                : 'border-transparent text-slate-500'
                                }`}
                        >
                            Inbox ({unreadCount})
                        </button>
                        <button
                            onClick={() => setActiveTab('preferences')}
                            className={`py-3 border-b-2 transition-all cursor-pointer ${activeTab === 'preferences'
                                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-900 dark:text-emerald-400 font-extrabold'
                                : 'border-transparent text-slate-500'
                                }`}
                        >
                            Preferences
                        </button>
                        <button
                            onClick={() => setActiveTab('scheduled')}
                            className={`py-3 border-b-2 transition-all cursor-pointer ${activeTab === 'scheduled'
                                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-900 dark:text-emerald-400 font-extrabold'
                                : 'border-transparent text-slate-500'
                                }`}
                        >
                            Scheduled ({scheduledQueue.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('logs')}
                            className={`py-3 border-b-2 transition-all cursor-pointer ${activeTab === 'logs'
                                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-900 dark:text-emerald-400 font-extrabold'
                                : 'border-transparent text-slate-500'
                                }`}
                        >
                            Delivery Logs
                        </button>
                    </div>

                    {/* TAB 1: INBOX NOTIFICATIONS */}
                    {activeTab === 'inbox' && (
                        <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-200px)]">
                            {/* Category Filter & Mark All Read Toolbar */}
                            <div className="flex justify-between items-center text-xs">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="p-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[11px] font-bold text-slate-800 dark:text-slate-200"
                                >
                                    <option value="ALL">All Categories</option>
                                    <option value="ACADEMIC">Academic & Grades</option>
                                    <option value="FINANCE">Fees & Receipts</option>
                                    <option value="ATTENDANCE">Attendance SMS</option>
                                    <option value="SYSTEM">System Alerts</option>
                                </select>

                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAllAsRead}
                                        className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                        <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
                                    </button>
                                )}
                            </div>

                            {/* Notification List */}
                            <div className="space-y-3">
                                {filteredNotifications.map((notif) => (
                                    <div
                                        key={notif.id}
                                        className={`p-4 rounded-2xl border transition-all space-y-2 relative ${notif.read
                                            ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                            : 'bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 shadow-sm'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md uppercase bg-emerald-100 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-300 font-mono">
                                                {notif.category}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-mono">{notif.timestamp}</span>
                                        </div>

                                        <h4 className="font-serif font-bold text-xs text-slate-900 dark:text-white">
                                            {notif.title}
                                        </h4>
                                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                            {notif.message}
                                        </p>

                                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px]">
                                            <span className="text-slate-400 font-mono flex items-center gap-1">
                                                {notif.channel === 'SMS' && <Smartphone className="w-3 h-3 text-amber-500" />}
                                                {notif.channel === 'EMAIL' && <Mail className="w-3 h-3 text-emerald-500" />}
                                                {notif.channel === 'IN_APP' && <Bell className="w-3 h-3 text-blue-500" />}
                                                {notif.recipient || notif.channel}
                                            </span>

                                            {notif.status === 'FAILED' ? (
                                                <button
                                                    onClick={() => handleRetryNotification(notif.id)}
                                                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                                                >
                                                    <RotateCw className="w-3 h-3" /> Retry Failed Delivery
                                                </button>
                                            ) : !notif.read ? (
                                                <button
                                                    onClick={() => handleMarkAsRead(notif.id)}
                                                    className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                                                >
                                                    Mark Read
                                                </button>
                                            ) : (
                                                <span className="text-slate-400 font-semibold flex items-center gap-1">
                                                    <Check className="w-3 h-3 text-emerald-500" /> Read
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB 2: PREFERENCES */}
                    {activeTab === 'preferences' && (
                        <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)] text-xs font-sans">
                            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">Delivery Channel Subscriptions</h4>

                            <div className="space-y-4">
                                {[
                                    { key: 'inApp', label: 'In-App Pop-up Notifications', desc: 'Real-time badge alerts inside DL System', icon: Bell },
                                    { key: 'email', label: 'Email Digest & Receipts', desc: 'Fee invoices, PDF reports & grade books', icon: Mail },
                                    { key: 'sms', label: 'Hubtel SMS Mobile Alerts', desc: 'Attendance, fee payment receipts & urgent notices', icon: Smartphone },
                                    { key: 'push', label: 'Web Push Browser Notifications', desc: 'Desktop PWA browser popups', icon: Send },
                                ].map((channel) => {
                                    const IconComponent = channel.icon;
                                    const isChecked = (preferences as any)[channel.key];
                                    return (
                                        <div key={channel.key} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                                            <div className="flex items-center gap-3">
                                                <IconComponent className="w-5 h-5 text-emerald-600" />
                                                <div>
                                                    <strong className="block text-slate-900 dark:text-white font-bold">{channel.label}</strong>
                                                    <span className="text-[10px] text-slate-400 block">{channel.desc}</span>
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={(e) => setPreferences({ ...preferences, [channel.key]: e.target.checked })}
                                                className="w-4 h-4 cursor-pointer accent-emerald-700"
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* TAB 3: SCHEDULED QUEUE */}
                    {activeTab === 'scheduled' && (
                        <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-200px)] text-xs">
                            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">Automated Scheduled Dispatches</h4>

                            <div className="space-y-3">
                                {scheduledQueue.map((sch) => (
                                    <div key={sch.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                        <div className="flex justify-between items-start">
                                            <span className="text-[9px] font-bold px-2 py-0.5 bg-amber-100 text-amber-900 rounded-md uppercase font-mono">
                                                SCHEDULED
                                            </span>
                                            <span className="text-[10px] font-mono text-emerald-600 font-bold flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {sch.scheduledFor}
                                            </span>
                                        </div>

                                        <h4 className="font-serif font-bold text-slate-900 dark:text-white text-xs">{sch.title}</h4>
                                        <p className="text-slate-600 dark:text-slate-300 text-[11px]">{sch.message}</p>
                                        <span className="text-[10px] text-slate-400 block font-mono">Recipient Queue: {sch.recipient}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB 4: DELIVERY LOGS */}
                    {activeTab === 'logs' && (
                        <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-200px)] text-xs font-mono">
                            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white font-sans">Hubtel SMS & Mail Gateway Logs</h4>

                            <div className="space-y-2">
                                {notifications.map((n) => (
                                    <div key={n.id} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center text-[10px]">
                                        <div>
                                            <strong className="block text-slate-800 dark:text-slate-200">{n.title}</strong>
                                            <span className="text-slate-400">{n.channel} • {n.recipient || 'System'}</span>
                                        </div>
                                        <span className={`font-bold ${n.status === 'FAILED' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                            {n.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center text-xs">
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow cursor-pointer transition-colors"
                    >
                        Close Notification Center
                    </button>
                </div>
            </div>
        </div>
    );
};
