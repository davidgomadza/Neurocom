'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Brain, Zap, Cpu, Link, Link2Off, Wrench } from 'lucide-react';
import type { NeuroSimState, NeuroSimActions } from '@/hooks/use-neuro-sim';
import LogDisplay from './log-display';

interface NeuralInputPanelProps {
  state: NeuroSimState;
  actions: NeuroSimActions;
  className?: string;
}

export default function NeuralInputPanel({ state, actions, className }: NeuralInputPanelProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-primary">
          <Brain size={18} /> Neural Input Processor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <label htmlFor="thoughtInput" className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Brain Thought Command
          </label>
          <Textarea
            id="thoughtInput"
            value={state.thoughtInput}
            onChange={(e) => actions.setThoughtInput(e.target.value)}
            rows={3}
            placeholder="Think: 'call dominika', 'send message hello', 'open camera'..."
            className="bg-glass"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => actions.decodeThought('aanic')} className="btn btn-success">▶ AANIC</button>
          <button onClick={() => actions.decodeThought('cnb')} className="btn btn-warning">▶ CNB</button>
          <button onClick={actions.executeNeuralAction} className="btn btn-webrtc"><Zap size={16} /> Execute</button>
        </div>

        <Separator className="bg-white/10" />

        <h3 className="flex items-center gap-2 text-base font-semibold text-primary">
            <Cpu size={18} /> Digital Analogue Codec
        </h3>
        
        <div className="flex flex-wrap items-center gap-2">
            <button onClick={actions.attachDac} className="btn btn-success"><Link size={16}/> Attach</button>
            <button onClick={actions.detachDac} className="btn btn-danger"><Link2Off size={16}/> Detach</button>
            <button onClick={actions.calibrateDac} className="btn btn-warning"><Wrench size={16}/> Calibrate</button>
        </div>

        <div>
            <label htmlFor="neuralFreq" className="mb-1.5 block text-xs font-medium text-muted-foreground">Neural Frequency</label>
            <Select onValueChange={(v) => actions.setNeuralFreq(Number(v))} defaultValue={state.neuralFreq.toString()}>
                <SelectTrigger className="w-full bg-glass">
                    <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="8">Delta (8 Hz)</SelectItem>
                    <SelectItem value="12">Theta (12 Hz)</SelectItem>
                    <SelectItem value="20">Alpha (20 Hz)</SelectItem>
                    <SelectItem value="40">Gamma (40 Hz)</SelectItem>
                    <SelectItem value="50">Gamma+ (50 Hz)</SelectItem>
                    <SelectItem value="60">Hyper-Gamma (60 Hz)</SelectItem>
                </SelectContent>
            </Select>
        </div>
        
        <div className="rounded-lg border border-neural/20 bg-neural/5 p-3 space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Codec Status</label>
            <div className="text-sm font-semibold text-primary">{state.dac.statusText}</div>
            <div className="relative h-4 w-full rounded-full bg-black/30 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-neural to-primary transition-all duration-300" style={{ width: `${state.dac.signalStrength}%`}}></div>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white/80">{Math.round(state.dac.signalStrength)}%</div>
            </div>
        </div>

        <div>
            <label htmlFor="txPower" className="mb-1.5 block text-xs font-medium text-muted-foreground">TX Power (mW)</label>
            <Input 
                id="txPower" 
                type="number" 
                value={state.txPower}
                onChange={(e) => actions.setTxPower(Number(e.target.value))}
                min="1" 
                max="20"
                className="bg-glass"
            />
        </div>

        <Separator className="bg-white/10" />

        <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">AANIC Output</label>
            <LogDisplay logs={state.logs.aanic} placeholder="🟢 AANIC ready..." />
        </div>
        <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">CNB Output</label>
            <LogDisplay logs={state.logs.cnb} placeholder="🟡 CNB ready..." />
        </div>

      </CardContent>
    </Card>
  );
}
