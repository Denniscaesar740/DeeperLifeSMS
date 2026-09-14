import React from 'react';
import {
    UserPlus, LogIn, Search, ClipboardList, Building2,
    CheckCircle2, FileText, CreditCard, CalendarCheck, Award, BookOpen,
    Phone, Mail, MapPin, Clock, ArrowRight, ShieldCheck, Heart, Users, Star, Globe, Shield
} from 'lucide-react';
import { Branch } from '../../../types';

interface LandingProps {
    branches: Branch[];
    onStartApplication: () => void;
    onLogin: () => void;
    onCheckStatus: () => void;
}

const ADMISSION_STEPS = [
    { step: 1, title: 'Create Parent Account', desc: 'Register parent/guardian contact details & email', icon: UserPlus },
    { step: 2, title: 'Complete Biodata', desc: 'Provide student personal, academic & medical information', icon: ClipboardList },
    { step: 3, title: 'Upload Documents', desc: 'Attach passport photo, birth cert & previous report cards', icon: FileText },
    { step: 4, title: 'Pay Form Fee', desc: 'Pay processing fee securely via MoMo, Card or Bank', icon: CreditCard },
    { step: 5, title: 'Track & Enroll', desc: 'Track progress, attend interview, and accept offer', icon: Award },
];

const ANNOUNCEMENTS = [
    { title: 'Admissions Now Open', text: 'Official online application portal open for 2026/2027 academic session across all Ghana branches.', date: 'Academic Year 2026/2027' },
    { title: 'Application Processing Fee', text: 'Standard application form fee is GH₵ 150.00, payable online via MTN MoMo, Telecel Cash or Bank Card.', date: 'GES Approved Rate' },
    { title: 'Interview & Entrance Exams', text: 'Assessment dates for Primary & JHS applicants are communicated within 5 business days of submission.', date: 'Rolling Intakes' },
];

