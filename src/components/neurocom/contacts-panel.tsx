'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Clipboard,
  ClipboardPaste,
  Phone,
  PhoneOff,
  Plus,
  Send,
  Trash2,
  Share2,
  PlugZap,
  RadioTower
} from 'lucide-react';
import type { NeuroSimState, NeuroSimActions } from '@/hooks/use-neuro-sim';

interface ContactsPanelProps {
  state: NeuroSimState;
  actions: NeuroSimActions;
  className?: string;
}

export default function ContactsPanel({ state, actions, className }: ContactsPanelProps) {
  const selectedContact = state.contacts.find(c => c.id === state.selectedContactId);

  const handleSendMessage = () => {
    actions.sendMessage();
  };
  
  const handleMessageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    actions.setMessageInput(e.target.value);
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-primary">
          <RadioTower size={18} /> Contacts & WebRTC
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={state.newContactName}
            onChange={(e) => actions.setNewContactName(e.target.value)}
            placeholder="Contact name"
            className="flex-1 bg-glass"
          />
          <button onClick={actions.addContact} className="btn btn-success">
            <Plus size={16} />
          </button>
        </div>

        <div className="log-display max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {state.contacts.length === 0 ? (
             <div className="py-10 text-center text-sm text-muted-foreground">No contacts yet</div>
          ) : state.contacts.map(contact => (
            <div
              key={contact.id}
              className={`cursor-pointer rounded-lg border p-2 transition-colors ${
                state.selectedContactId === contact.id
                  ? 'border-webrtc/60 bg-webrtc/10'
                  : 'border-transparent bg-white/5 hover:border-primary/20 hover:bg-primary/5'
              }`}
              onClick={() => actions.selectContact(contact.id)}
            >
              <div className="flex items-center justify-between">
                <div className="font-semibold">{contact.name}</div>
                <div className="flex items-center gap-1">
                  <button onClick={(e) => {e.stopPropagation(); actions.initiateCall()}} className="btn btn-success h-7 w-7 p-0 text-xs"><Phone size={14}/></button>
                  <button onClick={(e) => { e.stopPropagation(); actions.deleteContact(contact.id)}} className="btn btn-danger h-7 w-7 p-0 text-xs"><Trash2 size={14}/></button>
                </div>
              </div>
              <div className="font-mono text-xs text-muted-foreground">{contact.token}</div>
            </div>
          ))}
        </div>

        <Separator className="bg-white/10" />

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-primary">WebRTC Status</h3>
          <div className="flex gap-4 rounded-lg border border-webrtc/20 bg-webrtc/5 p-2.5">
            <div className="flex-1 text-center">
              <div className="text-xs text-muted-foreground">Connection</div>
              <div className="mt-1 text-sm font-semibold" style={{color: state.webrtc.connStatus === 'connected' ? 'var(--success)' : 'var(--muted)'}}>{state.webrtc.connStatus}</div>
            </div>
            <div className="flex-1 text-center">
              <div className="text-xs text-muted-foreground">Data Channel</div>
              <div className="mt-1 text-sm font-semibold" style={{color: state.webrtc.dcStatus === 'open' ? 'var(--success)' : 'var(--muted)'}}>{state.webrtc.dcStatus}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={actions.createOffer} className="btn btn-webrtc w-full"><Share2 size={16}/> Create Offer</button>
          <button onClick={actions.createAnswer} className="btn btn-webrtc w-full"><PlugZap size={16}/> Create Answer</button>
        </div>
        
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Signaling Data</label>
          <Textarea 
            value={state.webrtc.signalingData} 
            readOnly 
            placeholder="Click Create Offer/Answer to generate..." 
            className="h-24 bg-[rgba(0,0,0,0.3)] font-mono text-xs text-webrtc/80" 
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={actions.copySignal} className="btn btn-primary w-full"><Clipboard size={16}/> Copy</button>
          <button onClick={actions.pasteAndConnect} className="btn btn-primary w-full"><ClipboardPaste size={16}/> Paste & Connect</button>
        </div>

        <Separator className="bg-white/10" />

        <h3 className="text-sm font-semibold text-primary">Chat: {selectedContact?.name || '--'}</h3>
        <div className="log-display flex h-48 flex-col gap-2 overflow-y-auto rounded-lg border border-white/5 bg-black/25 p-2">
          {state.chat.messages.length === 0 ? (
             <div className="m-auto text-center text-sm text-muted-foreground">Select contact and establish connection to chat.</div>
          ) : state.chat.messages.map((msg, index) => (
            <div key={index} className={`max-w-[80%] rounded-lg border p-2 text-sm ${msg.sender === 'me' ? 'self-end border-primary/30 bg-primary/10' : 'self-start border-webrtc/30 bg-webrtc/10'}`}>
                <div>{msg.text}</div>
                <div className="mt-1 text-right text-xs text-muted-foreground">{new Date(msg.timestamp).toLocaleTimeString()}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Input 
            value={state.messageInput} 
            onChange={handleMessageInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type or think message..." 
            className="flex-1 bg-glass"
          />
          <button onClick={handleSendMessage} className="btn btn-success"><Send size={16}/></button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={actions.initiateCall} className="btn btn-success"><Phone size={16}/> Call</button>
          <button onClick={actions.endCall} className="btn btn-danger"><PhoneOff size={16}/> End</button>
          <button onClick={actions.simulateIncomingCall} className="btn btn-warning">Simulate</button>
        </div>

      </CardContent>
    </Card>
  );
}
