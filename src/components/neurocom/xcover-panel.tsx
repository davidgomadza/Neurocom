'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Smartphone, TestTube2 } from 'lucide-react';
import type { NeuroSimActions } from '@/hooks/use-neuro-sim';
import { XCOVER_KEY_CODES } from '@/lib/constants';

interface XcoverPanelProps {
  actions: NeuroSimActions;
  className?: string;
}

const ButtonGroup = ({ title, category, onTest }: { title: string; category: string; onTest: (key: number, code: string, action: string) => void; }) => (
  <div>
    <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{title}</label>
    <div className="grid grid-cols-2 gap-1.5">
      {Object.entries(XCOVER_KEY_CODES)
        .filter(([, value]) => value.category === category)
        .map(([key, value]) => (
          <button
            key={key}
            onClick={() => onTest(Number(key), value.code, value.action)}
            className="btn btn-primary h-auto py-1.5 text-xs font-normal"
          >
            {value.action}
          </button>
        ))}
    </div>
  </div>
);

export default function XcoverPanel({ actions, className }: XcoverPanelProps) {

  const handleTest = (key: number, code: string, action: string) => {
    actions.runXcoverTest(key, code, action);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="rounded-lg border border-danger/30 bg-gradient-to-br from-danger/10 to-warning/10 p-3">
          <CardTitle className="flex items-center gap-2 text-base text-red-300">
            <Smartphone size={18} /> Xcover4 Direct
          </CardTitle>
          <p className="text-sm text-muted-foreground">Neural Key Code Testing</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ButtonGroup title="🔐 System" category="system" onTest={handleTest} />
        <ButtonGroup title="📞 Phone" category="phone" onTest={handleTest} />
        <ButtonGroup title="📧 Messages" category="messages" onTest={handleTest} />
        <ButtonGroup title="📸 Camera" category="camera" onTest={handleTest} />
        <ButtonGroup title="🎵 Media" category="media" onTest={handleTest} />
        <ButtonGroup title="🧮 Utility" category="utility" onTest={handleTest} />
        <ButtonGroup title="⚙️ Nav" category="nav" onTest={handleTest} />
        
        <Separator className="bg-white/10" />
        
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">🧪 Test Log</label>
          <div className="log-display h-28 overflow-y-auto rounded-lg border border-white/5 bg-black/30 p-2.5 font-mono text-xs text-primary/70">
            {actions.getLogs().prototype.length === 0 ? (
                <span className="text-muted-foreground">🟢 Xcover ready...</span>
            ) : (
                actions.getLogs().prototype.map((log, index) => (
                <div key={index}>{log}</div>
                ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
