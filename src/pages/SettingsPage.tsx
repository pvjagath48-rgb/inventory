import React, { useState } from 'react';
import { RefreshCcw, Save, Server, Shield, Sparkles } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { API_BASE_URL } from '@/services/apiClient';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const SettingsPage: React.FC = () => {
  const user = useNexusStore((s) => s.user);
  const updateProfile = useNexusStore((s) => s.updateProfile);
  const theme = useNexusStore((s) => s.theme);
  const updateTheme = useNexusStore((s) => s.updateTheme);
  const resetDemoData = useNexusStore((s) => s.resetDemoData);
  const replayIntro = useNexusStore((s) => s.replayIntro);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [name, setName] = useState(user?.name ?? 'Elena Vance');
  const [facility, setFacility] = useState(user?.facility ?? 'NEXUS-HQ // ZURICH BAY 01');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      facility,
      avatarInitials: name.slice(0, 2).toUpperCase(),
    });
    pushToast({ title: 'Profile Saved', message: 'Operator preferences updated.', variant: 'success' });
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      <div className="border-b border-white/8 pb-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
          SYSTEM CONFIGURATION // PREFERENCES
        </span>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
          Settings
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Operator Profile */}
        <form onSubmit={handleSaveProfile} className="nexus-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-white/8 pb-3">
            <Shield className="h-4 w-4 text-[#B6FF00]" />
            <h2 className="font-heading text-base font-bold text-[#F5F5F5]">Operator Profile</h2>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-1">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-1">Primary Facility</label>
            <input
              value={facility}
              onChange={(e) => setFacility(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <MagneticButton type="submit" size="sm">
            <Save className="h-3.5 w-3.5" /> Save Profile
          </MagneticButton>
        </form>

        {/* Visual & Motion Controls */}
        <div className="nexus-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-white/8 pb-3">
            <Sparkles className="h-4 w-4 text-[#B6FF00]" />
            <h2 className="font-heading text-base font-bold text-[#F5F5F5]">Visual & Motion Engine</h2>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-2">
              Atmospheric Glow Intensity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['subtle', 'balanced', 'hyper'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => updateTheme({ glowIntensity: lvl })}
                  className={`rounded-xl py-2 font-mono text-xs uppercase border transition ${
                    theme.glowIntensity === lvl
                      ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] font-bold'
                      : 'border-white/10 bg-[#050505] text-[#C0C0C0]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-xs text-[#C0C0C0] cursor-pointer">
            <span>Desktop Custom Green Cursor</span>
            <input
              type="checkbox"
              checked={theme.customCursor}
              onChange={(e) => updateTheme({ customCursor: e.target.checked })}
              className="accent-[#B6FF00]"
            />
          </label>
          <label className="flex items-center justify-between text-xs text-[#C0C0C0] cursor-pointer">
            <span>Reduced Motion Accessibility</span>
            <input
              type="checkbox"
              checked={theme.reducedMotion}
              onChange={(e) => updateTheme({ reducedMotion: e.target.checked })}
              className="accent-[#B6FF00]"
            />
          </label>

          <div className="pt-2">
            <MagneticButton variant="secondary" size="sm" onClick={replayIntro}>
              Replay Cinematic Intro
            </MagneticButton>
          </div>
        </div>

        {/* Future Backend Integration & Reset */}
        <div className="lg:col-span-2 nexus-glass rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#00A86B]" />
              <h2 className="font-heading text-base font-bold text-[#F5F5F5]">
                Spring Boot API Readiness & Demo Storage
              </h2>
            </div>
            <p className="text-xs text-[#858B85]">
              Service layer pre-configured for <code className="text-[#B6FF00]">{API_BASE_URL}</code>. Currently running on localStorage demonstration data.
            </p>
          </div>
          <MagneticButton
            variant="danger"
            size="sm"
            onClick={() => {
              resetDemoData();
              pushToast({
                title: 'Demo Data Restored',
                message: 'All 40 products, 10 suppliers, 20 customers, and orders reset.',
                variant: 'info',
              });
            }}
          >
            <RefreshCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};
