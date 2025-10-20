export interface Contact {
    id: string;
    name: string;
    token: string;
}

export interface DecodedApp {
    code: number;
    name: string;
    impulse: number;
    diff: number;
    confidence: number;
}

export interface ChatMessage {
    text: string;
    sender: 'me' | 'peer';
    timestamp: number;
}

export interface CallState {
    active: boolean;
    callerName: string;
    status: string;
    type: 'incoming' | 'outgoing' | null;
}

export type LogType = 'system' | 'aanic' | 'cnb' | 'prototype';

export interface NeuroSimState {
    thoughtInput: string;
    logs: Record<LogType, string[]>;
    dac: {
        attached: boolean;
        calibrated: boolean;
        statusText: string;
        signalStrength: number;
    };
    neuralStats: {
        impulse: string;
        actionPotential: string;
        sync: string;
    };
    neuralFreq: number;
    txPower: number;
    decodedApps: DecodedApp[];
    contacts: Contact[];
    newContactName: string;
    selectedContactId: string | null;
    webrtc: {
        peerConnection: RTCPeerConnection | null;
        dataChannel: RTCDataChannel | null;
        connStatus: string;
        dcStatus: string;
        signalingData: string;
    };
    chat: {
        messages: ChatMessage[];
        peerName: string;
    };
    messageInput: string;
    call: CallState;
    isStreaming: boolean;
    lastCommand: string;
}


// Reducer action types
export type Action =
  | { type: 'ADD_LOG'; payload: { logType: LogType; message: string; icon: string } }
  | { type: 'SET_STATE'; payload: Partial<NeuroSimState> }
  | { type: 'SET_DAC_STATUS'; payload: Partial<NeuroSimState['dac']> }
  | { type: 'SET_NEURAL_STATS'; payload: Partial<NeuroSimState['neuralStats']> }
  | { type: 'SET_WEBRTC_STATE'; payload: Partial<NeuroSimState['webrtc']> }
  | { type: 'ADD_CONTACT'; payload: Contact }
  | { type: 'DELETE_CONTACT'; payload: string }
  | { type: 'ADD_CHAT_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_CALL_STATE'; payload: Partial<NeuroSimState['call']> }
  | { type: 'CLEAR_LOGS' };
