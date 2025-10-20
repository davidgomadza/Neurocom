import { cn } from '@/lib/utils';

interface LogDisplayProps {
  logs: string[];
  className?: string;
  placeholder?: string;
}

export default function LogDisplay({ logs, className, placeholder = "Log empty..." }: LogDisplayProps) {
  return (
    <div
      className={cn(
        "log-display h-36 overflow-y-auto rounded-lg border border-white/5 bg-black/30 p-2.5 font-mono text-xs text-primary/70",
        className
      )}
    >
      {logs.length === 0 ? (
        <span className="text-muted-foreground">{placeholder}</span>
      ) : (
        logs.map((log, index) => (
          <div key={index}>{log}</div>
        ))
      )}
    </div>
  );
}
