import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Play, Pause, Volume2, AlertCircle, Loader2, ChevronDown } from 'lucide-react';
import { generateSpeech, base64ToBlob, createAudioURL } from './services/ttsService';

export default function App() {
  // Input state
  const [text, setText] = useState('');
  const [voice, setVoice] = useState('Professional Female');
  const [style, setStyle] = useState('Neutral');
  
  // Output state
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setLoading(true);
    setError('');
    
    // Revoke old URL if it exists
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
      setAudioURL(null);
    }
    
    try {
      // Get base64 audio from API
      const base64Audio = await generateSpeech({
        text,
        voice,
        style
      });
      
      // Convert to blob
      const blob = base64ToBlob(base64Audio);
      setAudioBlob(blob);
      
      // Create object URL for playback
      const url = createAudioURL(blob);
      setAudioURL(url);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate speech. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!audioBlob) return;
    
    const url = createAudioURL(audioBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `voiceclone-${Date.now()}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioURL) {
        URL.revokeObjectURL(audioURL);
      }
    };
  }, [audioURL]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] selection:bg-[#2E5CFF]/30 selection:text-white">
      <div className="max-w-2xl mx-auto px-6 py-20">
        
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-20"
        >
          <h1 className="font-serif italic text-7xl font-black text-[#FAFAFA] mb-6 leading-tight tracking-tighter">
            VoiceClone
          </h1>
          <p className="text-[#A0A0A0] text-lg max-w-md mx-auto mb-8 font-light">
            Turn text into natural speech. High-quality AI voices at your command.
          </p>
          <div className="w-16 h-0.5 bg-[#2E5CFF] mx-auto" />
        </motion.div>

        {/* Input Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-8"
        >
          {/* Text Input */}
          <div className="group">
            <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-4 group-focus-within:text-[#2E5CFF] transition-colors">
              Text to Speak
            </label>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to convert to speech..."
                maxLength={5000}
                className="w-full h-56 px-6 py-5 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] placeholder-[#3A3A3A] resize-none focus:outline-none focus:border-[#2E5CFF] transition-all duration-300 font-light leading-relaxed"
              />
              <div className="absolute bottom-4 right-4 text-[10px] font-mono text-[#4A4A4A]">
                {text.length} / 5000
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Voice Selector */}
            <div className="group">
              <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-4 group-focus-within:text-[#2E5CFF] transition-colors">
                Voice
              </label>
              <div className="relative">
                <select
                  value={voice}
                  onChange={(e) => setVoice(e.target.value)}
                  className="w-full px-5 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] cursor-pointer focus:outline-none focus:border-[#2E5CFF] appearance-none transition-all duration-300 font-medium"
                >
                  <optgroup label="Male Voices" className="bg-[#141414]">
                    <option>Professional Male</option>
                    <option>Warm Male</option>
                    <option>Narrator Male</option>
                  </optgroup>
                  <optgroup label="Female Voices" className="bg-[#141414]">
                    <option>Professional Female</option>
                    <option>Warm Female</option>
                    <option>Narrator Female</option>
                  </optgroup>
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A4A4A] pointer-events-none" />
              </div>
            </div>

            {/* Style Selector */}
            <div className="group">
              <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-4 group-focus-within:text-[#2E5CFF] transition-colors">
                Speaking Style
              </label>
              <div className="relative">
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full px-5 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] cursor-pointer focus:outline-none focus:border-[#2E5CFF] appearance-none transition-all duration-300 font-medium"
                >
                  <option>Neutral</option>
                  <option>Energetic</option>
                  <option>Calm</option>
                  <option>Dramatic</option>
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A4A4A] pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !text.trim()}
            className={`
              relative w-full py-5 text-[11px] font-bold uppercase tracking-[0.3em] transition-all duration-500 overflow-hidden
              ${loading || !text.trim()
                ? 'bg-[#1A1A1A] text-[#4A4A4A] cursor-not-allowed border border-[#2A2A2A]'
                : 'bg-[#2E5CFF] text-white hover:bg-[#1E4CDF] hover:shadow-[0_0_30px_rgba(46,92,255,0.3)] active:scale-[0.98]'
              }
            `}
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  GENERATING AUDIO...
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  GENERATE SPEECH
                </>
              )}
            </span>
          </button>
        </motion.div>

        {/* Output Section */}
        <AnimatePresence>
          {audioURL && (
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mt-24"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em]">
                  Your Audio
                </h3>
                <div className="flex gap-4 text-[10px] font-mono text-[#4A4A4A]">
                  <span>Voice: {voice}</span>
                  <span>Style: {style}</span>
                </div>
              </div>
              
              <div className="bg-[#111111] border border-[#222] p-10 group hover:border-[#333] transition-colors duration-500">
                {/* Audio Player */}
                <div className="mb-10">
                  <audio
                    controls
                    src={audioURL}
                    className="w-full"
                    style={{
                      filter: 'invert(0.9) hue-rotate(180deg) brightness(1.2)',
                      borderRadius: 0
                    }}
                  />
                </div>
                
                {/* Download Button */}
                <button
                  onClick={handleDownload}
                  className="w-full py-4 bg-transparent border border-[#2E5CFF] text-[#2E5CFF] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#2E5CFF] hover:text-white transition-all duration-300 flex items-center justify-center gap-3"
                >
                  <Download className="w-4 h-4" />
                  DOWNLOAD MP3
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <div className="mt-32 pt-12 border-t border-[#1A1A1A] flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#4A4A4A]">
              System Ready
            </span>
          </div>
          <p className="text-[10px] text-[#333] font-medium tracking-widest uppercase">
            Powered by Google Neural TTS
          </p>
        </div>
      </div>
    </div>
  );
}
