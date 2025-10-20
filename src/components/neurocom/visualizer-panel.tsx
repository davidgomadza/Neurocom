'use client';
import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { BarChart, Waves, AlertTriangle, Trash2, AudioWaveform, Zap, UserCheck } from 'lucide-react';
import type { NeuroSimState, NeuroSimActions } from '@/hooks/use-neuro-sim';
import LogDisplay from './log-display';

interface VisualizerPanelProps {
  state: NeuroSimState;
  actions: NeuroSimActions;
  className?: string;
}

export default function VisualizerPanel({ state, actions, className }: VisualizerPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const drawWave = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.scale(dpr, dpr);

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const seedStr = state.lastCommand;
      const seed = (seedStr || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      const frequency = state.neuralFreq;
      const syncLevel = Number(state.neuralStats.sync.replace('%', '')) / 100;

      // Main waveform
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(110, 231, 183, ${0.7 + syncLevel * 0.3})`;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = x / w;
        const wave1 = Math.sin(t * frequency * 0.5 + seed * 0.0001) * (h * 0.15);
        const wave2 = Math.sin(t * frequency * 0.3 + seed * 0.00007) * (h * 0.08);
        const wave3 = Math.cos(t * frequency * 0.7 + seed * 0.00013) * (h * 0.05);
        const noise = (Math.random() - 0.5) * (h * 0.02) * (1 - syncLevel);
        const y = h * 0.5 + wave1 + wave2 + wave3 + noise;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Harmonics
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = x / w;
        const y = h * 0.5 + Math.sin(t * frequency * 0.8 + seed * 0.0002) * (h * 0.1);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // WebRTC indicator
      if (state.webrtc.dataChannel && state.webrtc.dataChannel.readyState === 'open') {
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const t = x / w;
          const y = h * 0.5 + Math.cos(t * 20 + Date.now() * 0.005) * (h * 0.05);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if(state.isStreaming) {
        animationFrameId = requestAnimationFrame(drawWave);
      }
    };
    
    drawWave();

    return () => {
      if(animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    }
  }, [state.neuralStats, state.lastCommand, state.neuralFreq, state.webrtc.dataChannel, state.isStreaming]);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-primary">
          <BarChart size={18} /> Neural Visualizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <canvas ref={canvasRef} className="h-36 w-full rounded-lg border border-white/5 bg-gradient-to-b from-[#041021] to-[#071424]"></canvas>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-md bg-black/25 p-2 text-center">
            <div className="text-lg font-bold text-primary">{state.neuralStats.impulse}</div>
            <div className="text-xs text-muted-foreground">Impulse</div>
          </div>
          <div className="rounded-md bg-black/25 p-2 text-center">
            <div className="text-lg font-bold text-primary">{state.neuralStats.actionPotential}</div>
            <div className="text-xs text-muted-foreground">Action (mV)</div>
          </div>
          <div className="rounded-md bg-black/25 p-2 text-center">
            <div className="text-lg font-bold text-primary">{state.neuralStats.sync}</div>
            <div className="text-xs text-muted-foreground">Sync</div>
          </div>
        </div>

        <Separator className="bg-white/10" />

        <h3 className="flex items-center gap-2 text-base font-semibold text-primary">
          <UserCheck size={18} /> Neural App Matches
        </h3>
        <div className="log-display max-h-40 space-y-1.5 overflow-y-auto pr-1">
          {state.decodedApps.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Process thought to see matches...
            </div>
          ) : (
            state.decodedApps.map((app, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg bg-white/5 p-2 transition-colors hover:bg-primary/10"
              >
                <div>
                  <div className="font-semibold">{app.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Impulse {app.impulse} • Δ{app.diff.toFixed(1)} •{' '}
                    <span style={{color: app.confidence > 80 ? 'var(--success)' : app.confidence > 50 ? 'var(--warning)' : 'var(--danger)'}}>
                      {app.confidence.toFixed(0)}%
                    </span>
                  </div>
                </div>
                <button onClick={() => actions.runApp(app.code, app.name)} className="btn btn-primary h-8 px-3 text-xs">Run</button>
              </div>
            ))
          )}
        </div>

        <Separator className="bg-white/10" />

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={actions.toggleStream} className="btn btn-primary"><Waves size={16}/> Stream</button>
          <button onClick={actions.playVoice} className="btn btn-primary"><AudioWaveform size={16}/> Voice</button>
          <button onClick={actions.triggerEmergency} className="btn btn-danger"><AlertTriangle size={16}/> Emergency</button>
          <button onClick={actions.clearLogs} className="btn btn-primary"><Trash2 size={16}/> Clear</button>
        </div>

        <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">System Event Log</label>
            <LogDisplay logs={state.logs.system} placeholder="🟢 [INIT] Neural-WebRTC system initialized." />
        </div>
      </CardContent>
    </Card>
  );
}
