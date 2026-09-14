import React, { useState } from 'react';
import {
    MessageSquare,
    Send,
    Award,
    Megaphone,
    Clock,
    UserCheck,
    GraduationCap
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';

interface AcademicMemo {
    id: string;
    targetRole: 'ALL_TEACHERS' | 'DEPARTMENT_HEADS' | 'PARENTS_OVERVIEW';
    subject: string;
    message: string;
    sentAt: string;
    author: string;
}

export const HeadteacherCommunicationPage: React.FC = () => {
    const { showAlert } = useModal();
    const [targetRole, setTargetRole] = useState<'ALL_TEACHERS' | 'DEPARTMENT_HEADS' | 'PARENTS_OVERVIEW'>('ALL_TEACHERS');
    const [subject, setSubject] = useState('');
    const [messageBody, setMessageBody] = useState('');

    const [memos, setMemos] = useState<AcademicMemo[]>([
        {
            id: 'ht-memo-1',
            targetRole: 'ALL_TEACHERS',
            subject: 'Submission of End-of-Term Continuous Assessment Scores',
            message: 'All teaching staff are reminded to finalize and upload score entries by Friday 4:00 PM for broadsheet verification.',
            sentAt: '2026-09-08 09:30',
            author: 'Headteacher Office'
        }
    ]);

    const handleSendMemo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageBody.trim()) {
            showAlert({
                title: 'Message Required',
                message: 'Please enter the content of the academic directive.',
                variant: 'warning'
            });
            return;
        }

        const newMemo: AcademicMemo = {
            id: `ht-memo-${Date.now()}`,
            targetRole,
            subject: subject || 'Academic Supervision Memo',
            message: messageBody,
            sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            author: 'Headteacher Office'
        };

        setMemos([newMemo, ...memos]);
        setMessageBody('');
        setSubject('');
        showAlert({
            title: 'Directive Issued',
            message: 'Academic memo broadcasted to selected staff directory.',
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-bold text-[10px] uppercase tracking-wider">
                            Headteacher Desk
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Academic Directives & Memos</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <GraduationCap className="w-6 h-6 text-blue-600" />
                        Headteacher Academic Directives & Staff Communication
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Issue academic memos to teaching departments, monitor staff announcements, and issue academic performance notices.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Send Memo */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Megaphone className="w-4 h-4 text-blue-600" />
                        Issue Academic Memo
                    </h2>

                    <form onSubmit={handleSendMemo} className="space-y-3">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Target Recipients
                            </label>
                            <select
                                value={targetRole}
                                onChange={(e) => setTargetRole(e.target.value as any)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                            >
                                <option value="ALL_TEACHERS">All Teaching Staff</option>
                                <option value="DEPARTMENT_HEADS">Department Heads (HODs)</option>
                                <option value="PARENTS_OVERVIEW">Academic Parent Advisory</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Directive Subject
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Assessment Verification Deadline"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Directive Content *
                            </label>
                            <textarea
                                rows={5}
                                required
                                placeholder="Type academic instructions..."
                                value={messageBody}
                                onChange={(e) => setMessageBody(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Send className="w-4 h-4" /> Issue Academic Directive
                        </button>
                    </form>
                </div>

                {/* Memo Log */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-600" />
                        Issued Academic Memos
                    </h2>

                    <div className="space-y-3">
                        {memos.map((m) => (
                            <div key={m.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-start">
                                    <span className="px-2.5 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 font-bold text-[10px] rounded-full uppercase">
                                        {m.targetRole.replace('_', ' ')}
                                    </span>
                                    <span className="text-[10px] font-mono text-slate-400">{m.sentAt}</span>
                                </div>
                                <h3 className="font-bold text-slate-900 dark:text-white text-xs">{m.subject}</h3>
                                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">{m.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
