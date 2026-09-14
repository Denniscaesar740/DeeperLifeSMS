import React, { useState } from 'react';
import {
    MessageSquare,
    Send,
    Users,
    Building2,
    Megaphone,
    Clock,
    Search
} from 'lucide-react';
import { Branch } from '../../types';
import { useModal } from '../../context/ModalContext';

interface BranchAdminCommProps {
    branches?: Branch[];
}

interface CampusNotice {
    id: string;
    branchName: string;
    recipientGroup: string;
    subject: string;
    message: string;
    sentAt: string;
    recipientsCount: number;
    channel: 'SMS' | 'EMAIL' | 'WHATSAPP';
}

export const BranchAdminCommunicationPage: React.FC<BranchAdminCommProps> = ({
    branches = []
}) => {
    const { showAlert } = useModal();
    const [recipientGroup, setRecipientGroup] = useState<'CAMPUS_PARENTS' | 'CAMPUS_TEACHERS' | 'CAMPUS_STUDENTS'>('CAMPUS_PARENTS');
    const [channel, setChannel] = useState<'SMS' | 'EMAIL' | 'WHATSAPP'>('SMS');
    const [subject, setSubject] = useState('');
    const [messageBody, setMessageBody] = useState('');

    const [notices, setNotices] = useState<CampusNotice[]>([
        {
            id: 'c-not-1',
            branchName: 'Accra Central Campus (Dansoman)',
            recipientGroup: 'Campus Parents',
            subject: 'Campus Inter-Houses Sports Competition',
            message: 'Dear Parents, please be informed that our Annual Campus Inter-Houses Sports Meet will take place this Friday at the main sports complex.',
            sentAt: '2026-09-09 10:00',
            recipientsCount: 420,
            channel: 'SMS'
        }
    ]);

    const handleSendNotice = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageBody.trim()) {
            showAlert({
                title: 'Message Required',
                message: 'Please enter the message content before dispatching.',
                variant: 'warning'
            });
            return;
        }

        const count = recipientGroup === 'CAMPUS_PARENTS' ? 420 : 45;
        const newNotice: CampusNotice = {
            id: `c-not-${Date.now()}`,
            branchName: 'Accra Central Campus (Dansoman)',
            recipientGroup: recipientGroup.replace('_', ' '),
            subject: subject || 'Campus Notice',
            message: messageBody,
            sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            recipientsCount: count,
            channel
        };

        setNotices([newNotice, ...notices]);
        setMessageBody('');
        setSubject('');
        showAlert({
            title: 'Campus Notice Dispatched',
            message: `Your notice has been sent to ${newNotice.recipientGroup} via ${channel}.`,
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[10px] uppercase tracking-wider">
                            Campus Communications
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Branch Administration</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-indigo-600" />
                        Branch Campus Notice & SMS Dispatch Hub
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Send targeted SMS announcements, PTA broadcast notes, and staff alerts to parents and teachers of your assigned campus.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Megaphone className="w-4 h-4 text-indigo-600" />
                        Broadcast Campus Notice
                    </h2>

                    <form onSubmit={handleSendNotice} className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Target Audience
                                </label>
                                <select
                                    value={recipientGroup}
                                    onChange={(e) => setRecipientGroup(e.target.value as any)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                >
                                    <option value="CAMPUS_PARENTS">Campus Parents</option>
                                    <option value="CAMPUS_TEACHERS">Campus Staff</option>
                                    <option value="CAMPUS_STUDENTS">Campus Students</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Delivery Channel
                                </label>
                                <select
                                    value={channel}
                                    onChange={(e) => setChannel(e.target.value as any)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                >
                                    <option value="SMS">Guardian SMS</option>
                                    <option value="EMAIL">Email Dispatch</option>
                                    <option value="WHATSAPP">WhatsApp Notice</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Notice Subject / Title
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. PTA Meeting Reminder"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Message Body *
                            </label>
                            <textarea
                                rows={4}
                                required
                                placeholder="Type your broadcast message..."
                                value={messageBody}
                                onChange={(e) => setMessageBody(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Send className="w-4 h-4" /> Dispatch Campus Notice
                        </button>
                    </form>
                </div>

                {/* Sent Notices List */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-indigo-600" />
                        Dispatched Campus Announcements
                    </h2>

                    <div className="space-y-3">
                        {notices.map((n) => (
                            <div key={n.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 font-bold text-[10px] rounded-full uppercase">
                                            {n.recipientGroup}
                                        </span>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-xs mt-1">
                                            {n.subject}
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">
                                        {n.sentAt}
                                    </span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                                    {n.message}
                                </p>
                                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                                    <span>Via {n.channel}</span>
                                    <span>Delivered to {n.recipientsCount} Recipients</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
