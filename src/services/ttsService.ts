import { TTSRequest, TTSResponse, VoiceConfig, StyleConfig } from '../types';

const API_KEY = process.env.GOOGLE_TTS_API_KEY || '';
const API_ENDPOINT = 'https://texttospeech.googleapis.com/v1/text:synthesize';

const voiceConfigs: Record<string, VoiceConfig> = {
  "Professional Male": {
    languageCode: "en-US",
    name: "en-US-Neural2-D",
    ssmlGender: "MALE"
  },
  "Warm Male": {
    languageCode: "en-US",
    name: "en-US-Neural2-A",
    ssmlGender: "MALE"
  },
  "Narrator Male": {
    languageCode: "en-US",
    name: "en-US-Neural2-J",
    ssmlGender: "MALE"
  },
  "Professional Female": {
    languageCode: "en-US",
    name: "en-US-Neural2-F",
    ssmlGender: "FEMALE"
  },
  "Warm Female": {
    languageCode: "en-US",
    name: "en-US-Neural2-C",
    ssmlGender: "FEMALE"
  },
  "Narrator Female": {
    languageCode: "en-US",
    name: "en-US-Neural2-H",
    ssmlGender: "FEMALE"
  }
};

const styleConfigs: Record<string, StyleConfig> = {
  "Neutral": { speakingRate: 1.0, pitch: 0.0 },
  "Energetic": { speakingRate: 1.15, pitch: 2.0 },
  "Calm": { speakingRate: 0.85, pitch: -2.0 },
  "Dramatic": { speakingRate: 1.0, pitch: 4.0 }
};

export const generateSpeech = async (request: TTSRequest): Promise<string> => {
  if (!API_KEY) {
    throw new Error('Google TTS API key not configured. Please add GOOGLE_TTS_API_KEY to your environment variables.');
  }

  const voiceConfig = voiceConfigs[request.voice];
  const styleConfig = styleConfigs[request.style];

  if (!voiceConfig || !styleConfig) {
    throw new Error('Invalid voice or style selection');
  }

  const requestBody = {
    input: {
      text: request.text
    },
    voice: voiceConfig,
    audioConfig: {
      audioEncoding: "MP3",
      speakingRate: styleConfig.speakingRate,
      pitch: styleConfig.pitch,
      volumeGainDb: 0.0
    }
  };

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': API_KEY
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('TTS API Error:', errorData);
      throw new Error(`TTS API failed: ${response.status} ${errorData.error?.message || ''}`);
    }

    const data = await response.json() as TTSResponse;
    
    if (!data.audioContent) {
      throw new Error('No audio content received from API');
    }

    return data.audioContent; // base64 string

  } catch (error) {
    console.error('Speech generation error:', error);
    if (error instanceof Error) throw error;
    throw new Error('Failed to generate speech. Please try again.');
  }
};

// Helper function to convert base64 to audio blob
export const base64ToBlob = (base64: string): Blob => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  return new Blob([bytes], { type: 'audio/mp3' });
};

// Helper function to create download URL
export const createAudioURL = (blob: Blob): string => {
  return URL.createObjectURL(blob);
};
