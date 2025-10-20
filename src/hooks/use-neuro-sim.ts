'use client';

import { useState, useReducer, useCallback, useRef, useEffect } from 'react';
import type { NeuroSimState, DecodedApp, Contact, ChatMessage, LogType, Action } from '@/lib/types';
import { XCOVER_KEY_CODES, APP_CODES, IMPULSE_MAP } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { intelligentCommandDecoding } from '@/ai/flows/intelligent-command-decoding';
import { emergencyAssistanceMessaging } from '@/ai/flows/emergency-assistance-messaging';


// Reducer for complex state management
const reducer = (state: NeuroSimState, action: Action): NeuroSimState => {
  switch (action.type) {
    case 'ADD_LOG':
      const newLogs = { ...state.logs };
      newLogs[action.payload.logType] = [
        `${new Date().toLocaleTimeString()} ${action.payload.icon} ${action.payload.message}`,
        ...newLogs[action.payload.logType],
      ].slice(0, 100);
      return { ...state, logs: newLogs };
    case 'SET_STATE':
      return { ...state, ...action.payload };
    case 'SET_DAC_STATUS':
      return { ...state, dac: { ...state.dac, ...action.payload } };
    case 'SET_NEURAL_STATS':
        return { ...state, neuralStats: { ...state.neuralStats, ...action.payload } };
    case 'SET_WEBRTC_STATE':
        return { ...state, webrtc: { ...state.webrtc, ...action.payload } };
    case 'ADD_CONTACT':
      return { ...state, contacts: [...state.contacts, action.payload] };
    case 'DELETE_CONTACT':
        const newContacts = state.contacts.filter(c => c.id !== action.payload);
        return { ...state, contacts: newContacts, selectedContactId: state.selectedContactId === action.payload ? null : state.selectedContactId };
    case 'ADD_CHAT_MESSAGE':
        return { ...state, chat: { ...state.chat, messages: [...state.chat.messages, action.payload] } };
    case 'SET_CALL_STATE':
        return { ...state, call: { ...state.call, ...action.payload } };
    case 'CLEAR_LOGS':
        return { ...state, logs: { system: [], aanic: [], cnb: [], prototype: [] } };
    default:
      return state;
  }
};

const initialState: NeuroSimState = {
    thoughtInput: '',
    logs: { system: [], aanic: [], cnb: [], prototype: [] },
    dac: { attached: false, calibrated: false, statusText: '⚪ Disconnected', signalStrength: 0 },
    neuralStats: { impulse: '--', actionPotential: '--', sync: '0%' },
    neuralFreq: 50,
    txPower: 5,
    decodedApps: [],
    contacts: [],
    newContactName: '',
    selectedContactId: null,
    webrtc: { peerConnection: null, dataChannel: null, connStatus: 'Disconnected', dcStatus: 'Closed', signalingData: '' },
    chat: { messages: [], peerName: '--' },
    messageInput: '',
    call: { active: false, callerName: '', status: '', type: null },
    isStreaming: false,
    lastCommand: '',
};

