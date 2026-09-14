import React, { useState, useEffect } from 'react';
import {
    GraduationCap,
    Lock,
    Mail,
    Eye,
    EyeOff,
    ShieldCheck,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    User as UserIcon,
    Award,
    HelpCircle,
    RefreshCw,
    X,
    BookOpen,
    Smartphone,
    ShieldAlert
} from 'lucide-react';
import { User, RoleType } from '../../types';
import { ValidatedInput } from '../common/ValidatedInput';
import { validateEmail, validateGhanaPhone, validatePassword } from '../../utils/validation';

interface LoginPageProps {
    onLoginSuccess: (user: User) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
    const [authMode, setAuthMode] = useState<'standard' | 'student_parent'>('standard');

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [parentEmail, setParentEmail] = useState('');
    const [parentPassword, setParentPassword] = useState('');
    const [studentIndex, setStudentIndex] = useState('');
    const [selectedRole, setSelectedRole] = useState<RoleType>('SUPER_ADMIN');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Modals
    const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [resetSent, setResetSent] = useState(false);
    const [showHelpModal, setShowHelpModal] = useState(false);

    // Active announcement slide index
    const [activeNewsIndex, setActiveNewsIndex] = useState(0);

    const schoolAnnouncements = [
        {
            title: "BECE & WASSCE Academic Distinction 2026",
            subtitle: "Deeper Life Schools Ghana ranks in top 1% nationwide with 100% distinction pass rate.",
            tag: "ACADEMIC FEAT",
        },
        {
            title: "Multi-Campus STEM & Robotics Fair",
            subtitle: "Accra, Kumasi & Takoradi campuses showcase AI & Smart Agricultural Robotics projects.",
            tag: "INNOVATION",
        },
        {
            title: "Instant Mobile Money Fee Payment",
            subtitle: "Parents can now pay school fees seamlessly via MTN MoMo, Telecel Cash & Bank Direct Pay.",
            tag: "PORTAL UPDATE",
        }
    ];

    // Carousel auto rotation
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveNewsIndex((prev) => (prev + 1) % schoolAnnouncements.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');
        setIsLoading(true);

        setTimeout(() => {
            if (authMode === 'standard') {
                if (!email) {
                    setIsLoading(false);
                    setErrorMessage('Please enter your institutional email address.');
                    return;
                }
            } else if (authMode === 'student_parent') {
                if (!parentEmail && !studentIndex) {
                    setIsLoading(false);
                    setErrorMessage('Please provide your registered Parent Email or Student Admission ID.');
                    return;
                }
                if (!parentPassword) {
                    setIsLoading(false);
                    setErrorMessage('Please enter your Parent Portal secret password or security PIN.');
                    return;
                }
            }

            executeLogin();
        }, 500);
    };

    const executeLogin = async () => {
        try {
            const { api } = await import('../../lib/api');

            let authRes: any;
            let loginEmail = email;

            if (authMode === 'student_parent') {
                const targetParentEmail = parentEmail || 'parent.owusu@gmail.com';
                const targetPassword = parentPassword || 'AdminPass2026!';
                authRes = await api.auth.parentLogin({
                    parentEmail: targetParentEmail,
                    password: targetPassword,
                    studentId: studentIndex || 'STU-2026-001'
                });
                loginEmail = targetParentEmail;
            } else {
                authRes = await api.auth.login({ email, password });
            }

            if (authRes && authRes.accessToken) {
                localStorage.setItem('dl_access_token', authRes.accessToken);
            }

            let fullName = authRes?.user?.fullName || (loginEmail ? loginEmail.split('@')[0] : 'Parent');
            let role: RoleType = authRes?.user?.role || (authMode === 'student_parent' ? 'PARENT' : selectedRole);
            let branchId = authRes?.user?.branchId || 'br-accra';
            let branchName = authRes?.user?.branchName || 'Accra Central Campus';

            const authenticatedUser: User = {
                id: authRes?.user?.id || `usr-${Date.now()}`,
                username: loginEmail ? loginEmail.split('@')[0] : 'parent',
                fullName,
                email: loginEmail || authRes?.user?.email || '',
                role,
                permissions: authRes?.user?.permissions || ['read:results', 'pay:fees'],
                branchId,
                branchName,
                classesAssigned: authRes?.user?.classesAssigned || (role === 'TEACHER' ? ['JHS 1 Gold', 'JHS 2 Blue'] : undefined),
                subjectsAssigned: authRes?.user?.subjectsAssigned || (role === 'TEACHER' ? ['Core Mathematics', 'ICT & Coding'] : undefined),
            };

            // Save user profile for persistence across sessions
            localStorage.setItem('dl_user_profile', JSON.stringify(authenticatedUser));
            setIsLoading(false);
            onLoginSuccess(authenticatedUser);
        } catch (e: any) {
            console.error('❌ Login authentication error:', e);
            setErrorMessage(e?.message || 'Parent portal login failed. Please check your credentials and secret password.');
            setIsLoading(false);
        }
    };


