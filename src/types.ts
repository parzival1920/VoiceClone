export interface VoiceConfig {
  languageCode: string;
  name: string;
  ssmlGender: "MALE" | "FEMALE" | "NEUTRAL";
}

export interface StyleConfig {
  speakingRate: number;
  pitch: number;
}

export interface TTSRequest {
  text: string;
  voice: string;
  style: string;
}

export interface TTSResponse {
  audioContent: string; // base64 encoded
}
