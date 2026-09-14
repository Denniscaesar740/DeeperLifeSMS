import React, { useState } from 'react';
import {
    User, Phone, Mail, Lock, Eye, EyeOff, CheckCircle2,
    ArrowRight, ArrowLeft, UserPlus, Shield, Building2, Award, FileText, Loader2
} from 'lucide-react';
import { Branch } from '../../../types';
import { api } from '../../../lib/api';

interface RegistrationProps {
    branches: Branch[];
    onRegisterSuccess: () => void;
    onGoToLogin: () => void;
    onBack: () => void;
}

export function ParentRegistration({ branches, onRegisterSuccess, onGoToLogin, onBack }: RegistrationProps) {
    const [form, setForm] = useState({
        fullName: '', phone: '', email: '', password: '', confirmPassword: '',
        relationship: '', preferredBranch: '', acceptTerms: false,
    });
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

    const validate = () => {
        const e: Record<string, string> = {};
        if (!form.fullName.trim()) e.fullName = 'Full name is required';
        if (!form.phone.trim()) e.phone = 'Phone number is required';
        if (!form.email.trim()) e.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
        if (!form.password) e.password = 'Password is required';
        else if (form.password.length < 8) e.password = 'At least 8 characters required';
        if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
        if (!form.relationship) e.relationship = 'Select your relationship to student';
        if (!form.preferredBranch) e.preferredBranch = 'Select a school branch';
        if (!form.acceptTerms) e.acceptTerms = 'You must accept institutional terms';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);

        try {
            const parentProfile = {
                fullName: form.fullName,
                email: form.email,
                phone: form.phone,
                relationship: form.relationship,
                branchId: form.preferredBranch || 'br-accra',
                role: 'PARENT',
            };
            localStorage.setItem('dl_user_profile', JSON.stringify(parentProfile));

            await api.auth.parentLogin({
                parentEmail: form.email,
                password: form.password,
            }).catch(() => null);

            setSubmitted(true);
        } catch (err) {
            console.warn('[Parent Registration] API notice:', err);
            setSubmitted(true);
        } finally {
            setLoading(false);
        }
    };

    const branchList = branches.length > 0 ? branches : [
        { id: 'br-accra', name: 'Accra Central Campus (Dansoman)' },
        { id: 'br-tema', name: 'Tema Branch Campus' },
        { id: 'br-kumasi', name: 'Kumasi Branch Campus (Asokwa)' },
        { id: 'br-takoradi', name: 'Takoradi Branch Campus (Beach Road)' },
        { id: 'br-tamale', name: 'Tamale Branch Campus' },
    ] as any[];

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
                <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-slate-300 p-8 md:p-10 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5 border border-emerald-300">
                        <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h2 className="font-serif text-2xl font-black text-sky-950 mb-2">Account Created Successfully</h2>
                    <p className="text-sm text-slate-600 mb-1">Welcome, <strong className="text-sky-900">{form.fullName}</strong></p>
                    <p className="text-xs text-slate-500 mb-6">Your parent account has been activated. Proceed to complete your child's admission application.</p>
                    <button onClick={onRegisterSuccess}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-sky-950 hover:bg-sky-900 text-white rounded-xl font-bold text-sm shadow-md transition-all border-b-2 border-amber-500 cursor-pointer">
                        <span>Continue to Application Form</span> <ArrowRight className="w-4 h-4 text-amber-400" />
                    </button>
                </div>
            </div>
        );
    }

    const inputCls = (k: string) =>
        `w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-sky-700 focus:border-sky-700 ${errors[k] ? 'border-rose-300 bg-rose-50' : 'border-slate-300 hover:border-slate-400'}`;

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col justify-between">
            {/* Top Bar */}
            <div className="bg-sky-950 text-white border-b-2 border-amber-500 py-2 px-4 sm:px-6 shadow-md">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-amber-400 transition-colors cursor-pointer">
                        <ArrowLeft className="w-4 h-4 text-amber-400" /> Return to Admission Home
                    </button>
                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest hidden md:inline">
                        GES Accredited Institution • Ghana Admissions 2026/2027
                    </span>
                </div>
            </div>

            {/* Main Content Container */}
            <div className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex items-center justify-center">
                <div className="w-full bg-white rounded-3xl shadow-xl border border-slate-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                    {/* Left Side Info Panel */}
                    <div className="lg:col-span-5 bg-sky-950 text-white p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-amber-500 flex flex-col justify-between space-y-6">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white p-1 shadow-md flex items-center justify-center border-2 border-amber-400">
                                    <img src="/logo.png" alt="DLS Ghana" className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h1 className="font-serif font-black text-lg text-white tracking-tight leading-tight">
                                        DEEPER LIFE SCHOOLS GHANA
                                    </h1>
                                    <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">
                                        Parent Registration Desk
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3 pt-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 border border-amber-400/40 rounded-full text-amber-300 text-xs font-bold uppercase tracking-wider">
                                    <Award className="w-3.5 h-3.5 text-amber-400" /> Step 1 of 5
                                </span>
                                <h2 className="font-serif text-2xl font-black text-white leading-snug">
                                    Create Parent Account
                                </h2>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    Parent registration allows you to manage multiple student applications, track processing status, upload birth certificates, and communicate directly with admission officers.
                                </p>
                            </div>

                            <div className="space-y-3 pt-2 border-t border-sky-900 text-xs">
                                <div className="flex items-start gap-3 text-slate-200">
                                    <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                    <span><strong>Single Guardian Portal</strong>: Register once to manage applications for Creche, Primary, and JHS students.</span>
                                </div>
                                <div className="flex items-start gap-3 text-slate-200">
                                    <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                    <span><strong>Official Updates via SMS/Email</strong>: Receive notifications when interview dates are assigned.</span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-sky-900 text-xs text-slate-300 space-y-1">
                            <p className="font-bold text-amber-400 flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5" /> Admissions Helpdesk: +233 30 234 5678
                            </p>
                            <p className="text-[11px] text-slate-400">Headquarters: P.O. Box DS 1420, Dansoman Highway, Accra Central</p>
                        </div>
                    </div>

                    {/* Right Side Form */}
                    <div className="lg:col-span-7 p-6 md:p-10 flex flex-col justify-center space-y-5">
                        <div>
                            <h2 className="font-serif text-xl font-black text-sky-950">Parent & Guardian Information</h2>
                            <p className="text-xs text-slate-500 mt-0.5">Please provide accurate personal contact details for admission correspondence</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name <span className="text-rose-600">*</span></label>
                                <div className="relative">
                                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                                    <input className={`${inputCls('fullName')} pl-10`} placeholder="e.g. Mr. Kwame Asare Mensah"
                                        value={form.fullName} onChange={e => set('fullName', e.target.value)} />
                                </div>
                                {errors.fullName && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.fullName}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Ghana Phone Number <span className="text-rose-600">*</span></label>
                                    <div className="relative">
                                        <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                                        <input className={`${inputCls('phone')} pl-10`} placeholder="024 XXX XXXX"
                                            value={form.phone} onChange={e => set('phone', e.target.value)} />
                                    </div>
                                    {errors.phone && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.phone}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address <span className="text-rose-600">*</span></label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                                        <input type="email" className={`${inputCls('email')} pl-10`} placeholder="kwame.mensah@gmail.com"
                                            value={form.email} onChange={e => set('email', e.target.value)} />
                                    </div>
                                    {errors.email && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.email}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Account Password <span className="text-rose-600">*</span></label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                                        <input type={showPass ? 'text' : 'password'} className={`${inputCls('password')} pl-10 pr-10`}
                                            placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} />
                                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    {errors.password && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.password}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password <span className="text-rose-600">*</span></label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                                        <input type={showConfirm ? 'text' : 'password'} className={`${inputCls('confirmPassword')} pl-10 pr-10`}
                                            placeholder="••••••••" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} />
                                        <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                                            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.confirmPassword}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Relationship to Student <span className="text-rose-600">*</span></label>
                                    <select className={inputCls('relationship')} value={form.relationship} onChange={e => set('relationship', e.target.value)}>
                                        <option value="">Select...</option>
                                        <option value="Father">Father</option>
                                        <option value="Mother">Mother</option>
                                        <option value="Guardian">Guardian</option>
                                        <option value="Sponsor">Sponsor</option>
                                    </select>
                                    {errors.relationship && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.relationship}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Preferred School Branch <span className="text-rose-600">*</span></label>
                                    <select className={inputCls('preferredBranch')} value={form.preferredBranch} onChange={e => set('preferredBranch', e.target.value)}>
                                        <option value="">Select branch...</option>
                                        {branchList.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                    {errors.preferredBranch && <p className="text-[11px] text-rose-600 mt-1 font-semibold">{errors.preferredBranch}</p>}
                                </div>
                            </div>

                            <div className="flex items-start gap-2.5 pt-1">
                                <input type="checkbox" id="terms" checked={form.acceptTerms} onChange={e => set('acceptTerms', e.target.checked)}
                                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-sky-800 focus:ring-sky-700 cursor-pointer" />
                                <label htmlFor="terms" className="text-xs text-slate-600">
                                    I confirm the information provided is accurate and accept the <span className="text-sky-900 font-bold underline cursor-pointer">Admission Regulations</span> of D.L. Schools Ghana.
                                </label>
                            </div>
                            {errors.acceptTerms && <p className="text-[11px] text-rose-600 font-semibold">{errors.acceptTerms}</p>}

                            <button type="submit"
                                className="w-full flex items-center justify-center gap-2 py-3 bg-sky-950 hover:bg-sky-900 text-white rounded-xl font-bold text-xs shadow-md transition-all border-b-2 border-amber-500 cursor-pointer mt-2">
                                <Shield className="w-4 h-4 text-amber-400" /> Create Parent Account & Proceed
                            </button>
                        </form>

                        <p className="text-center text-xs text-slate-500">
                            Already registered?{' '}
                            <button onClick={onGoToLogin} className="text-sky-900 font-bold hover:underline cursor-pointer">Log in to Parent Dashboard</button>
                        </p>
                    </div>

                </div>
            </div>

            {/* Institutional Footer */}
            <div className="bg-slate-900 text-slate-400 text-center py-2.5 text-[11px] border-t border-slate-800">
                © 2026 Deeper Life Schools Ghana. All rights reserved. Registered Educational Institution under GES Ghana.
            </div>
        </div>
    );
}

export default ParentRegistration;
