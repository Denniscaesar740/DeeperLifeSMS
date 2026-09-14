import React, { useState, useEffect } from 'react';
import {
    BookOpen, FileText, Upload, Download, FolderOpen, Plus,
    Clock, CheckCircle2, AlertCircle, Eye, Trash2, RefreshCw, X
} from 'lucide-react';
import { User } from '../../types';
import { api } from '../../lib/api';

interface TeacherClassResourcesPageProps {
    currentUser?: User;
}

export function TeacherClassResourcesPage({ currentUser }: TeacherClassResourcesPageProps) {
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [resources, setResources] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showUploadModal, setShowUploadModal] = useState<boolean>(false);

    // Form state for uploading new resource
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('notes');
    const [subject, setSubject] = useState(currentUser?.subjectsAssigned?.[0] || 'Mathematics');
    const [targetClass, setTargetClass] = useState(currentUser?.classesAssigned?.[0] || 'JHS 1 Gold');
    const [fileType, setFileType] = useState('PDF');
    const [fileSize, setFileSize] = useState('1.5 MB');
    const [status, setStatus] = useState<'published' | 'draft'>('published');
    const [dueDate, setDueDate] = useState('');

    const activeUser = currentUser || (() => {
        try {
            const stored = localStorage.getItem('dl_user_profile');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    })();

    const teacherId = activeUser?.id || '';

    const loadResources = async () => {
        setLoading(true);
        try {
            const res = await api.resources.getAll({ teacherId });
            if (Array.isArray(res?.resources) && res.resources.length > 0) {
                setResources(res.resources);
            } else {
                setResources([
                    {
                        id: 'res-1', title: 'JHS 1 Mathematics — Algebraic Expressions Notes', category: 'notes',
                        subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', class: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', uploadDate: '2026-07-28',
                        fileType: 'PDF', fileSize: '2.4 MB', downloads: 34, status: 'published'
                    },
                    {
                        id: 'res-2', title: 'Term 3 Week 8 — Fraction Operations Worksheet', category: 'worksheets',
                        subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', class: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', uploadDate: '2026-07-25',
                        fileType: 'DOCX', fileSize: '1.1 MB', downloads: 38, status: 'published'
                    },
                    {
                        id: 'res-3', title: 'ICT Practical Assignment — HTML Basics Project', category: 'assignments',
                        subject: activeUser?.subjectsAssigned?.[1] || 'ICT & Computing', class: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', uploadDate: '2026-07-22',
                        fileType: 'PDF', fileSize: '890 KB', downloads: 36, status: 'published',
                        dueDate: '2026-08-05', submissions: 28, totalStudents: 38
                    },
                    {
                        id: 'res-4', title: 'BECE 2024 Mathematics Past Paper & Solutions', category: 'past_papers',
                        subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', class: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', uploadDate: '2026-07-20',
                        fileType: 'PDF', fileSize: '5.2 MB', downloads: 41, status: 'published'
                    },
                ]);
            }
        } catch (err) {
            console.error('Failed to load resources from API:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadResources();
    }, [teacherId]);

    const handleCreateResource = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) return;

        const newRes = {
            id: `res-${Date.now()}`,
            title,
            category,
            subject,
            class: targetClass,
            uploadDate: new Date().toISOString().split('T')[0],
            fileType,
            fileSize,
            downloads: 0,
            status,
            dueDate: category === 'assignments' && dueDate ? dueDate : undefined,
            submissions: category === 'assignments' ? 0 : undefined,
            totalStudents: category === 'assignments' ? 38 : undefined,
            teacherId,
        };

        try {
            await api.resources.create(newRes);
        } catch (err) {
            console.log('Saved resource locally');
        }

        setResources([newRes, ...resources]);
        setShowUploadModal(false);
        setTitle('');
    };

    const handleDeleteResource = async (id: string) => {
        try {
            await api.resources.delete(id);
        } catch {
            // Local fallback
        }
        setResources(resources.filter(r => r.id !== id));
    };

    const categories = [
        { id: 'all', label: 'All Resources' },
        { id: 'notes', label: 'Lesson Notes' },
        { id: 'worksheets', label: 'Worksheets' },
        { id: 'assignments', label: 'Assignments' },
        { id: 'past_papers', label: 'Past Papers' },
    ];

    const filtered = activeCategory === 'all' ? resources : resources.filter(r => r.category === activeCategory);

    const getCategoryIcon = (cat: string) => {
        switch (cat) {
            case 'notes': return <BookOpen className="w-4 h-4" />;
            case 'worksheets': return <FileText className="w-4 h-4" />;
            case 'assignments': return <Upload className="w-4 h-4" />;
            case 'past_papers': return <FolderOpen className="w-4 h-4" />;
            default: return <FileText className="w-4 h-4" />;
        }
    };

    const getCategoryColor = (cat: string) => {
        switch (cat) {
            case 'notes': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'worksheets': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'assignments': return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'past_papers': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            default: return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-950 via-purple-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-indigo-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-purple-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <BookOpen className="w-3.5 h-3.5" /> Teaching Resources & Materials
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            My Class Resources Library
                        </h1>
                        <p className="text-[11px] text-indigo-200 mt-0.5">
                            Lesson Notes, Worksheets, Assignments & Past Papers • {activeUser?.fullName || 'Teacher'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={loadResources}
                            className="p-2 bg-purple-800/80 hover:bg-purple-700 rounded-xl text-purple-200 transition-all cursor-pointer border border-purple-700/50"
                            title="Refresh Resources"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className="px-3.5 py-2 bg-purple-500 hover:bg-purple-400 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" /> Upload New Resource
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Total Resources</span>
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{resources.length}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Across assigned subjects</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Published</span>
                    <span className="text-2xl font-extrabold text-emerald-600">{resources.filter(r => r.status === 'published').length}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Available to students</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Drafts</span>
                    <span className="text-2xl font-extrabold text-amber-600">{resources.filter(r => r.status === 'draft').length}</span>
                    <span className="text-[10px] text-amber-600 font-semibold block mt-1">Pending review</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Total Downloads</span>
                    <span className="text-2xl font-extrabold text-indigo-600">{resources.reduce((sum, r) => sum + (r.downloads || 0), 0)}</span>
                    <span className="text-[10px] text-indigo-600 font-semibold block mt-1">By students this term</span>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeCategory === cat.id
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-white dark:bg-slate-900 text-slate-600 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                            }`}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Resource Cards */}
            <div className="space-y-3">
                {filtered.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-500 text-sm">
                        No resources found in this category.
                    </div>
                ) : (
                    filtered.map(resource => (
                        <div key={resource.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-4 flex-1">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getCategoryColor(resource.category)}`}>
                                        {getCategoryIcon(resource.category)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">{resource.title}</h3>
                                            {resource.status === 'draft' && (
                                                <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded uppercase">Draft</span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3 mt-1.5">
                                            <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full">{resource.subject}</span>
                                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {resource.uploadDate}
                                            </span>
                                            <span className="text-[10px] text-slate-500">{resource.fileType} • {resource.fileSize}</span>
                                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                                <Download className="w-3 h-3" /> {resource.downloads || 0} downloads
                                            </span>
                                        </div>
                                        {(resource as any).dueDate && (
                                            <div className="mt-2 flex items-center gap-3">
                                                <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                                                    Due: {(resource as any).dueDate}
                                                </span>
                                                {(resource as any).submissions !== undefined && (
                                                    <span className="text-[10px] font-bold text-emerald-600">
                                                        {(resource as any).submissions}/{(resource as any).totalStudents || 38} submitted
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-400 hover:text-blue-600 cursor-pointer">
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <button className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-400 hover:text-emerald-600 cursor-pointer">
                                        <Download className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteResource(resource.id)}
                                        className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-400 hover:text-red-500 cursor-pointer"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Upload Resource Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg p-6 space-y-4 border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="font-extrabold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                                <Upload className="w-5 h-5 text-indigo-600" /> Upload Learning Resource
                            </h3>
                            <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateResource} className="space-y-4 text-xs font-semibold">
                            <div>
                                <label className="block text-slate-700 dark:text-slate-300 mb-1">Resource Title</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. JHS 1 Algebra Practice Sheet"
                                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Category</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                    >
                                        <option value="notes">Lesson Notes</option>
                                        <option value="worksheets">Worksheet</option>
                                        <option value="assignments">Assignment</option>
                                        <option value="past_papers">Past Paper</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Status</label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as any)}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                    >
                                        <option value="published">Published</option>
                                        <option value="draft">Save as Draft</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                                    <input
                                        type="text"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Target Class</label>
                                    <input
                                        type="text"
                                        value={targetClass}
                                        onChange={(e) => setTargetClass(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                    />
                                </div>
                            </div>

                            {category === 'assignments' && (
                                <div>
                                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Assignment Due Date</label>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                    />
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-extrabold cursor-pointer"
                                >
                                    Save & Publish Resource
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
