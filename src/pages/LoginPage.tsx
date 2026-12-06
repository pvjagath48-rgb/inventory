import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { LoginScene3D } from '@/three/LoginScene3D';
import { NexusLogo } from '@/components/ui/NexusLogo';
import { SplitText } from '@/components/ui/SplitText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';
import { useNexusStore } from '@/store/useNexusStore';
import { LUXURY_EASE } from '@/animations/motion';

const loginSchema = z.object({
  email: z.string().email('Enter a valid executive email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const login = useNexusStore((s) => s.login);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'elena.vance@nexus-command.io',
      password: 'nexus-apex-2026',
      rememberMe: true,
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setSubmitting(true);
    setTimeout(() => {
      login(data.email, data.rememberMe);
      pushToast({
        title: 'Access Granted',
        message: 'Welcome back to NEXUS Command OS (Demo Session).',
        variant: 'success',
      });
      setSubmitting(false);
      navigate('/dashboard');
    }, 550);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.includes('@')) {
      pushToast({
        title: 'Invalid Email',
        message: 'Please enter a valid email address.',
        variant: 'error',
      });
      return;
    }
    pushToast({
      title: 'Recovery Link Dispatched (Mock)',
      message: `Simulated reset instructions prepared for ${resetEmail}.`,
      variant: 'info',
    });
    setForgotOpen(false);
    setResetEmail('');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050505] text-[#F5F5F5] grid lg:grid-cols-12 overflow-hidden">
      {/* LEFT SIDE — Full-screen Cinematic 3D Warehouse */}
      <div className="relative lg:col-span-7 min-h-[340px] sm:min-h-[420px] lg:min-h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="absolute inset-0">
          <LoginScene3D />
        </div>

        {/* Dark atmospheric vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-[#050505]/60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050505]/50 via-transparent to-[#050505]/80" />

        {/* Top Brand Identity */}
        <div className="relative z-10 flex items-center justify-between p-6 sm:p-10">
          <NexusLogo size={40} />
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#B6FF00]/30 bg-[#050505]/75 px-3.5 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#B6FF00] animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#B6FF00]">
              3D TELEMETRY ONLINE
            </span>
          </div>
        </div>

        {/* Bottom Editorial Headline */}
        <div className="relative z-10 flex flex-col justify-end h-[calc(100%-104px)] p-6 sm:p-10 lg:p-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 mb-5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#B6FF00]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C0C0C0]">
                Next-Gen Supply Intelligence
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl xl:text-6xl font-extrabold leading-[1.03] tracking-tight">
              <SplitText text="PRECISION CONTROL OVER EVERY ASSET." />
            </h1>

            <p className="mt-4 max-w-md text-sm sm:text-base text-[#C0C0C0]/85 leading-relaxed">
              Spatial 3D warehouse orchestration, real-time stock telemetry, and instant enterprise POS — engineered with zero visual friction.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md border-t border-white/10 pt-5">
              <div>
                <p className="font-mono text-xl font-bold text-[#B6FF00]">40+</p>
                <p className="text-[11px] text-[#858B85] uppercase tracking-wider">Active SKUs</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-[#F5F5F5]">4 ZONES</p>
                <p className="text-[11px] text-[#858B85] uppercase tracking-wider">3D Spatial Map</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-[#00A86B]">99.98%</p>
                <p className="text-[11px] text-[#858B85] uppercase tracking-wider">Sync Fidelity</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* RIGHT SIDE — Premium Login Form */}
      <div className="relative lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#050505]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(182,255,0,0.08),transparent_55%)]" />

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: LUXURY_EASE }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#B6FF00]">
              Secure Portal // Mock Auth
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
              Command Sign In
            </h2>
            <p className="mt-1.5 text-sm text-[#858B85]">
              Enter your credentials to initialize the NEXUS workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#C0C0C0] mb-2">
                Executive Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
                <input
                  id="login-email"
                  type="email"
                  {...register('email')}
                  placeholder="name@nexus-command.io"
                  className="w-full rounded-xl border border-white/12 bg-[#0A0D0B] pl-10 pr-4 py-3 text-sm text-[#F5F5F5] placeholder-[#858B85]/60 focus:border-[#B6FF00] focus:outline-none focus:ring-1 focus:ring-[#B6FF00]/50 transition"
                />
              </div>
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-1.5 text-xs text-[#FF3B5C]"
                  >
                    {errors.email.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#C0C0C0] mb-2">
                Access Key
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-white/12 bg-[#0A0D0B] pl-10 pr-11 py-3 text-sm text-[#F5F5F5] placeholder-[#858B85]/60 focus:border-[#B6FF00] focus:outline-none focus:ring-1 focus:ring-[#B6FF00]/50 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#858B85] hover:text-[#B6FF00] transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-1.5 text-xs text-[#FF3B5C]"
                  >
                    {errors.password.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer text-[#C0C0C0]">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="h-4 w-4 rounded border-white/20 bg-[#101510] accent-[#B6FF00]"
                />
                <span>Remember session</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-[#B6FF00] hover:underline font-medium"
              >
                Forgot password?
              </button>
            </div>

            <MagneticButton
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full justify-between px-6"
            >
              <span>{submitting ? 'AUTHENTICATING...' : 'ENTER COMMAND CENTER'}</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => {
                setValue('email', 'elena.vance@nexus-command.io');
                setValue('password', 'nexus-apex-2026');
              }}
              className="w-full rounded-xl border border-white/10 bg-[#101510]/60 py-2.5 px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C0C0C0] hover:border-[#B6FF00]/40 hover:text-[#B6FF00] transition flex items-center justify-center gap-2"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Fill Demo Executive Credentials
            </button>
          </form>

          <div className="mt-8 rounded-xl border border-white/8 bg-[#0A0D0B]/90 p-4 flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-[#00A86B] shrink-0 mt-0.5" />
            <div className="text-xs text-[#858B85] leading-relaxed">
              <span className="text-[#F5F5F5] font-medium">Frontend Demonstration Environment.</span>{' '}
              Authentication is simulated locally with Zustand + localStorage persistence, pre-wired for future Spring Boot JWT integration.
            </div>
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Credential Recovery"
        subtitle="Frontend mock recovery workflow"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <p className="text-sm text-[#C0C0C0]">
            Enter your registered operator email to trigger a simulated recovery token dispatch.
          </p>
          <input
            type="email"
            required
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="operator@nexus-command.io"
            className="w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B6FF00] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <MagneticButton variant="ghost" onClick={() => setForgotOpen(false)}>
              Cancel
            </MagneticButton>
            <MagneticButton type="submit">Send Recovery Link</MagneticButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