    // Forgot password OTP flow states
    const [resetStep, setResetStep] = useState<1 | 2 | 3>(1);
    const [resetOtp, setResetOtp] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');

        try {
            const { api } = await import('../../lib/api');

            if (resetStep === 1) {
                if (!resetEmail) return;
                setResetSent(true);
                const res = await api.passwordReset.requestOtp(resetEmail);
                setResetSent(false);
                if (res?.otpSent) {
                    setResetStep(2);
                    setSuccessMessage('A 6-digit OTP has been sent to ' + resetEmail);
                }
            } else if (resetStep === 2) {
                if (!resetOtp || resetOtp.length !== 6) {
                    setErrorMessage('Please enter the 6-digit OTP code.');
                    return;
                }
                const res = await api.passwordReset.verifyOtp(resetEmail, resetOtp);
                if (res?.verified) {
                    setResetToken(res.resetToken);
                    setResetStep(3);
                    setSuccessMessage('OTP verified! Now set your new password.');
                }
            } else if (resetStep === 3) {
                if (!newPassword || newPassword.length < 6) {
                    setErrorMessage('Password must be at least 6 characters.');
                    return;
                }
                if (newPassword !== confirmPassword) {
                    setErrorMessage('Passwords do not match.');
                    return;
                }
                const res = await api.passwordReset.resetPassword(resetEmail, resetToken, newPassword);
                if (res?.success) {
                    setShowForgotPasswordModal(false);
                    setResetStep(1);
                    setResetEmail('');
                    setResetOtp('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setSuccessMessage('Password reset successfully! You can now log in with your new password.');
                }
            }
        } catch (err: any) {
            setResetSent(false);
            setErrorMessage(err?.message || 'Password reset failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-slate-100 via-sky-50/50 to-slate-100 flex flex-col justify-between relative overflow-y-auto font-sans text-slate-800">
            {/* Soft Ambient Light Glows */}
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-sky-200/30 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-amber-200/25 rounded-full blur-[140px] pointer-events-none" />

            {/* Top Navigation Bar Header */}
            <header className="w-full p-3 md:px-8 flex justify-between items-center z-20 border-b border-sky-900/10 bg-white/95 backdrop-blur-md shadow-sm flex-shrink-0 relative">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white p-0.5 shadow-md flex items-center justify-center border-2 border-pink-500">
                        <img src="/logo.png" alt="DL Schools Logo" className="w-full h-full object-contain" />
                    </div>
                    <div>
                        <div className="font-serif font-black tracking-wider text-base md:text-lg text-slate-900 flex items-center gap-2">
                            DEEPER LIFE INTERNATIONAL SCHOOL
                            <span className="text-[10px] px-2.5 py-0.5 bg-pink-100 border border-pink-300 text-pink-700 rounded-full font-mono font-bold">
                                GHANA
                            </span>
                        </div>
                        <p className="text-[10px] text-sky-700 font-extrabold tracking-widest uppercase flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 inline-block" />
                            LEADERSHIP WITH DISTINCTION
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 md:gap-4">
                    <button
                        onClick={() => {
                            window.history.pushState(null, '', '/admissions');
                            window.dispatchEvent(new PopStateEvent('popstate'));
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white border border-blue-500 text-xs font-bold shadow-md hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
                    >
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>Online Admissions 2026/2027</span>
                    </button>
                    <button
                        onClick={() => setShowHelpModal(true)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-sky-800 hover:border-sky-400 shadow-sm transition-all cursor-pointer"
                    >
                        <HelpCircle className="w-4 h-4 text-sky-600" />
                        <span className="hidden sm:inline">IT Helpdesk & Support</span>
                    </button>
                    <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-sky-800 bg-sky-50 border border-sky-200 px-3.5 py-2 rounded-xl font-semibold">
                        <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                        Term 3, 2025/2026 Session
                    </div>
                </div>
            </header>

            {/* Main Section Positioned Right Below Header - Centered & Prominent */}
            <main className="w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10 z-10 flex-1 flex items-center justify-center">
                {/* Main Login Card Container (Left Visual Panel & Right Form Panel) */}
                <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 grid grid-cols-1 lg:grid-cols-12 overflow-hidden relative min-h-[540px]">

                    {/* Left Visual Panel — Classroom Photo (5 columns) */}
                    <div className="lg:col-span-5 flex flex-col justify-between relative overflow-hidden text-white min-h-[480px]">
                        {/* Classroom photo fills the entire panel */}
                        <img
                            src="/classroom.jpg"
                            alt="DL Schools classroom"
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                        {/* Dark gradient overlay for readability */}
                        <div className="absolute inset-0 bg-gradient-to-t from-sky-950/90 via-sky-950/40 to-sky-950/20 pointer-events-none" />

                        {/* School Motto — top overlay */}
                        <div className="relative z-10 p-5 md:p-6">
                            <div className="inline-block bg-sky-950/60 backdrop-blur-sm border border-pink-500/40 rounded-2xl px-4 py-2.5">
                                <span className="text-[10px] font-extrabold tracking-widest text-pink-300 uppercase block mb-0.5">School Motto</span>
                                <p className="text-sm md:text-base font-serif font-black text-white leading-snug drop-shadow">
                                    "Leadership with Distinction"
                                </p>
                            </div>
                        </div>

                        {/* Spacer pushes caption to bottom */}
                        <div className="flex-1" />

                        {/* Bottom caption + security bar */}
                        <div className="relative z-10 px-5 md:px-6 pb-5 space-y-2">
                            <div className="inline-flex items-center gap-2 bg-sky-950/70 backdrop-blur-sm border border-pink-500/30 rounded-xl px-3.5 py-1.5">
                                <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse flex-shrink-0" />
                                <span className="text-xs font-bold text-sky-100 tracking-wide">Empowering Future Leaders — Leadership with Distinction</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-sky-200 font-medium px-1">
                                <span className="flex items-center gap-1.5 text-pink-300 font-semibold">
                                    <ShieldCheck className="w-3.5 h-3.5 text-pink-400" /> GES & 256-Bit Encrypted
                                </span>
                                <span className="font-mono text-[10px] text-sky-300">v2.4 SMS Engine</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Form & Auth Tabs Section (7 columns) - CLEAN WHITE DESIGN */}
                    <div className="lg:col-span-7 p-6 md:p-10 lg:p-12 flex flex-col justify-center bg-white">
                        <div className="w-full max-w-xl mx-auto space-y-6">

                            {/* Authentication Mode Select Tabs */}
                            <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setAuthMode('standard')}
                                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${authMode === 'standard'
                                        ? 'bg-sky-700 text-white shadow-md'
                                        : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                >
                                    <Lock className="w-4 h-4" />
                                    <span>Staff & Admin Portal</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setAuthMode('student_parent')}
                                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${authMode === 'student_parent'
                                        ? 'bg-sky-700 text-white shadow-md'
                                        : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                >
                                    <UserIcon className="w-4 h-4" />
                                    <span>Parent & Student Portal</span>
                                </button>
                            </div>

                            {/* Title Header */}
                            <div>
                                <h3 className="text-xl md:text-2xl font-serif font-extrabold text-slate-900">
                                    {authMode === 'standard' && 'Institutional Sign In'}
                                    {authMode === 'student_parent' && 'Parent & Student Portal Access'}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {authMode === 'standard' && 'Sign in with your institutional credentials to auto-route to your assigned campus.'}
                                    {authMode === 'student_parent' && 'Enter your registered Parent Email and Access Password / PIN.'}
                                </p>
                            </div>

                            {/* Alert Banners */}
                            {errorMessage && (
                                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                                    <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            {successMessage && (
                                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                    <span>{successMessage}</span>
                                </div>
                            )}

                            {/* MODE 1: STANDARD STAFF & ADMIN LOGIN FORM */}
                            {authMode === 'standard' && (
                                <form onSubmit={handleLoginSubmit} className="space-y-3.5">

                                    {/* Email Input */}
                                    <ValidatedInput
                                        label="Institutional Email / Username"
                                        type="email"
                                        required
                                        value={email}
                                        onValueChange={setEmail}
                                        validator={validateEmail}
                                        placeholder="e.g. admin@dlschools.edu.gh"
                                    />

                                    {/* Password Input */}
                                    <ValidatedInput
                                        label="Password"
                                        type="password"
                                        required
                                        value={password}
                                        onValueChange={setPassword}
                                        validator={validatePassword}
                                        placeholder="••••••••••••"
                                    />

                                    {/* Remember Session */}
                                    <div className="flex items-center justify-between pt-0.5">
                                        <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 font-medium">
                                            <input
                                                type="checkbox"
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                className="w-4 h-4 accent-sky-600 rounded border-slate-300 cursor-pointer"
                                            />
                                            <span>Keep session active (30 Days)</span>
                                        </label>

                                        <span className="text-[10px] text-sky-800 font-mono flex items-center gap-1 font-semibold">
                                            <ShieldCheck className="w-3 h-3 text-sky-600" /> SSL 256-Bit
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <button type="button" onClick={() => setShowForgotPasswordModal(true)}
                                            className="text-[11px] text-sky-700 hover:text-sky-900 font-semibold underline cursor-pointer">
                                            Forgot Password?
                                        </button>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full py-3 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 text-white font-extrabold text-sm rounded-xl shadow-lg hover:shadow-sky-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 border-b-2 border-pink-500"
                                    >
                                        {isLoading ? (
                                            <span className="flex items-center gap-2">
                                                <RefreshCw className="w-4 h-4 animate-spin text-pink-300" />
                                                Authenticating DL Credentials...
                                            </span>
                                        ) : (
                                            <>
                                                <span>Sign In To Portal Dashboard</span>
                                                <ArrowRight className="w-4 h-4 text-pink-200" />
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}

                            {/* MODE 2: PARENT & STUDENT SECURE PORTAL LOGIN */}
                            {authMode === 'student_parent' && (
                                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                                    <ValidatedInput
                                        label="Registered Parent Email / Parent ID"
                                        type="email"
                                        required
                                        value={parentEmail}
                                        onValueChange={(val) => {
                                            setParentEmail(val);
                                            setSelectedRole('PARENT');
                                        }}
                                        validator={validateEmail}
                                        placeholder="e.g. parent.owusu@gmail.com"
                                        helperText="Registered email address linked to your child's student record."
                                    />

                                    <ValidatedInput
                                        label="Parent Access Password / Security PIN"
                                        type="password"
                                        required
                                        value={parentPassword}
                                        onValueChange={setParentPassword}
                                        validator={validatePassword}
                                        placeholder="••••••••••••"
                                        helperText="Secret password or PIN issued by the school administration."
                                    />

                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full py-3 bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-1 border-b-2 border-pink-500"
                                    >
                                        {isLoading ? (
                                            <span>Authenticating Parent Portal Credentials...</span>
                                        ) : (
                                            <>
                                                <span>Access Secure Parent Portal</span>
                                                <ArrowRight className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}

                        </div>
                    </div>
                </div>
            </main>

            {/* Bottom Footer for Clean Framing */}
            <footer className="w-full py-2 px-4 text-center text-[11px] text-slate-500 font-medium z-10 flex-shrink-0 mt-auto">
                <p>© {new Date().getFullYear()} Deeper Life International School, Ghana. All rights reserved.</p>
            </footer>

            {/* MODAL 1: FORGOT PASSWORD */}
            {showForgotPasswordModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 relative animate-in zoom-in-95 text-slate-900">
                        <button
                            onClick={() => { setShowForgotPasswordModal(false); setResetStep(1); setResetOtp(''); setNewPassword(''); setConfirmPassword(''); }}
                            className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200 flex items-center justify-center">
                            <Mail className="w-6 h-6" />
                        </div>

                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900">
                                Self-Service Password Reset
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                                {resetStep === 1 && 'Enter your registered email address. A 6-digit OTP will be sent via SMS/Email.'}
                                {resetStep === 2 && 'Enter the 6-digit OTP code sent to your registered email/phone.'}
                                {resetStep === 3 && 'OTP verified! Create your new secure password below.'}
                            </p>
                            {/* Step indicator */}
                            <div className="flex items-center gap-2 mt-3">
                                {[1, 2, 3].map(s => (
                                    <div key={s} className={`flex items-center gap-1.5 text-[10px] font-bold ${resetStep >= s ? 'text-sky-700' : 'text-slate-300'}`}>
                                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${resetStep >= s ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-400'}`}>{s}</span>
                                        <span className="hidden sm:inline">{s === 1 ? 'Email' : s === 2 ? 'OTP' : 'Password'}</span>
                                        {s < 3 && <span className={`w-6 h-0.5 ${resetStep > s ? 'bg-sky-700' : 'bg-slate-200'}`} />}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                            {resetStep === 1 && (
                                <div>
                                    <label className="text-xs font-bold text-slate-700 mb-1 block">Institutional Email</label>
                                    <input type="email" required value={resetEmail} onChange={(e) => setResetEmail(e.target.value)}
                                        placeholder="yourname@dlschools.edu.gh"
                                        className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none" />
                                </div>
                            )}

                            {resetStep === 2 && (
                                <div>
                                    <label className="text-xs font-bold text-slate-700 mb-1 block">6-Digit OTP Code</label>
                                    <input type="text" required maxLength={6} value={resetOtp} onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="e.g. 482917"
                                        className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-lg text-center font-mono font-bold tracking-[0.5em] text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none" />
                                    <p className="text-[10px] text-slate-400 mt-1">Check your registered email/phone for the code. Expires in 10 minutes.</p>
                                </div>
                            )}

                            {resetStep === 3 && (
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-xs font-bold text-slate-700 mb-1 block">New Password</label>
                                        <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Minimum 6 characters"
                                            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-700 mb-1 block">Confirm New Password</label>
                                        <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Re-enter password"
                                            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none" />
                                    </div>
                                </div>
                            )}

                            <button type="submit" disabled={resetSent}
                                className="w-full py-3 bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer">
                                {resetSent ? 'Sending...' : resetStep === 1 ? 'Send OTP Code' : resetStep === 2 ? 'Verify OTP' : 'Reset Password'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: IT HELPDESK & SUPPORT */}
            {showHelpModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 relative animate-in zoom-in-95 text-slate-900">
                        <button
                            onClick={() => setShowHelpModal(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-sky-50 text-sky-700 border border-sky-200 rounded-2xl">
                                <HelpCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-serif text-base font-bold text-slate-900">
                                    DL Schools IT Helpdesk
                                </h3>
                                <p className="text-xs text-slate-500">Technical Support & Portal Credentials</p>
                            </div>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                                <div>
                                    <span className="text-slate-500 block text-[10px]">National IT Hotline</span>
                                    <span className="font-mono text-sky-800 font-bold">+233 24 000 0000 / +233 30 234 5678</span>
                                </div>
                                <Smartphone className="w-4 h-4 text-sky-600" />
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                                <div>
                                    <span className="text-slate-500 block text-[10px]">Support Email</span>
                                    <span className="font-mono text-slate-800 font-semibold">support@dlschools.edu.gh</span>
                                </div>
                                <Mail className="w-4 h-4 text-sky-600" />
                            </div>

                            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between text-sky-800 text-[11px]">
                                <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                                    All Regional Portal Services Operational
                                </span>
                                <span className="font-mono text-[10px] font-semibold">99.9% Uptime</span>
                            </div>
                        </div>

                        <button
                            onClick={() => setShowHelpModal(false)}
                            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                        >
                            Close Help Window
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default LoginPage;