export const useNeuroSim = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { toast } = useToast();
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);

  const addLog = useCallback((logType: LogType, message: string, icon: string = '🔵') => {
    dispatch({ type: 'ADD_LOG', payload: { logType, message, icon } });
  }, []);

  // DAC Logic
  const attachDac = useCallback(() => {
    dispatch({ type: 'SET_DAC_STATUS', payload: { attached: true, statusText: `🟢 Connected • 78%`, signalStrength: 78 } });
    addLog('system', 'DAC attached successfully', '🟢');
  }, [addLog]);

  const detachDac = useCallback(() => {
    dispatch({ type: 'SET_DAC_STATUS', payload: { attached: false, calibrated: false, statusText: '⚪ Disconnected', signalStrength: 0 } });
    addLog('system', 'DAC detached', '🟡');
  }, [addLog]);

  const calibrateDac = useCallback(() => {
    if (!state.dac.attached) {
      addLog('system', 'Cannot calibrate: DAC not attached', '🔴');
      return;
    }
    addLog('system', 'Calibrating DAC...', '🔵');
    setTimeout(() => {
      dispatch({ type: 'SET_DAC_STATUS', payload: { calibrated: true, statusText: `🟢 Calibrated • 78% • I:2.3%` } });
      addLog('system', `Calibration complete • Interference: 2.3%`, '🟢');
    }, 1500);
  }, [state.dac.attached, addLog]);


  // Neural Processing Logic
  const decodeThought = useCallback(async (processor: 'aanic' | 'cnb') => {
    const thought = state.thoughtInput;
    if (!thought.trim()) {
      addLog(processor, 'No input provided', '🟡');
      return;
    }
    addLog(processor, `Processing: "${thought.substring(0, 40)}..."`, '🧠');

    try {
      const result = await intelligentCommandDecoding({ thoughtInput: thought });
      
      const { action, parameters, impulse, actionPotential, neuralSync } = result;

      if (processor === 'aanic') {
        dispatch({ type: 'SET_STATE', payload: { lastCommand: thought } });
        addLog('aanic', `Action: ${action}, Params: ${JSON.stringify(parameters)}`, '🟢');
        addLog('aanic', `Impulse:${impulse} AP:${actionPotential}mV Sync:${neuralSync}%`, '🔵');
        dispatch({ type: 'SET_NEURAL_STATS', payload: { impulse: impulse.toString(), actionPotential: `${actionPotential}mV`, sync: `${neuralSync}%` } });
        
        // Render apps
        const matches = Object.entries(IMPULSE_MAP)
            .map(([appCode, imp]) => ({
            code: parseInt(appCode),
            name: APP_CODES[appCode as keyof typeof APP_CODES] || 'App ' + appCode,
            impulse: imp,
            diff: Math.abs(imp - (actionPotential / 1.35 - 25)),
            confidence: Math.max(0, 100 - Math.abs(imp - (actionPotential / 1.35 - 25)) * 2)
            }))
            .sort((a, b) => a.diff - b.diff)
            .slice(0, 5);
        dispatch({ type: 'SET_STATE', payload: { decodedApps: matches } });
      } else { // CNB
        addLog('cnb', `CNB Code: ${impulse}`, '🟢');
        addLog('cnb', `Quality: ${neuralSync}%`, '🟢');
      }

    } catch (e) {
      addLog(processor, 'AI processing failed', '🔴');
      console.error(e);
    }
  }, [state.thoughtInput, addLog]);

    const executeNeuralAction = useCallback(async () => {
        const thought = state.thoughtInput.trim();
        if (!thought) {
            addLog('system', 'No thought to execute', '🟡');
            return;
        }
        addLog('system', `[NEURAL ACTION] Processing: "${thought}"`, '🧠');

        try {
            const { action, parameters } = await intelligentCommandDecoding({ thoughtInput: thought });
            addLog('system', `Intent: ${action} with params: ${JSON.stringify(parameters)}`, '🟢');

            switch (action) {
                case 'make_call':
                case 'webrtc_call':
                    const contactName = parameters.contactName as string;
                    const contact = state.contacts.find(c => c.name.toLowerCase() === contactName?.toLowerCase());
                    if (contact) {
                        actions.selectContact(contact.id);
                        actions.initiateCall();
                    } else {
                        addLog('system', `Contact '${contactName}' not found for call`, '🟡');
                    }
                    break;
                case 'send_message':
                case 'webrtc_chat':
                    const message = parameters.message as string;
                    if (dataChannelRef.current && dataChannelRef.current.readyState === 'open') {
                        dispatch({ type: 'SET_STATE', payload: { messageInput: message } });
                        actions.sendMessage(message);
                    } else {
                        addLog('system', 'Cannot send message - not connected', '🟡');
                    }
                    break;
                case 'open_camera':
                    actions.runXcoverTest(23, XCOVER_KEY_CODES[23].code, 'Open Camera');
                    break;
                // Add more cases here
                default:
                     addLog('system', `Executing XCover action: ${action}`, '🔵');
                     const key = Object.keys(XCOVER_KEY_CODES).find(k => XCOVER_KEY_CODES[Number(k)].action.toLowerCase().replace(/ /g, '_') === action);
                     if(key) {
                        const numericKey = Number(key);
                        actions.runXcoverTest(numericKey, XCOVER_KEY_CODES[numericKey].code, XCOVER_KEY_CODES[numericKey].action);
                     } else {
                        addLog('system', `No matching XCover action for '${action}'`, '🟡');
                     }
            }
        } catch (e) {
            addLog('system', 'Failed to execute neural action', '🔴');
        }
    }, [state.thoughtInput, state.contacts, addLog]);

  // Contact Management
  const addContact = useCallback(() => {
    const name = state.newContactName.trim();
    if (!name) {
      toast({ title: 'Error', description: 'Enter contact name', variant: 'destructive' });
      return;
    }
    const newContact: Contact = {
      id: 'CT-' + Math.random().toString(36).substr(2, 6),
      name: name,
      token: 'AUGVT-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
    };
    dispatch({ type: 'ADD_CONTACT', payload: newContact });
    dispatch({ type: 'SET_STATE', payload: { newContactName: '' } });
    addLog('system', `Contact added: ${name}`, '🟢');
  }, [state.newContactName, addLog, toast]);
  
  // Load contacts from localStorage on mount
  useEffect(() => {
    try {
      const storedContacts = localStorage.getItem('neurocom_contacts');
      if (storedContacts) {
        dispatch({ type: 'SET_STATE', payload: { contacts: JSON.parse(storedContacts) } });
      }
    } catch(e){
      console.error("Failed to load contacts from local storage");
    }
  }, []);

  // Save contacts to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('neurocom_contacts', JSON.stringify(state.contacts));
  }, [state.contacts]);


  const deleteContact = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
        dispatch({ type: 'DELETE_CONTACT', payload: id });
        addLog('system', 'Contact deleted', '🟡');
    }
  }, [addLog]);

  const selectContact = useCallback((id: string) => {
    const contact = state.contacts.find(c => c.id === id);
    if (contact) {
      dispatch({ type: 'SET_STATE', payload: { selectedContactId: id } });
      dispatch({ type: 'SET_STATE', payload: { chat: { ...state.chat, peerName: contact.name } } });
      addLog('system', `Selected: ${contact.name}`, '🟢');
    }
  }, [state.contacts, state.chat, addLog]);

  // WebRTC Logic
    const setupDataChannel = useCallback((channel: RTCDataChannel) => {
        dataChannelRef.current = channel;
        channel.onopen = () => {
            dispatch({ type: 'SET_WEBRTC_STATE', payload: { dcStatus: 'open' } });
            addLog('system', '✅ Data channel OPEN', '🟢');
        };
        channel.onclose = () => {
            dispatch({ type: 'SET_WEBRTC_STATE', payload: { dcStatus: 'closed' } });
            addLog('system', 'Data channel closed', '🟡');
        };
        channel.onerror = (err) => addLog('system', `Data channel error: ${err}`, '🔴');
        channel.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.type === 'message') {
                dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { ...msg, sender: 'peer' } });
            } else if (msg.type === 'call-request') {
                dispatch({ type: 'SET_CALL_STATE', payload: { active: true, callerName: state.chat.peerName, status: 'Incoming Call', type: 'incoming' } });
            } else if (msg.type === 'call-accept') {
                dispatch({ type: 'SET_CALL_STATE', payload: { status: 'Connected' } });
            } else if (msg.type === 'call-reject') {
                endCall();
            } else if (msg.type === 'call-end') {
                endCall();
            }
        };
    }, [addLog, state.chat.peerName]);

    const setupPeerConnection = useCallback(() => {
        const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        peerConnectionRef.current = pc;
        pc.onconnectionstatechange = () => dispatch({ type: 'SET_WEBRTC_STATE', payload: { connStatus: pc.connectionState } });
        return pc;
    }, []);

    const createOffer = useCallback(() => {
        if (!state.selectedContactId) { toast({ title: 'Select a contact first', variant: 'destructive' }); return; }
        addLog('system', 'Creating WebRTC offer...', '🌐');
        const pc = setupPeerConnection();
        const dc = pc.createDataChannel('neuro-chat');
        setupDataChannel(dc);
        pc.onicecandidate = e => {
            if (e.candidate === null) {
                dispatch({ type: 'SET_WEBRTC_STATE', payload: { signalingData: JSON.stringify(pc.localDescription, null, 2) } });
                addLog('system', 'Offer ready - copy and send to peer', '🌐');
            }
        };
        pc.createOffer().then(offer => pc.setLocalDescription(offer));
    }, [state.selectedContactId, setupPeerConnection, setupDataChannel, addLog, toast]);

    const createAnswer = useCallback(async () => {
        const offerText = await navigator.clipboard.readText();
        if (!offerText) { toast({ title: 'Clipboard is empty', description: 'Copy the offer first.', variant: 'destructive' }); return; }
        try {
            const offer = JSON.parse(offerText);
            addLog('system', 'Creating WebRTC answer...', '🌐');
            const pc = setupPeerConnection();
            pc.ondatachannel = e => setupDataChannel(e.channel);
            pc.onicecandidate = e => {
                if (e.candidate === null) {
                    dispatch({ type: 'SET_WEBRTC_STATE', payload: { signalingData: JSON.stringify(pc.localDescription, null, 2) } });
                    addLog('system', 'Answer ready - copy and send back', '🌐');
                }
            };
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
        } catch (e) {
            addLog('system', 'Invalid offer format', '🔴');
        }
    }, [setupPeerConnection, setupDataChannel, addLog, toast]);

    const pasteAndConnect = useCallback(async () => {
        const pc = peerConnectionRef.current;
        if (!pc) { toast({ title: 'Create an offer/answer first', variant: 'destructive' }); return; }
        const signalText = await navigator.clipboard.readText();
        if (!signalText) { toast({ title: 'Clipboard is empty', variant: 'destructive' }); return; }
        try {
            const signal = JSON.parse(signalText);
            addLog('system', 'Connecting with peer signal...', '🌐');
            await pc.setRemoteDescription(new RTCSessionDescription(signal));
        } catch (e) {
            addLog('system', 'Invalid signal format or connection error', '🔴');
        }
    }, [addLog, toast]);

  const copySignal = useCallback(() => {
    navigator.clipboard.writeText(state.webrtc.signalingData);
    toast({ title: 'Copied to clipboard' });
  }, [state.webrtc.signalingData, toast]);

  // Messaging and Calls
  const sendMessage = useCallback((text?: string) => {
    const messageText = text || state.messageInput;
    if (!messageText.trim()) return;
    if (!dataChannelRef.current || dataChannelRef.current.readyState !== 'open') {
      addLog('system', 'Cannot send - channel closed', '🔴');
      return;
    }
    const message = { type: 'message', text: messageText, timestamp: Date.now() };
    dataChannelRef.current.send(JSON.stringify(message));
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { ...message, sender: 'me' } });
    dispatch({ type: 'SET_STATE', payload: { messageInput: '' } });
  }, [state.messageInput, addLog]);

    const initiateCall = useCallback(() => {
        if (!dataChannelRef.current || dataChannelRef.current.readyState !== 'open') {
            toast({ title: 'Establish WebRTC connection first', variant: 'destructive' });
            return;
        }
        addLog('system', `Initiating call to ${state.chat.peerName}...`, '🌐');
        dataChannelRef.current.send(JSON.stringify({ type: 'call-request', timestamp: Date.now() }));
        dispatch({ type: 'SET_CALL_STATE', payload: { active: true, callerName: state.chat.peerName, status: 'Calling...', type: 'outgoing' } });
    }, [state.chat.peerName, addLog, toast]);

    const acceptCall = useCallback(() => {
        if (!dataChannelRef.current) return;
        dataChannelRef.current.send(JSON.stringify({ type: 'call-accept', timestamp: Date.now() }));
        dispatch({ type: 'SET_CALL_STATE', payload: { status: 'Connected' } });
        setTimeout(() => dispatch({ type: 'SET_CALL_STATE', payload: { active: false } }), 2000);
    }, []);

    const endCall = useCallback(() => {
        if (state.call.active && dataChannelRef.current && dataChannelRef.current.readyState === 'open') {
            dataChannelRef.current.send(JSON.stringify({ type: 'call-end', timestamp: Date.now() }));
        }
        dispatch({ type: 'SET_CALL_STATE', payload: { active: false, type: null } });
        addLog('system', 'Call ended', '🔵');
    }, [state.call.active, addLog]);

    const rejectCall = useCallback(() => {
        if (dataChannelRef.current) {
             dataChannelRef.current.send(JSON.stringify({ type: 'call-reject', timestamp: Date.now() }));
        }
        dispatch({ type: 'SET_CALL_STATE', payload: { active: false, type: null } });
    }, []);

    const simulateIncomingCall = useCallback(() => {
        if (!state.selectedContactId) { toast({ title: 'Select a contact first', variant: 'destructive' }); return; }
        addLog('system', 'Simulating incoming call...', '🧪');
        dispatch({ type: 'SET_CALL_STATE', payload: { active: true, callerName: state.chat.peerName, status: 'Incoming Call', type: 'incoming' } });
    }, [state.selectedContactId, state.chat.peerName, addLog, toast]);


    // XCover Testing
    const runXcoverTest = useCallback((key: number, code: string, action: string) => {
        addLog('prototype', `[TEST] ${action}`, '🧪');
        addLog('prototype', `[KEY ${key}] Code: ${code}`, '🧪');
        if (state.dac.attached && state.dac.calibrated) {
            addLog('prototype', `[SUCCESS] TX Quality: ${(Math.random() * 10 + 90).toFixed(1)}%`, '🟢');
            addLog('system', `✅ Xcover: ${action} [${code}]`, '🟢');
        } else {
            addLog('prototype', `[SIMULATED] Code ${code}`, '🧪');
        }
        dispatch({ type: 'SET_STATE', payload: { lastCommand: 'test' + key + code }});
        dispatch({ type: 'SET_DAC_STATUS', payload: { signalStrength: 70 + Math.random() * 30 }});
    }, [state.dac, addLog]);

    // Misc Actions
    const clearLogs = useCallback(() => dispatch({ type: 'CLEAR_LOGS' }), []);
    const toggleStream = useCallback(() => dispatch({ type: 'SET_STATE', payload: { isStreaming: !state.isStreaming } }), [state.isStreaming]);
    
    const playVoice = useCallback(() => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance("Neural voice synthesis active.");
            window.speechSynthesis.speak(utterance);
        }
    }, []);

    const triggerEmergency = useCallback(async () => {
        const contact = state.contacts.find(c => c.id === state.selectedContactId);
        if (!contact) {
            toast({ title: 'Select a contact for emergency', variant: 'destructive' });
            return;
        }
        addLog('system', '🚨 EMERGENCY PROTOCOL ACTIVATED', '🔴');
        const result = await emergencyAssistanceMessaging({ contactName: contact.name });
        addLog('system', result.message, result.success ? '🟢' : '🔴');
        if(result.success && dataChannelRef.current && dataChannelRef.current.readyState === 'open') {
             const message = { type: 'message', text: result.message, timestamp: Date.now() };
             dataChannelRef.current.send(JSON.stringify(message));
             dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { ...message, sender: 'me' } });
        }
        runXcoverTest(9, '08286386', 'Emergency Call');
    }, [state.contacts, state.selectedContactId, addLog, toast]);

    const getLogs = useCallback(() => state.logs, [state.logs]);

  const actions = {
    setThoughtInput: (value: string) => dispatch({ type: 'SET_STATE', payload: { thoughtInput: value } }),
    decodeThought,
    executeNeuralAction,
    attachDac,
    detachDac,
    calibrateDac,
    setNeuralFreq: (value: number) => dispatch({ type: 'SET_STATE', payload: { neuralFreq: value } }),
    setTxPower: (value: number) => dispatch({ type: 'SET_STATE', payload: { txPower: value } }),
    addContact,
    deleteContact,
    selectContact,
    setNewContactName: (value: string) => dispatch({ type: 'SET_STATE', payload: { newContactName: value } }),
    createOffer,
    createAnswer,
    pasteAndConnect,
    copySignal,
    sendMessage,
    setMessageInput: (value: string) => dispatch({ type: 'SET_STATE', payload: { messageInput: value } }),
    initiateCall,
    acceptCall,
    rejectCall,
    endCall,
    simulateIncomingCall,
    runApp: (code: number, name: string) => addLog('system', `[EXEC] ${name}`, '🧠'),
    runXcoverTest,
    clearLogs,
    toggleStream,
    playVoice,
    triggerEmergency,
    getLogs,
  };

  return { state, actions };
};

export type NeuroSimActions = ReturnType<typeof useNeuroSim>['actions'];
