import React from 'react';
import { GraduationCap, Building2, UserPlus, ShieldCheck, MapPin, Phone, Mail, ArrowRight, CheckCircle, Sparkles } from 'lucide-react';
import { Branch } from '../../types';

interface PublicProps {
    branches: Branch[];
    onNavigateToAdmissions: () => void;
    onNavigateToPortal: () => void;
}

export const PublicWebsite: React.FC<PublicProps> = ({
    branches,
    onNavigateToAdmissions,
    onNavigateToPortal,
}) => {
    return (
        <div className="space-y-12 animate-in fade-in duration-300 font-sans">
            {/* Hero Banner */}
            <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-sky-950 text-white rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden flex flex-col items-center text-center space-y-6">
                <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-2xl flex items-center justify-center border-4 border-pink-500">
                    <img src="/logo.png" alt="DLS Official Logo" className="w-full h-full object-contain" />
                </div>

                <div className="max-w-3xl space-y-3">
                    <span className="text-xs font-black text-pink-300 uppercase tracking-widest bg-sky-950/80 px-4 py-1.5 rounded-full border border-pink-500/40">
                        Deeper Life Schools Ghana • LEADERSHIP WITH DISTINCTION
                    </span>
                    <h1 className="font-serif text-3xl md:text-5xl font-black tracking-tight leading-tight">
                        Nurturing Future Christian Leaders Through Quality Education
                    </h1>
                    <p className="text-sm md:text-base text-sky-100 font-sans leading-relaxed">
                        Providing holistic Christian education across Creche, Nursery, Kindergarten, Primary, and Junior High School (JHS) campuses in Ghana.
                    </p>
                </div>

                <div className="flex flex-wrap justify-center gap-4 pt-2 text-xs font-bold">
                    <button
                        onClick={onNavigateToAdmissions}
                        className="px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-xl shadow-xl font-extrabold transition-all cursor-pointer flex items-center gap-2 border-b-2 border-pink-400"
                    >
                        Apply for Admission 2026/2027 <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                        onClick={onNavigateToPortal}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/20 font-bold transition-all cursor-pointer"
                    >
                        Access Parent / Staff Portal
                    </button>
                </div>
            </div>

            {/* Levels Offered Grid */}
            <div className="space-y-4">
                <div className="text-center max-w-xl mx-auto">
                    <h2 className="font-serif text-2xl font-black text-slate-900">Academic Pathways Offered</h2>
                    <p className="text-xs text-slate-500 mt-1">Foundational excellence tailored for every stage of child development</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-xs font-sans">
                    {[
                        { level: 'Creche', age: '6 mos – 2 yrs', desc: 'Loving daycare & sensory play environment' },
                        { level: 'Nursery', age: 'Ages 2 – 4', desc: 'Phonics, vocabulary, and early social discovery' },
                        { level: 'Kindergarten', age: 'Ages 4 – 6', desc: 'Early numeracy, reading skills, & creative arts' },
                        { level: 'Primary School', age: 'Primary 1 – 6', desc: 'Comprehensive GES curriculum, STEM, & ICT' },
                        { level: 'Junior High (JHS)', age: 'JHS 1 – 3', desc: 'BECE preparation, coding, & moral leadership' },
                    ].map((path, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:shadow-md transition-all">
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded uppercase">{path.age}</span>
                            <strong className="font-serif text-base font-bold text-slate-900 block">{path.level}</strong>
                            <p className="text-slate-500 text-[11px] leading-relaxed">{path.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Branch Campus Directory */}
            <div className="space-y-4">
                <div className="text-center max-w-xl mx-auto">
                    <h2 className="font-serif text-2xl font-black text-slate-900">Our Ghana Campus Campuses</h2>
                    <p className="text-xs text-slate-500 mt-1">Conveniently located regional campuses across Ghana</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {branches.map((b) => (
                        <div key={b.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-start justify-between gap-4">
                            <div className="space-y-2">
                                <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-900 px-2 py-0.5 rounded uppercase">{b.code}</span>
                                <h3 className="font-serif text-lg font-bold text-slate-900">{b.name}</h3>
                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-rose-500" /> {b.address}, {b.city}
                                </p>
                                <div className="text-xs text-slate-600 space-y-0.5 font-sans">
                                    <div>Digital Address: <strong className="font-mono text-emerald-800">{b.digitalAddress}</strong></div>
                                    <div>Principal: <strong>{b.principalName}</strong></div>
                                    <div>Phone: <strong>{b.phone}</strong></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
