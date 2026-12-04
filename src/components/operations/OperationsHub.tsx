import React, { useState, useEffect } from 'react';
import { Boxes, Library, Bus, Stethoscope, ShieldCheck, Plus, X, CheckCircle, ArrowLeftRight, AlertTriangle, Clock, Search, Trash2, LogOut } from 'lucide-react';
import { LibraryBook, BookBorrowing, TransportRoute, ClinicVisit, GatePass } from '../../types';
import { api } from '../../lib/api';

export const OperationsHub: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState<'library' | 'transport' | 'clinic' | 'gate'>('library');
    const [libraryBooks, setLibraryBooks] = useState<LibraryBook[]>([]);
    const [borrowings, setBorrowings] = useState<BookBorrowing[]>([]);
    const [transportRoutes, setTransportRoutes] = useState<TransportRoute[]>([]);
    const [clinicVisits, setClinicVisits] = useState<ClinicVisit[]>([]);
    const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // Modal states
    const [showBookModal, setShowBookModal] = useState(false);
    const [showBorrowModal, setShowBorrowModal] = useState(false);
    const [showRouteModal, setShowRouteModal] = useState(false);
    const [showClinicModal, setShowClinicModal] = useState(false);
    const [showGateModal, setShowGateModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form states
    const [bookForm, setBookForm] = useState({ isbn: '', title: '', author: '', category: 'General', copiesTotal: 1, shelfLocation: '' });
    const [borrowForm, setBorrowForm] = useState({ bookId: '', borrowerName: '', borrowerType: 'STUDENT', borrowerLevel: '', dueDate: '' });
    const [routeForm, setRouteForm] = useState({ routeName: '', vehicleNo: '', vehicleType: 'Mini Bus', driverName: '', driverPhone: '', driverLicense: '', maxCapacity: 30, feePerTermGHS: 0, departureTime: '06:00 AM', returnTime: '04:30 PM', stops: '' });
    const [clinicForm, setClinicForm] = useState({ studentId: '', studentName: '', studentLevel: '', complaint: '', diagnosis: '', treatmentGiven: '', prescription: '', temperature: '', nurseName: '', allergiesNoted: 'None', referredToHospital: false, parentNotified: false, parentNotificationMethod: 'SMS' });
    const [gateForm, setGateForm] = useState({ visitorName: '', visitorPhone: '', visitorIdType: 'National ID', visitorIdNumber: '', purpose: 'Meeting', destination: '', personToSee: '', issuedBy: '', vehiclePlate: '', studentPickedUp: '' });

    useEffect(() => { fetchData(); }, [activeSubTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes] = await Promise.allSettled([api.operations.getStats()]);
            if (statsRes.status === 'fulfilled') setStats(statsRes.value);

            if (activeSubTab === 'library') {
                const [bkRes, brRes] = await Promise.allSettled([api.operations.getBooks(), api.operations.getBorrowings()]);
                if (bkRes.status === 'fulfilled') setLibraryBooks(bkRes.value.books || []);
                if (brRes.status === 'fulfilled') setBorrowings(brRes.value.borrowings || []);
            } else if (activeSubTab === 'transport') {
                const res = await api.operations.getRoutes();
                setTransportRoutes(res.routes || []);
            } else if (activeSubTab === 'clinic') {
                const res = await api.operations.getClinicVisits();
                setClinicVisits(res.visits || []);
            } else if (activeSubTab === 'gate') {
                const res = await api.operations.getGatePasses();
                setGatePasses(res.passes || []);
            }
        } catch (e) { console.log('[Operations] Fetch:', e); }
        setLoading(false);
    };

    const handleCreateBook = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.operations.createBook(bookForm);
            if (res?.book) setLibraryBooks(prev => [res.book, ...prev]);
            setShowBookModal(false);
            setBookForm({ isbn: '', title: '', author: '', category: 'General', copiesTotal: 1, shelfLocation: '' });
        } catch (e: any) { alert(e.message); }
    };

    const handleBorrowBook = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.operations.borrowBook(borrowForm);
            if (res?.borrowing) setBorrowings(prev => [res.borrowing, ...prev]);
            setShowBorrowModal(false);
            fetchData();
        } catch (e: any) { alert(e.message); }
    };

    const handleReturnBook = async (id: string) => {
        try {
            await api.operations.returnBook(id);
            fetchData();
        } catch (e: any) { alert(e.message); }
    };

    const handleDeleteBook = async (id: string) => {
        if (!confirm('Delete this book?')) return;
        try { await api.operations.deleteBook(id); setLibraryBooks(prev => prev.filter(b => b.id !== id)); } catch (e: any) { alert(e.message); }
    };

    const handleCreateRoute = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = { ...routeForm, stops: routeForm.stops.split(',').map(s => s.trim()).filter(Boolean) };
            const res = await api.operations.createRoute(payload);
            if (res?.route) setTransportRoutes(prev => [res.route, ...prev]);
            setShowRouteModal(false);
            setRouteForm({ routeName: '', vehicleNo: '', vehicleType: 'Mini Bus', driverName: '', driverPhone: '', driverLicense: '', maxCapacity: 30, feePerTermGHS: 0, departureTime: '06:00 AM', returnTime: '04:30 PM', stops: '' });
        } catch (e: any) { alert(e.message); }
    };

    const handleDeleteRoute = async (id: string) => {
        if (!confirm('Delete this route?')) return;
        try { await api.operations.deleteRoute(id); setTransportRoutes(prev => prev.filter(r => r.id !== id)); } catch (e: any) { alert(e.message); }
    };

    const handleCreateVisit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.operations.createClinicVisit(clinicForm);
            if (res?.visit) setClinicVisits(prev => [res.visit, ...prev]);
            setShowClinicModal(false);
            setClinicForm({ studentId: '', studentName: '', studentLevel: '', complaint: '', diagnosis: '', treatmentGiven: '', prescription: '', temperature: '', nurseName: '', allergiesNoted: 'None', referredToHospital: false, parentNotified: false, parentNotificationMethod: 'SMS' });
        } catch (e: any) { alert(e.message); }
    };

    const handleCreateGatePass = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.operations.createGatePass(gateForm);
            if (res?.pass) setGatePasses(prev => [res.pass, ...prev]);
            setShowGateModal(false);
            setGateForm({ visitorName: '', visitorPhone: '', visitorIdType: 'National ID', visitorIdNumber: '', purpose: 'Meeting', destination: '', personToSee: '', issuedBy: '', vehiclePlate: '', studentPickedUp: '' });
        } catch (e: any) { alert(e.message); }
    };

    const handleCheckout = async (id: string) => {
        try { await api.operations.checkoutVisitor(id); fetchData(); } catch (e: any) { alert(e.message); }
    };

    const inputCls = 'w-full mt-1 p-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm dark:text-white';
    const labelCls = 'text-xs font-semibold text-slate-700 dark:text-slate-300';
    const btnPrimary = 'px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm transition flex items-center gap-2 shadow-sm';
    const tabs = [
        { key: 'library', label: 'School Library', icon: Library, count: stats?.library?.totalBooks },
        { key: 'transport', label: 'Transport & Bus', icon: Bus, count: stats?.transport?.activeRoutes },
        { key: 'clinic', label: 'Health Clinic', icon: Stethoscope, count: stats?.clinic?.todayVisits },
        { key: 'gate', label: 'Gate Security', icon: ShieldCheck, count: stats?.gate?.activeVisitors },
    ] as const;

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 lg:p-5">
                <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Boxes className="w-5 h-5 text-emerald-600" /> Operations, Library, Transport & Security Hub
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Manage library catalogue, school bus routes, clinic visits, and visitor gate security — all backed by live database.
                </p>
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {tabs.map(t => {
                    const isActive = activeSubTab === t.key;
                    return (
                        <button
                            key={t.key}
                            onClick={() => setActiveSubTab(t.key)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-emerald-900 to-slate-900 border-emerald-500 shadow-md text-white ring-2 ring-emerald-500/20'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 group-hover:scale-110'} transition-transform`}>
                                    <t.icon className="w-5 h-5" />
                                </div>
                                {t.count != null && (
                                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                        {t.count}
                                    </span>
                                )}
                            </div>
                            <h3 className={`font-bold text-xs ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {t.label}
                            </h3>
                            <p className={`text-[10px] mt-0.5 ${isActive ? 'text-emerald-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                Manage &amp; view logs
                            </p>
                        </button>
                    );
                })}
            </div>

            {loading && <div className="text-center py-6 text-slate-400 text-xs">Loading operations data...</div>}

            {/* ═══ LIBRARY TAB ═══ */}
            {activeSubTab === 'library' && !loading && (
                <div className="space-y-4">
                    {/* Stats Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Total Books Catalogued</p>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{libraryBooks.length}</h3>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Active Borrowings</p>
                            <h3 className="text-xl font-bold text-amber-600 mt-0.5">{borrowings.filter(b => b.status === 'BORROWED').length}</h3>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Overdue Returns</p>
                            <h3 className="text-xl font-bold text-red-600 mt-0.5">{borrowings.filter(b => b.status === 'OVERDUE').length}</h3>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-between items-center">
                        <div className="relative flex-1 min-w-[200px] max-w-md">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <input type="text" placeholder="Search books by title, author, or ISBN..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white" />
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setShowBorrowModal(true)} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-sm transition flex items-center gap-2">
                                <ArrowLeftRight className="h-4 w-4" /> Issue / Return Book
                            </button>
                            <button onClick={() => setShowBookModal(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Catalog New Book</button>
                        </div>
                    </div>

                    {/* Books Table */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase font-semibold text-slate-500">
                                <tr><th className="p-4">ISBN</th><th className="p-4">Title</th><th className="p-4">Author</th><th className="p-4">Category</th><th className="p-4 text-center">Available</th><th className="p-4">Shelf</th><th className="p-4">Actions</th></tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {libraryBooks.filter(b => !searchTerm || b.title.toLowerCase().includes(searchTerm.toLowerCase()) || b.author.toLowerCase().includes(searchTerm.toLowerCase()) || b.isbn.includes(searchTerm)).map(bk => (
                                    <tr key={bk.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                                        <td className="p-4 font-mono font-bold text-slate-500">{bk.isbn || '—'}</td>
                                        <td className="p-4 font-bold text-slate-900 dark:text-white">{bk.title}</td>
                                        <td className="p-4">{bk.author}</td>
                                        <td className="p-4"><span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-xs font-bold rounded-full">{bk.category}</span></td>
                                        <td className="p-4 text-center font-bold"><span className={bk.copiesAvailable > 0 ? 'text-emerald-700' : 'text-red-600'}>{bk.copiesAvailable}</span> / {bk.copiesTotal}</td>
                                        <td className="p-4 font-mono font-bold text-amber-600">{bk.shelfLocation || '—'}</td>
                                        <td className="p-4"><button onClick={() => handleDeleteBook(bk.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></td>
                                    </tr>
                                ))}
                                {libraryBooks.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-400">No books catalogued yet. Click "Catalog New Book" to add.</td></tr>}
                            </tbody>
                        </table>
                    </div>

                    {/* Active Borrowings */}
                    {borrowings.filter(b => b.status === 'BORROWED').length > 0 && (
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-4">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2"><Clock className="h-5 w-5 text-amber-600" /> Active Borrowings</h3>
                            <div className="space-y-3">
                                {borrowings.filter(b => b.status === 'BORROWED').map(br => (
                                    <div key={br.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border">
                                        <div>
                                            <p className="font-bold text-sm text-slate-900 dark:text-white">{br.bookTitle}</p>
                                            <p className="text-xs text-slate-500">Borrowed by: <strong>{br.borrowerName}</strong> ({br.borrowerType}) • Due: {br.dueDate}</p>
                                        </div>
                                        <button onClick={() => handleReturnBook(br.id)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center gap-1">
                                            <CheckCircle className="h-3 w-3" /> Return
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ═══ TRANSPORT TAB ═══ */}
            {activeSubTab === 'transport' && !loading && (
                <div className="space-y-6">
                    <div className="flex justify-end"><button onClick={() => setShowRouteModal(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Add Bus Route</button></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {transportRoutes.map(tr => (
                            <div key={tr.id} className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{tr.routeName}</h4>
                                        <span className="font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded text-xs font-bold">{tr.vehicleNo}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${tr.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : tr.status === 'MAINTENANCE' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{tr.status}</span>
                                        <button onClick={() => handleDeleteRoute(tr.id)} className="text-red-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                                    </div>
                                </div>
                                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                                    <div>Driver: <strong>{tr.driverName}</strong> ({tr.driverPhone})</div>
                                    <div>Capacity: <strong>{tr.assignedStudents} / {tr.maxCapacity}</strong> students</div>
                                    <div>Departure: <strong>{tr.departureTime}</strong> • Return: <strong>{tr.returnTime}</strong></div>
                                    <div>Term Fee: <strong className="text-emerald-700">GHS {tr.feePerTermGHS?.toLocaleString()}</strong></div>
                                    {tr.stops?.length > 0 && <div>Stops: <span className="text-slate-500">{tr.stops.join(' → ')}</span></div>}
                                </div>
                            </div>
                        ))}
                        {transportRoutes.length === 0 && <div className="col-span-2 text-center py-12 text-slate-400">No bus routes registered. Click "Add Bus Route" to start.</div>}
                    </div>
                </div>
            )}

            {/* ═══ CLINIC TAB ═══ */}
            {activeSubTab === 'clinic' && !loading && (
                <div className="space-y-6">
                    <div className="flex justify-end"><button onClick={() => setShowClinicModal(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Log Clinic Visit</button></div>
                    <div className="space-y-4">
                        {clinicVisits.map(v => (
                            <div key={v.id} className={`p-5 rounded-xl border shadow-sm space-y-2 ${v.referredToHospital ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-slate-900 dark:text-white">Patient: {v.studentName} <span className="text-xs text-slate-500 font-normal">({v.studentLevel})</span></h4>
                                        <p className="text-xs text-slate-500">{v.visitDate} at {v.visitTime}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${v.status === 'TREATED' ? 'bg-emerald-100 text-emerald-800' : v.status === 'REFERRED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{v.status}</span>
                                        {v.parentNotified && <span className="px-2 py-1 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-full">Parent Notified</span>}
                                    </div>
                                </div>
                                <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                                    <p><strong>Complaint:</strong> {v.complaint}</p>
                                    {v.diagnosis && <p><strong>Diagnosis:</strong> {v.diagnosis}</p>}
                                    <p><strong>Treatment:</strong> {v.treatmentGiven}</p>
                                    {v.prescription && <p><strong>Rx:</strong> {v.prescription}</p>}
                                    {v.temperature && <p><strong>Temp:</strong> {v.temperature}°C</p>}
                                    <p className="text-[10px] text-slate-400">Attending Nurse: {v.nurseName}</p>
                                </div>
                            </div>
                        ))}
                        {clinicVisits.length === 0 && <div className="text-center py-12 text-slate-400">No clinic visits recorded today. Click "Log Clinic Visit" to add.</div>}
                    </div>
                </div>
            )}

            {/* ═══ GATE SECURITY TAB ═══ */}
            {activeSubTab === 'gate' && !loading && (
                <div className="space-y-6">
                    <div className="flex justify-end"><button onClick={() => setShowGateModal(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Register Visitor</button></div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase font-semibold text-slate-500">
                                <tr><th className="p-4">Badge</th><th className="p-4">Visitor</th><th className="p-4">Purpose</th><th className="p-4">Destination</th><th className="p-4">Entry</th><th className="p-4">Status</th><th className="p-4">Actions</th></tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {gatePasses.map(gp => (
                                    <tr key={gp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                                        <td className="p-4 font-mono font-bold text-indigo-600">{gp.badgeNo}</td>
                                        <td className="p-4"><div className="font-bold text-slate-900 dark:text-white">{gp.visitorName}</div><div className="text-[10px] text-slate-400">{gp.visitorPhone}</div></td>
                                        <td className="p-4 text-xs">{gp.purpose}</td>
                                        <td className="p-4 text-xs">{gp.destination}</td>
                                        <td className="p-4 text-xs font-mono">{new Date(gp.entryTime).toLocaleTimeString()}</td>
                                        <td className="p-4"><span className={`px-2.5 py-1 text-xs font-bold rounded-full ${gp.status === 'CHECKED_IN' ? 'bg-emerald-100 text-emerald-800' : gp.status === 'CHECKED_OUT' ? 'bg-slate-100 text-slate-600' : 'bg-red-100 text-red-800'}`}>{gp.status.replace('_', ' ')}</span></td>
                                        <td className="p-4">{gp.status === 'CHECKED_IN' && <button onClick={() => handleCheckout(gp.id)} className="px-2 py-1 bg-slate-900 text-white rounded text-xs font-bold flex items-center gap-1"><LogOut className="h-3 w-3" /> Checkout</button>}</td>
                                    </tr>
                                ))}
                                {gatePasses.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-400">No visitor passes today. Click "Register Visitor" to issue a badge.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ═══ MODALS ═══ */}
            {/* New Book Modal */}
            {showBookModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-lg text-slate-900 dark:text-white">Catalog New Book</h3><button onClick={() => setShowBookModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateBook} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>ISBN</label><input className={inputCls} value={bookForm.isbn} onChange={e => setBookForm({ ...bookForm, isbn: e.target.value })} placeholder="e.g. 978-3-16-148410-0" /></div>
                                <div><label className={labelCls}>Shelf Location</label><input className={inputCls} value={bookForm.shelfLocation} onChange={e => setBookForm({ ...bookForm, shelfLocation: e.target.value })} placeholder="e.g. A3-R2" /></div>
                            </div>
                            <div><label className={labelCls}>Title *</label><input required className={inputCls} value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })} /></div>
                            <div><label className={labelCls}>Author *</label><input required className={inputCls} value={bookForm.author} onChange={e => setBookForm({ ...bookForm, author: e.target.value })} /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Category</label><select className={inputCls} value={bookForm.category} onChange={e => setBookForm({ ...bookForm, category: e.target.value })}><option>General</option><option>Mathematics</option><option>Science</option><option>English</option><option>Social Studies</option><option>ICT</option><option>Religious Studies</option><option>Fiction</option><option>Reference</option></select></div>
                                <div><label className={labelCls}>Total Copies</label><input type="number" min={1} className={inputCls} value={bookForm.copiesTotal} onChange={e => setBookForm({ ...bookForm, copiesTotal: Number(e.target.value) })} /></div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowBookModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm">Cancel</button><button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700">Save Book</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* Borrow Book Modal */}
            {showBorrowModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-lg text-slate-900 dark:text-white">Issue Book to Borrower</h3><button onClick={() => setShowBorrowModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleBorrowBook} className="space-y-3">
                            <div><label className={labelCls}>Select Book *</label><select required className={inputCls} value={borrowForm.bookId} onChange={e => setBorrowForm({ ...borrowForm, bookId: e.target.value })}><option value="">— Select a book —</option>{libraryBooks.filter(b => b.copiesAvailable > 0).map(b => <option key={b.id} value={b.id}>{b.title} ({b.copiesAvailable} avail.)</option>)}</select></div>
                            <div><label className={labelCls}>Borrower Name *</label><input required className={inputCls} value={borrowForm.borrowerName} onChange={e => setBorrowForm({ ...borrowForm, borrowerName: e.target.value })} /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Borrower Type</label><select className={inputCls} value={borrowForm.borrowerType} onChange={e => setBorrowForm({ ...borrowForm, borrowerType: e.target.value })}><option value="STUDENT">Student</option><option value="STAFF">Staff</option></select></div>
                                <div><label className={labelCls}>Due Date</label><input type="date" className={inputCls} value={borrowForm.dueDate} onChange={e => setBorrowForm({ ...borrowForm, dueDate: e.target.value })} /></div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowBorrowModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm">Cancel</button><button type="submit" className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-bold hover:bg-amber-700">Issue Book</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* New Route Modal */}
            {showRouteModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-lg text-slate-900 dark:text-white">Register Bus Route</h3><button onClick={() => setShowRouteModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateRoute} className="space-y-3">
                            <div><label className={labelCls}>Route Name *</label><input required className={inputCls} value={routeForm.routeName} onChange={e => setRouteForm({ ...routeForm, routeName: e.target.value })} placeholder="e.g. Dansoman - Kaneshie Express" /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Vehicle No *</label><input required className={inputCls} value={routeForm.vehicleNo} onChange={e => setRouteForm({ ...routeForm, vehicleNo: e.target.value })} placeholder="e.g. GR-4521-24" /></div>
                                <div><label className={labelCls}>Vehicle Type</label><select className={inputCls} value={routeForm.vehicleType} onChange={e => setRouteForm({ ...routeForm, vehicleType: e.target.value })}><option>Mini Bus</option><option>Coaster Bus</option><option>School Van</option><option>Truck</option></select></div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Driver Name *</label><input required className={inputCls} value={routeForm.driverName} onChange={e => setRouteForm({ ...routeForm, driverName: e.target.value })} /></div>
                                <div><label className={labelCls}>Driver Phone *</label><input required className={inputCls} value={routeForm.driverPhone} onChange={e => setRouteForm({ ...routeForm, driverPhone: e.target.value })} /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Max Capacity</label><input type="number" className={inputCls} value={routeForm.maxCapacity} onChange={e => setRouteForm({ ...routeForm, maxCapacity: Number(e.target.value) })} /></div>
                                <div><label className={labelCls}>Fee Per Term (GHS)</label><input type="number" className={inputCls} value={routeForm.feePerTermGHS} onChange={e => setRouteForm({ ...routeForm, feePerTermGHS: Number(e.target.value) })} /></div>
                            </div>
                            <div><label className={labelCls}>Bus Stops (comma-separated)</label><input className={inputCls} value={routeForm.stops} onChange={e => setRouteForm({ ...routeForm, stops: e.target.value })} placeholder="e.g. Dansoman, Abeka, Lapaz, Kaneshie" /></div>
                            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowRouteModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm">Cancel</button><button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700">Save Route</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* Clinic Visit Modal */}
            {showClinicModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-lg text-slate-900 dark:text-white">Record Clinic Visit</h3><button onClick={() => setShowClinicModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateVisit} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Student Name *</label><input required className={inputCls} value={clinicForm.studentName} onChange={e => setClinicForm({ ...clinicForm, studentName: e.target.value })} /></div>
                                <div><label className={labelCls}>Class Level</label><input className={inputCls} value={clinicForm.studentLevel} onChange={e => setClinicForm({ ...clinicForm, studentLevel: e.target.value })} placeholder="e.g. Primary 5" /></div>
                            </div>
                            <div><label className={labelCls}>Complaint *</label><textarea required rows={2} className={inputCls} value={clinicForm.complaint} onChange={e => setClinicForm({ ...clinicForm, complaint: e.target.value })} /></div>
                            <div><label className={labelCls}>Diagnosis</label><input className={inputCls} value={clinicForm.diagnosis} onChange={e => setClinicForm({ ...clinicForm, diagnosis: e.target.value })} /></div>
                            <div><label className={labelCls}>Treatment Given *</label><textarea required rows={2} className={inputCls} value={clinicForm.treatmentGiven} onChange={e => setClinicForm({ ...clinicForm, treatmentGiven: e.target.value })} /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Prescription (Rx)</label><input className={inputCls} value={clinicForm.prescription} onChange={e => setClinicForm({ ...clinicForm, prescription: e.target.value })} /></div>
                                <div><label className={labelCls}>Temperature (°C)</label><input className={inputCls} value={clinicForm.temperature} onChange={e => setClinicForm({ ...clinicForm, temperature: e.target.value })} /></div>
                            </div>
                            <div><label className={labelCls}>Nurse Name *</label><input required className={inputCls} value={clinicForm.nurseName} onChange={e => setClinicForm({ ...clinicForm, nurseName: e.target.value })} /></div>
                            <div className="flex items-center gap-6 pt-1">
                                <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={clinicForm.referredToHospital} onChange={e => setClinicForm({ ...clinicForm, referredToHospital: e.target.checked })} className="accent-red-600" /><span className="font-bold text-red-700">Referred to Hospital</span></label>
                                <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={clinicForm.parentNotified} onChange={e => setClinicForm({ ...clinicForm, parentNotified: e.target.checked })} className="accent-blue-600" /><span className="font-bold text-blue-700">Parent Notified</span></label>
                            </div>
                            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowClinicModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm">Cancel</button><button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700">Save Visit Record</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* Gate Pass Modal */}
            {showGateModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-lg text-slate-900 dark:text-white">Issue Visitor Badge</h3><button onClick={() => setShowGateModal(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
                        <form onSubmit={handleCreateGatePass} className="space-y-3">
                            <div><label className={labelCls}>Visitor Name *</label><input required className={inputCls} value={gateForm.visitorName} onChange={e => setGateForm({ ...gateForm, visitorName: e.target.value })} /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Phone</label><input className={inputCls} value={gateForm.visitorPhone} onChange={e => setGateForm({ ...gateForm, visitorPhone: e.target.value })} /></div>
                                <div><label className={labelCls}>ID Type</label><select className={inputCls} value={gateForm.visitorIdType} onChange={e => setGateForm({ ...gateForm, visitorIdType: e.target.value })}><option>National ID</option><option>Passport</option><option>Voter ID</option><option>Driver License</option></select></div>
                            </div>
                            <div><label className={labelCls}>ID Number</label><input className={inputCls} value={gateForm.visitorIdNumber} onChange={e => setGateForm({ ...gateForm, visitorIdNumber: e.target.value })} /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Purpose *</label><select required className={inputCls} value={gateForm.purpose} onChange={e => setGateForm({ ...gateForm, purpose: e.target.value })}><option>Meeting</option><option>Parent Pickup</option><option>Delivery</option><option>Maintenance</option><option>Interview</option><option>Other</option></select></div>
                                <div><label className={labelCls}>Destination *</label><input required className={inputCls} value={gateForm.destination} onChange={e => setGateForm({ ...gateForm, destination: e.target.value })} placeholder="e.g. Principal Office" /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className={labelCls}>Person to See</label><input className={inputCls} value={gateForm.personToSee} onChange={e => setGateForm({ ...gateForm, personToSee: e.target.value })} /></div>
                                <div><label className={labelCls}>Issued By (Guard) *</label><input required className={inputCls} value={gateForm.issuedBy} onChange={e => setGateForm({ ...gateForm, issuedBy: e.target.value })} /></div>
                            </div>
                            <div><label className={labelCls}>Vehicle Plate (if any)</label><input className={inputCls} value={gateForm.vehiclePlate} onChange={e => setGateForm({ ...gateForm, vehiclePlate: e.target.value })} /></div>
                            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowGateModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm">Cancel</button><button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800">Issue Badge & Check In</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
