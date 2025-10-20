import { cn } from '@/lib/utils';
import type { CallState } from '@/lib/types';
import { Phone, PhoneOff } from 'lucide-react';

interface CallOverlayProps {
  callState: CallState;
  onAccept: () => void;
  onReject: () => void;
}

export default function CallOverlay({ callState, onAccept, onReject }: CallOverlayProps) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-50 items-center justify-center bg-black/95',
        callState.active ? 'flex' : 'hidden'
      )}
    >
      <div className="flex w-full max-w-md flex-col items-center rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-card to-[#1a1f35] p-10 text-center">
        <div className="mb-5 text-3xl font-bold">{callState.callerName}</div>
        <div className="mb-8 text-lg text-muted-foreground">{callState.status}</div>
        <div className="flex gap-4">
          {callState.type === 'incoming' && (
            <button
              onClick={onAccept}
              className="btn btn-success flex h-16 w-16 items-center justify-center rounded-full text-2xl"
              aria-label="Accept call"
            >
              <Phone />
            </button>
          )}
          <button
            onClick={onReject}
            className="btn btn-danger flex h-16 w-16 items-center justify-center rounded-full text-2xl"
            aria-label="Reject or end call"
          >
            <PhoneOff />
          </button>
        </div>
      </div>
    </div>
  );
}
