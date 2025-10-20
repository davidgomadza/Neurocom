'use client';

import { useNeuroSim } from '@/hooks/use-neuro-sim';

import Header from '@/components/neurocom/header';
import Footer from '@/components/neurocom/footer';
import NeuralInputPanel from '@/components/neurocom/neural-input-panel';
import VisualizerPanel from '@/components/neurocom/visualizer-panel';
import ContactsPanel from '@/components/neurocom/contacts-panel';
import XcoverPanel from '@/components/neurocom/xcover-panel';
import CallOverlay from '@/components/neurocom/call-overlay';
import { Button } from '@/components/ui/button';

export default function Home() {
  const sim = useNeuroSim();

  return (
    <div className="mx-auto my-5 max-w-[1800px] rounded-xl bg-gradient-to-b from-[rgba(255,255,255,0.02)] to-[rgba(255,255,255,0.01)] p-5 shadow-[0_8px_30px_rgba(2,6,23,0.6)]">
      <Header systemStatus={sim.state.dac.attached} />

      <main className="grid grid-cols-1 gap-4 lg:grid-cols-[320px,1fr] xl:grid-cols-[320px,1fr,380px,340px]">
        <NeuralInputPanel
          state={sim.state}
          actions={sim.actions}
          className="lg:row-span-2 xl:row-span-1"
        />
        <VisualizerPanel
          state={sim.state}
          actions={sim.actions}
          className="lg:row-span-1"
        />
        <ContactsPanel
          state={sim.state}
          actions={sim.actions}
          className="lg:row-span-2 xl:row-span-1"
        />
        <XcoverPanel actions={sim.actions} className="lg:row-span-1" />
      </main>

      <Footer />
      <CallOverlay
        callState={sim.state.call}
        onAccept={sim.actions.acceptCall}
        onReject={sim.actions.rejectCall}
      />
    </div>
  );
}