export function AdmissionPortalLanding({ branches, onStartApplication, onLogin, onCheckStatus }: LandingProps) {
    const campusList = branches.length > 0 ? branches : [
        { id: '1', name: 'Accra Central Campus (Dansoman)', region: 'Greater Accra', city: 'Accra', phone: '+233 30 222 5555', address: 'Dansoman High Street', digitalAddress: 'GA-452-9102', status: 'ACTIVE' },
        { id: '2', name: 'Tema Branch Campus', region: 'Greater Accra', city: 'Tema', phone: '+233 30 333 6666', address: 'Community 25', digitalAddress: 'GT-102-4411', status: 'ACTIVE' },
        { id: '3', name: 'Kumasi Branch Campus', region: 'Ashanti', city: 'Kumasi', phone: '+233 32 220 7777', address: 'Ahodwo Roundabout', digitalAddress: 'AK-092-3311', status: 'ACTIVE' },
        { id: '4', name: 'Takoradi Branch Campus', region: 'Western', city: 'Takoradi', phone: '+233 31 220 8888', address: 'West Tanokrom', digitalAddress: 'WS-112-9900', status: 'ACTIVE' },
        { id: '5', name: 'Tamale Branch Campus', region: 'Northern', city: 'Tamale', phone: '+233 37 220 9999', address: 'Jisonayili Highway', digitalAddress: 'NT-044-1234', status: 'ACTIVE' },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">

            {/* Official Institutional Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                {/* Top Institutional Strip */}
                <div className="bg-sky-950 text-white text-[11px] font-semibold py-1.5 px-4">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1 text-amber-400 font-bold">
                                <ShieldCheck className="w-3.5 h-3.5" /> GES Accredited Institution
                            </span>
                            <span className="hidden md:inline text-slate-300">|</span>
                            <span className="hidden md:inline text-slate-300">Motto: "Leadership with Distinction"</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-slate-300 font-mono">GHANA NATIONAL ADMISSIONS</span>
                            <button onClick={onCheckStatus} className="text-amber-300 hover:underline flex items-center gap-1 font-bold">
                                <Search className="w-3 h-3" /> Track Application
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Navigation Bar */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-white p-0.5 shadow-md flex items-center justify-center border-2 border-amber-500">
                            <img src="/logo.png" alt="DLS Ghana Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-base md:text-xl font-serif font-black text-sky-950 tracking-tight leading-tight">
                                DEEPER LIFE SCHOOLS GHANA
                            </h1>
                            <p className="text-[11px] text-sky-700 font-extrabold tracking-wider uppercase flex items-center gap-1">
                                <span>Online Admission Portal</span>
                                <span className="text-slate-400">•</span>
                                <span className="text-amber-600 font-mono">2026/2027 Academic Year</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 md:gap-3">
                        <button
                            onClick={onLogin}
                            className="flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold transition-all border border-slate-300 cursor-pointer"
                        >
                            <LogIn className="w-4 h-4 text-sky-900" />
                            <span>Parent Login</span>
                        </button>
                        <button
                            onClick={onStartApplication}
                            className="flex items-center gap-1.5 px-5 py-2.5 text-xs md:text-sm bg-sky-900 hover:bg-sky-950 text-white rounded-xl font-extrabold transition-all shadow-md border-b-2 border-amber-500 cursor-pointer"
                        >
                            <UserPlus className="w-4 h-4 text-amber-400" />
                            <span>Start Application</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white py-8 md:py-12 border-b-4 border-amber-500 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

                        {/* Left Hero Content */}
                        <div className="lg:col-span-7 space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-400/40 rounded-full text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                                <Award className="w-3.5 h-3.5 text-amber-400" /> Official Ghana Admission Desk
                            </div>

                            <h1 className="font-serif text-2xl md:text-4xl font-black text-white leading-tight">
                                Quality Christian Education for Your Child's Future
                            </h1>

                            <p className="text-xs md:text-sm text-slate-200 leading-relaxed max-w-2xl font-normal">
                                Welcome to the official online admission portal for Deeper Life Schools Ghana.
                                We offer holistic education across <strong>Creche, Nursery, Kindergarten, Primary, and Junior High School (JHS)</strong> campuses nationwide.
                            </p>

                            <div className="pt-1 flex flex-wrap gap-3">
                                <button
                                    onClick={onStartApplication}
                                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-extrabold text-xs md:text-sm shadow-xl transition-all flex items-center gap-2 cursor-pointer border-b-2 border-amber-700"
                                >
                                    <span>Begin Student Application</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={onCheckStatus}
                                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs md:text-sm border border-white/30 transition-all flex items-center gap-2 cursor-pointer"
                                >
                                    <Search className="w-3.5 h-3.5 text-amber-300" />
                                    <span>Check Existing Status</span>
                                </button>
                            </div>

                            {/* Trust Metrics */}
                            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15 max-w-lg">
                                <div>
                                    <span className="block text-xl font-serif font-black text-amber-400">5 Campuses</span>
                                    <span className="text-[10px] text-slate-300">Across Ghana</span>
                                </div>
                                <div>
                                    <span className="block text-xl font-serif font-black text-amber-400">GES Certified</span>
                                    <span className="text-[10px] text-slate-300">Curriculum Standard</span>
                                </div>
                                <div>
                                    <span className="block text-xl font-serif font-black text-amber-400">100% BECE</span>
                                    <span className="text-[10px] text-slate-300">Pass Distinction</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Quick Application Box */}
                        <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl border-2 border-amber-500/40">
                            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-200">
                                <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center font-bold">
                                    <UserPlus className="w-5 h-5 text-amber-400" />
                                </div>
                                <div>
                                    <h3 className="font-serif text-lg font-black text-sky-950">Quick Admission Portal</h3>
                                    <p className="text-xs text-slate-500">Apply for 2026/2027 Academic Year</p>
                                </div>
                            </div>

                            <div className="space-y-3.5 mb-6 text-xs text-slate-700">
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span><strong>Simple 5-Step Process</strong>: Complete student biodata, parent details, and documents in under 10 minutes.</span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span><strong>Instant Payment via MoMo</strong>: Pay form processing fee (GH₵ 150.00) via MTN, Telecel, AT or Card.</span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span><strong>Digital Acceptance</strong>: Download official letter & confirm placement directly online.</span>
                                </div>
                            </div>

                            <button
                                onClick={onStartApplication}
                                className="w-full py-3.5 bg-sky-950 hover:bg-sky-900 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer border-b-2 border-amber-500"
                            >
                                <span>Proceed to Registration</span>
                                <ArrowRight className="w-4 h-4 text-amber-400" />
                            </button>
                        </div>

                    </div>
                </div>
            </section>

            {/* Admission Process Steps */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="text-center max-w-2xl mx-auto mb-10">
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-1">Simple & Efficient</span>
                    <h2 className="font-serif text-2xl md:text-3xl font-black text-sky-950">5-Step Admission Roadmap</h2>
                    <p className="text-xs md:text-sm text-slate-500 mt-1">Clear roadmap for parents from application submission to final enrollment</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {ADMISSION_STEPS.map((s) => {
                        const IconComponent = s.icon;
                        return (
                            <div key={s.step} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative space-y-3 hover:shadow-md transition-all">
                                <div className="w-8 h-8 rounded-full bg-sky-950 text-white font-serif font-bold text-xs flex items-center justify-center border-2 border-amber-400">
                                    {s.step}
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-900 flex items-center justify-center">
                                    <IconComponent className="w-5 h-5 text-sky-800" />
                                </div>
                                <div>
                                    <h3 className="font-serif text-sm font-bold text-slate-900">{s.title}</h3>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{s.desc}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Ghana Campus Directory */}
            <section className="bg-slate-100 py-14 border-y border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-1">Regional Campuses</span>
                        <h2 className="font-serif text-2xl md:text-3xl font-black text-sky-950">Select Your Preferred Branch</h2>
                        <p className="text-xs md:text-sm text-slate-500 mt-1">Deeper Life Schools operates fully equipped campuses across major Ghanaian regions</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {campusList.map((branch: any) => (
                            <div key={branch.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-amber-400 transition-all space-y-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-mono font-bold bg-sky-50 text-sky-900 px-2.5 py-0.5 rounded border border-sky-200">
                                            {branch.city || branch.region}
                                        </span>
                                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                            ● Intake Active
                                        </span>
                                    </div>

                                    <h3 className="font-serif text-base font-bold text-sky-950">{branch.name}</h3>

                                    <div className="text-xs text-slate-600 space-y-1 pt-1 font-sans">
                                        <div className="flex items-center gap-1.5 text-slate-500">
                                            <MapPin className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                                            <span>{branch.address || 'Main Campus Road'}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-slate-500">
                                            <Phone className="w-3.5 h-3.5 text-sky-700 flex-shrink-0" />
                                            <span className="font-mono">{branch.phone}</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={onStartApplication}
                                    className="w-full py-2.5 bg-slate-100 hover:bg-sky-950 hover:text-white text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-300"
                                >
                                    <span>Apply to this Branch</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Official Admission Notices */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {ANNOUNCEMENTS.map((ann, idx) => (
                        <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
                            <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                {ann.date}
                            </span>
                            <h3 className="font-serif text-sm font-bold text-slate-900">{ann.title}</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">{ann.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Institutional Footer */}
            <footer className="bg-sky-950 text-white pt-10 pb-6 border-t-4 border-amber-500 text-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white p-0.5 shadow-md flex items-center justify-center border border-amber-500">
                                <img src="/logo.png" alt="DLS Logo" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <h3 className="font-serif font-extrabold text-sm text-white">DEEPER LIFE SCHOOLS GHANA</h3>
                                <p className="text-[10px] text-amber-400 font-mono">GES Reg: GES/GAR/PRIV/2004/088</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6 text-slate-300">
                            <div className="flex items-center gap-1.5">
                                <Phone className="w-4 h-4 text-amber-400" />
                                <span>+233 30 222 5555</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Mail className="w-4 h-4 text-amber-400" />
                                <span>admissions@dlschools.edu.gh</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-[11px]">
                        <p>© {new Date().getFullYear()} Deeper Life International School, Ghana. All Rights Reserved.</p>
                        <p className="font-mono text-slate-400">Leadership with Distinction</p>
                    </div>
                </div>
            </footer>

        </div>
    );
}

export default AdmissionPortalLanding;
