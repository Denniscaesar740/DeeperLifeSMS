import React, { useState } from 'react';
import {
    Send,
    MessageSquare,
    Mail,
    PhoneCall,
    Sparkles,
    Users,
    Clock,
    CheckCircle2,
    AlertTriangle,
    FileSpreadsheet,
    Plus,
    Filter,
    Search,
    ShieldAlert,
    DollarSign,
    RefreshCw,
    X
} from 'lucide-react';
import { BroadcastMessage, MessageTemplate, Branch } from '../../types';
import { BulkDataImporterModal } from '../common/BulkDataImporterModal';

interface CommunicationProps {
    branches?: Branch[];
}

export function CommunicationCenterModule({ branches = [] }: CommunicationProps) {
    const [activeSubTab, setActiveSubTab] = useState<'composer' | 'logs' | 'templates'>('composer');

    // Data States
    const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
    const [templates, setTemplates] = useState<MessageTemplate[]>([]);

    // Composer Form State
    const [channel, setChannel] = useState<'SMS' | 'EMAIL' | 'WHATSAPP'>('SMS');
    const [recipientGroup, setRecipientGroup] = useState<'ALL_PARENTS' | 'ALL_STAFF' | 'ALL_STUDENTS' | 'SPECIFIC_CLASS'>('ALL_PARENTS');
    const [targetBranch, setTargetBranch] = useState('Accra Central Campus (Dansoman)');
    const [subject, setSubject] = useState('');
    const [messageBody, setMessageBody] = useState('');
    const [isEmergency, setIsEmergency] = useState(false);

    // Modal State
    const [showImporter, setShowImporter] = useState(false);
    const [importedSuccessCount, setImportedSuccessCount] = useState<number | null>(null);

    // Send Broadcast Logic
    const handleSendBroadcast = (e: React.FormEvent) => {
        e.preventDefault();
        const recipientCount = recipientGroup === 'ALL_PARENTS' ? 850 : 120;
        const costPerMsg = channel === 'SMS' ? 0.05 : channel === 'WHATSAPP' ? 0.10 : 0.01;
        const totalCost = recipientCount * costPerMsg;

        const newMsg: BroadcastMessage = {
            id: `msg-${Date.now()}`,
            senderName: 'Accra Central Admin',
            channel,
            recipientGroup,
            targetBranchName: targetBranch,
            subject: channel === 'EMAIL' ? subject : undefined,
            content: messageBody,
            isEmergency,
            recipientsCount: recipientCount,
            deliveredCount: recipientCount - 2,
            failedCount: 2,
            totalCostGHS: Number(totalCost.toFixed(2)),
            status: 'SENT',
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        };

        setBroadcasts([newMsg, ...broadcasts]);
        setMessageBody('');
        setSubject('');
        setIsEmergency(false);
        setActiveSubTab('logs');
    };

    // Apply Template to Composer
    const handleSelectTemplate = (templateId: string) => {
        const tpl = templates.find((t) => t.id === templateId);
        if (tpl) {
            setMessageBody(tpl.body);
            setChannel(tpl.channel);
        }
    };

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Module Header */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 lg:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                    <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        Communication & Gateway Utilities Center
                    </h1>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Dispatch SMS, Email, & WhatsApp broadcasts across DL Schools branches with Hubtel/Twilio integration.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowImporter(true)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                        <FileSpreadsheet className="h-4 w-4" />
                        Bulk Contact Importer
                    </button>
                </div>
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                    { id: 'composer', label: 'Message Broadcast Composer', icon: Send, desc: 'SMS, WhatsApp & Email Dispatch' },
                    { id: 'logs', label: 'Delivery Logs', icon: Clock, count: broadcasts.length, desc: 'Sent Messages & Gateway Status' },
                    { id: 'templates', label: 'Message Templates', icon: Sparkles, count: templates.length, desc: 'Pre-Approved Notification Blueprints' },
                ].map((item) => {
                    const isActive = activeSubTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveSubTab(item.id as any)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-indigo-900 to-slate-900 border-indigo-500 shadow-md text-white ring-2 ring-indigo-500/20'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${isActive ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-100 dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-5 h-5" />
                                </div>
                                {item.count != null && (
                                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                        {item.count}
                                    </span>
                                )}
                            </div>
                            <h3 className={`font-bold text-xs ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h3>
                            <p className={`text-[10px] mt-0.5 ${isActive ? 'text-indigo-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: BROADCAST COMPOSER */}
            {activeSubTab === 'composer' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-6">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                            <Send className="h-5 w-5 text-indigo-600" />
                            Compose Multi-Channel Broadcast
                        </h3>

                        <form onSubmit={handleSendBroadcast} className="space-y-4">
                            {/* Channel Picker */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Dispatch Channel
                                </label>
                                <div className="grid grid-cols-3 gap-3 mt-1">
                                    <button
                                        type="button"
                                        onClick={() => setChannel('SMS')}
                                        className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${channel === 'SMS'
                                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300'
                                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                                            }`}
                                    >
                                        <MessageSquare className="h-4 w-4" /> Live SMS Gateway
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setChannel('WHATSAPP')}
                                        className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${channel === 'WHATSAPP'
                                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300'
                                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                                            }`}
                                    >
                                        <PhoneCall className="h-4 w-4" /> WhatsApp Business
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setChannel('EMAIL')}
                                        className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${channel === 'EMAIL'
                                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                                            }`}
                                    >
                                        <Mail className="h-4 w-4" /> Email SMTP
                                    </button>
                                </div>
                            </div>

                            {/* Target Audience */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Recipient Group
                                    </label>
                                    <select
                                        value={recipientGroup}
                                        onChange={(e) => setRecipientGroup(e.target.value as any)}
                                        className="w-full mt-1 p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                                    >
                                        <option value="ALL_PARENTS">All Parents (~850 Contacts)</option>
                                        <option value="ALL_STAFF">All Teaching & Non-Teaching Staff (~120 Contacts)</option>
                                        <option value="ALL_STUDENTS">All JHS Students (~450 Contacts)</option>
                                        <option value="SPECIFIC_CLASS">Specific Grade Level</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Target DL Branch
                                    </label>
                                    <select
                                        value={targetBranch}
                                        onChange={(e) => setTargetBranch(e.target.value)}
                                        className="w-full mt-1 p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                                    >
                                        {branches.map((b) => (
                                            <option key={b.id || b.name} value={b.name}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Email Subject if Email channel */}
                            {channel === 'EMAIL' && (
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Email Subject Header
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. DL Schools Ghana: Important Term 3 Announcement"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        className="w-full mt-1 p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                                    />
                                </div>
                            )}

                            {/* Emergency Priority Alert Toggle */}
                            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl">
                                <div className="flex items-center gap-2">
                                    <ShieldAlert className="h-5 w-5 text-red-600" />
                                    <div>
                                        <h4 className="text-xs font-bold text-red-900 dark:text-red-300">
                                            Emergency Priority Override Broadcast
                                        </h4>
                                        <p className="text-[10px] text-red-700 dark:text-red-400">
                                            Bypasses DND restrictions for urgent weather, security, or closure alerts.
                                        </p>
                                    </div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={isEmergency}
                                    onChange={(e) => setIsEmergency(e.target.checked)}
                                    className="h-5 w-5 accent-red-600 rounded cursor-pointer"
                                />
                            </div>

                            {/* Message Body */}
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Broadcast Message Content
                                    </label>
                                    <span className="text-[11px] font-mono text-slate-400">
                                        {messageBody.length} characters • {Math.ceil(messageBody.length / 160) || 1} SMS Segment(s)
                                    </span>
                                </div>
                                <textarea
                                    required
                                    rows={5}
                                    placeholder="Type your message broadcast text here..."
                                    value={messageBody}
                                    onChange={(e) => setMessageBody(e.target.value)}
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            {/* Action Row */}
                            <div className="flex items-center justify-between pt-2">
                                <span className="text-xs text-slate-500 font-medium">
                                    Est. Broadcast Cost:{' '}
                                    <strong className="text-indigo-600 dark:text-indigo-400">
                                        GHS {((recipientGroup === 'ALL_PARENTS' ? 850 : 120) * 0.05).toFixed(2)}
                                    </strong>
                                </span>

                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-sm"
                                >
                                    <Send className="h-4 w-4" /> Dispatch Broadcast Now
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Quick Template Picker Side Panel */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-500" />
                            Insert Pre-Built Template
                        </h3>

                        <div className="space-y-3">
                            {templates.map((tpl) => (
                                <div
                                    key={tpl.id}
                                    onClick={() => handleSelectTemplate(tpl.id)}
                                    className="p-3 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-500 cursor-pointer bg-white dark:bg-slate-900 transition space-y-1 shadow-sm"
                                >

                                    <div className="flex justify-between items-center">
                                        <h4 className="font-bold text-xs text-slate-900 dark:text-white">{tpl.title}</h4>
                                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold">
                                            {tpl.category}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{tpl.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: DELIVERY LOGS */}
            {activeSubTab === 'logs' && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="h-5 w-5 text-indigo-600" />
                        Broadcast Delivery & Gateway Transmission Logs
                    </h3>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase font-semibold text-slate-500">
                                <tr>
                                    <th className="p-4">Timestamp</th>
                                    <th className="p-4">Channel</th>
                                    <th className="p-4">Target Group & Branch</th>
                                    <th className="p-4">Message Content Preview</th>
                                    <th className="p-4">Recipients</th>
                                    <th className="p-4">Cost (GHS)</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {broadcasts.map((b) => (
                                    <tr key={b.id}>
                                        <td className="p-4 text-xs font-mono">{b.timestamp}</td>
                                        <td className="p-4">
                                            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 font-bold text-xs rounded-full">
                                                {b.channel}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-semibold text-slate-900 dark:text-white">{b.recipientGroup}</div>
                                            <div className="text-xs text-slate-400">{b.targetBranchName}</div>
                                        </td>
                                        <td className="p-4 text-xs max-w-xs truncate">{b.content}</td>
                                        <td className="p-4 text-xs font-mono">
                                            <span className="text-emerald-600 font-bold">{b.deliveredCount}</span> / {b.recipientsCount}
                                        </td>
                                        <td className="p-4 font-mono font-bold">GHS {b.totalCostGHS.toFixed(2)}</td>
                                        <td className="p-4">
                                            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full">
                                                {b.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 3: MESSAGE TEMPLATES */}
            {activeSubTab === 'templates' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {templates.map((tpl) => (
                        <div
                            key={tpl.id}
                            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-3"
                        >
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white">{tpl.title}</h3>
                                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full">
                                    {tpl.category}
                                </span>
                            </div>

                            <p className="text-xs text-slate-700 dark:text-slate-200 font-mono bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                {tpl.body}
                            </p>

                        </div>
                    ))}
                </div>
            )}

            {/* BULK IMPORTER MODAL */}
            <BulkDataImporterModal
                isOpen={showImporter}
                onClose={() => setShowImporter(false)}
                dataType="Students"
                onImportSuccess={(cnt) => {
                    setImportedSuccessCount(cnt);
                    setShowImporter(false);
                }}
            />
        </div>
    );
}
