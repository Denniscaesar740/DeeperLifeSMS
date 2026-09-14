import React, { useState } from 'react';
import {
    MessageSquare,
    Send,
    Users,
    BookOpen,
    Bell,
    CheckCircle2,
    Search,
    UserCheck,
    Megaphone,
    Clock,
    FileText
} from 'lucide-react';
import { User, Student } from '../../types';
import { useModal } from '../../context/ModalContext';

interface TeacherCommunicationProps {
    currentUser?: User;
    students?: Student[];
}

interface ClassAnnouncement {
    id: string;
    targetClass: string;
    subject: string;
    message: string;
    sentAt: string;
    recipientsCount: number;
    channel: 'SMS' | 'CLASS_BOARD';
}

export const TeacherCommunicationHub: React.FC<TeacherCommunicationProps> = ({
    currentUser,
    students = [],
}) => {
    const { showAlert } = useModal();
    const [selectedClass, setSelectedClass] = useState('Primary 4 - Gold');
    const [messageType, setMessageType] = useState<'HOMEWORK' | 'ANNOUNCEMENT' | 'PTA_NOTE'>('HOMEWORK');
    const [channel, setChannel] = useState<'SMS' | 'CLASS_BOARD'>('SMS');
    const [subject, setSubject] = useState('');
    const [messageContent, setMessageContent] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [announcements, setAnnouncements] = useState<ClassAnnouncement[]>([
        {
            id: 'ann-1',
            targetClass: 'Primary 4 - Gold',
            subject: 'Mathematics Mid-Term Homework Notice',
            message: 'Dear Parents, please ensure your child completes Exercises 4A & 4B on page 62 of the Core Mathematics textbook before Monday.',
            sentAt: '2026-09-08 14:30',
            recipientsCount: 32,
            channel: 'SMS'
        },
        {
            id: 'ann-2',
            targetClass: 'Primary 4 - Gold',
            subject: 'Science Project Materials Required',
            message: 'Kind reminder to bring empty plastic bottles and food dye tomorrow for the Science practical experiment.',
            sentAt: '2026-09-05 09:15',
            recipientsCount: 32,
            channel: 'CLASS_BOARD'
        }
    ]);

    const handleSendNotice = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageContent.trim()) {
            showAlert({
                title: 'Message Required',
                message: 'Please enter the message content before dispatching.',
                variant: 'warning'
            });
            return;
        }

        const newNotice: ClassAnnouncement = {
            id: `ann-${Date.now()}`,
            targetClass: selectedClass,
            subject: subject || `${messageType} Notice`,
            message: messageContent,
            sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            recipientsCount: 32,
            channel
        };

        setAnnouncements([newNotice, ...announcements]);
        setMessageContent('');
        setSubject('');
        showAlert({
            title: 'Class Notice Dispatched',
            message: `Your ${channel === 'SMS' ? 'SMS' : 'Noticeboard'} update has been sent to parents of ${selectedClass}.`,
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header Banner */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                            Teacher Portal
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Parent & Class Communication</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <MessageSquare className="w-6 h-6 text-emerald-600" />
                        Classroom Communication & Parent SMS Hub
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Send homework reminders, class notices, and direct SMS updates to parents of your assigned class stream.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Notice Dispatch Form */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Megaphone className="w-4 h-4 text-emerald-600" />
                        Dispatch Class Notice
                    </h2>

                    <form onSubmit={handleSendNotice} className="space-y-3">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Target Class Stream
                            </label>
                            <select
                                value={selectedClass}
                                onChange={(e) => setSelectedClass(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                            >
                                <option value="Primary 4 - Gold">Primary 4 - Gold</option>
                                <option value="Primary 4 - Silver">Primary 4 - Silver</option>
                                <option value="JHS 1 - Science">JHS 1 - Science</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Notice Category
                                </label>
                                <select
                                    value={messageType}
                                    onChange={(e) => setMessageType(e.target.value as any)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                >
                                    <option value="HOMEWORK">Homework</option>
                                    <option value="ANNOUNCEMENT">Announcement</option>
                                    <option value="PTA_NOTE">PTA Note</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Channel
                                </label>
                                <select
                                    value={channel}
                                    onChange={(e) => setChannel(e.target.value as any)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                                >
                                    <option value="SMS">Guardian SMS</option>
                                    <option value="CLASS_BOARD">Class Board</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Notice Subject / Title
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Mathematics Homework Page 62"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Message Content *
                            </label>
                            <textarea
                                rows={4}
                                required
                                placeholder="Write your message to parents..."
                                value={messageContent}
                                onChange={(e) => setMessageContent(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Send className="w-4 h-4" /> Dispatch Class Notice
                        </button>
                    </form>
                </div>

                {/* Sent Broadcast History */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600" />
                        Sent Class Notices & Broadcast History
                    </h2>

                    <div className="space-y-3">
                        {announcements.map((ann) => (
                            <div key={ann.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] rounded-full uppercase">
                                            {ann.targetClass}
                                        </span>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-xs mt-1">
                                            {ann.subject}
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">
                                        {ann.sentAt}
                                    </span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                                    {ann.message}
                                </p>
                                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                                    <span>Sent via {ann.channel}</span>
                                    <span>Delivered to {ann.recipientsCount} Guardians</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
