import React, { useState } from 'react';
import {
    MessageSquare,
    Send,
    UserPlus,
    Clock,
    Search,
    CheckCircle2,
    Calendar
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';

interface ApplicantSMS {
    id: string;
    applicantName: string;
    phone: string;
    type: 'INTERVIEW_INVITE' | 'ADMISSION_OFFER' | 'DOCUMENT_REQUEST';
    message: string;
    sentAt: string;
    status: 'DELIVERED' | 'SENT';
}

export const AdmissionsCommunicationPage: React.FC = () => {
    const { showAlert } = useModal();
    const [msgType, setMsgType] = useState<'INTERVIEW_INVITE' | 'ADMISSION_OFFER' | 'DOCUMENT_REQUEST'>('INTERVIEW_INVITE');
    const [applicantName, setApplicantName] = useState('');
    const [phone, setPhone] = useState('');
    const [messageBody, setMessageBody] = useState('');

    const [dispatches, setDispatches] = useState<ApplicantSMS[]>([
        {
            id: 'adm-sms-1',
            applicantName: 'Kofi Mensah (Parent of Master Kwame Mensah)',
            phone: '0244123456',
            type: 'INTERVIEW_INVITE',
            message: 'Dear Mr. Mensah, your child Kwame Mensah has been scheduled for an Entrance Assessment interview on Sept 15th at 9:00 AM.',
            sentAt: '2026-09-09 14:00',
            status: 'DELIVERED'
        }
    ]);

    const handleSendSMS = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageBody.trim() || !applicantName.trim()) {
            showAlert({
                title: 'Missing Details',
                message: 'Please provide applicant name and message content.',
                variant: 'warning'
            });
            return;
        }

        const newSms: ApplicantSMS = {
            id: `adm-sms-${Date.now()}`,
            applicantName,
            phone: phone || '0240000000',
            type: msgType,
            message: messageBody,
            sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            status: 'DELIVERED'
        };

        setDispatches([newSms, ...dispatches]);
        setMessageBody('');
        setApplicantName('');
        setPhone('');
        showAlert({
            title: 'SMS Dispatched',
            message: `Applicant notification sent via SMS gateway.`,
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 font-bold text-[10px] uppercase tracking-wider">
                            Admissions Communications
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Applicant Intake Notifications</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <UserPlus className="w-6 h-6 text-teal-600" />
                        Admissions Applicant SMS & Notification Desk
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Dispatch entrance exam interview schedules, admission offers, and document verification SMS notices to applicant guardians.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Send SMS Form */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Send className="w-4 h-4 text-teal-600" />
                        Send Applicant Notification
                    </h2>

                    <form onSubmit={handleSendSMS} className="space-y-3">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Notification Category
                            </label>
                            <select
                                value={msgType}
                                onChange={(e) => setMsgType(e.target.value as any)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                            >
                                <option value="INTERVIEW_INVITE">Entrance Test / Interview Invitation</option>
                                <option value="ADMISSION_OFFER">Official Admission Offer Notice</option>
                                <option value="DOCUMENT_REQUEST">Missing Document Submission Notice</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Applicant / Guardian Name *
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Kwame Mensah (Parent: Mr. Mensah)"
                                value={applicantName}
                                onChange={(e) => setApplicantName(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Guardian Phone Number
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. 0244123456"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                SMS Message Body *
                            </label>
                            <textarea
                                rows={4}
                                required
                                placeholder="Type message body..."
                                value={messageBody}
                                onChange={(e) => setMessageBody(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Send className="w-4 h-4" /> Dispatch SMS Notice
                        </button>
                    </form>
                </div>

                {/* Log */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-teal-600" />
                        Dispatched Applicant Notifications
                    </h2>

                    <div className="space-y-3">
                        {dispatches.map((d) => (
                            <div key={d.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="px-2.5 py-0.5 bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 font-bold text-[10px] rounded-full uppercase">
                                            {d.type.replace('_', ' ')}
                                        </span>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-xs mt-1">
                                            {d.applicantName} <span className="font-mono text-slate-400">({d.phone})</span>
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">{d.sentAt}</span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">{d.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
