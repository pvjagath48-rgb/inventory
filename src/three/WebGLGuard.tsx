import React from 'react';

interface State {
  hasError: boolean;
}

export class WebGLGuard extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full items-center justify-center bg-[#050505] p-8 text-center">
            <div className="nexus-glass rounded-2xl p-6 max-w-md border border-[#B6FF00]/20">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B6FF00]">
                3D Viewport Fallback
              </p>
              <p className="mt-2 text-sm text-[#C0C0C0]">
                Hardware-accelerated WebGL is unavailable in this environment. Standard telemetry views remain active.
              </p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
