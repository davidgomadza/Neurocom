export const XCOVER_KEY_CODES: { [key: number]: { code: string; action: string; category: string } } = {
  3: { code: '0898286', action: 'Power On', category: 'system' },
  6: { code: '0868283', action: 'Enter PIN', category: 'system' },
  7: { code: '0828728', action: 'Dial', category: 'phone' },
  9: { code: '08286386', action: 'Call', category: 'phone' },
  14: { code: '08284814', action: 'Open', category: 'messages' },
  15: { code: '08284815', action: 'Compose', category: 'messages' },
  21: { code: '08284821', action: 'Type', category: 'messages' },
  22: { code: '08284822', action: 'Send', category: 'messages' },
  23: { code: '08284823', action: 'Open', category: 'camera' },
  26: { code: '08284826', action: 'Selfie', category: 'camera' },
  34: { code: '08284829', action: 'Music', category: 'media' },
  35: { code: '08284830', action: 'Play', category: 'media' },
  36: { code: '08284831', action: 'Stop', category: 'media' },
  1: { code: '02898678', action: 'EM Clean', category: 'media' },
  30: { code: '08284827', action: 'Calc', category: 'utility' },
  39: { code: '08284834', action: 'Voice Rec', category: 'utility' },
  13: { code: '08284813', action: 'Return', category: 'nav' },
  47: { code: '08284842', action: 'Power Off', category: 'nav' },
};

export const APP_CODES: { [key: number]: string } = {
  7: 'Phone Dialer',
  14: 'Messages',
  23: 'Camera',
  30: 'Calculator',
  34: 'Music Player',
  39: 'Voice Recorder',
  50: 'WebRTC Call',
  51: 'WebRTC Chat',
};

export const IMPULSE_MAP: { [key: number]: number } = {
  7: 62,
  14: 74,
  23: 76,
  30: 68,
  34: 71,
  39: 73,
  50: 80,
  51: 82,
};
