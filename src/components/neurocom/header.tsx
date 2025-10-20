import { cn } from '@/lib/utils';
import { BrainCircuit } from 'lucide-react';

interface HeaderProps {
  systemStatus: boolean;
}

export default function Header({ systemStatus }: HeaderProps) {
  return (
    <header className="mb-5 flex flex-wrap items-center gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#06263a] via-accent to-webrtc text-lg font-bold text-white">
        <BrainCircuit size={32} />
      </div>
      <div className="flex-1">
        <h1 className="bg-gradient-to-r from-primary via-accent to-webrtc bg-clip-text text-2xl font-bold text-transparent">
          NeuroCom — Brain-Controlled WebRTC Mobile System
        </h1>
        <div className="text-sm text-muted-foreground">
          Advanced Neural Processing + Peer-to-Peer Communication • Think-to-Call • Brain-Controlled Messaging
        </div>
      </div>
      <div className="text-right">
        <div className="inline-flex items-center gap-2 rounded-full border border-neural/30 bg-neural/15 px-3 py-1.5">
          <span
            className={cn(
              'h-2.5 w-2.5 rounded-full shadow-[0_0_8px_var(--tw-shadow-color)] status-indicator-pulse',
              systemStatus ? 'bg-success shadow-success' : 'bg-muted shadow-muted'
            )}
          />
          <span className="text-sm font-medium">NEURAL + WebRTC</span>
        </div>
        <div className="mt-1.5 text-xs text-muted-foreground">David Gomadza • V3.0</div>
      </div>
    </header>
  );
}
