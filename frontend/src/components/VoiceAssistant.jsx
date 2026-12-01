import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  X, 
  Send, 
  Bot, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function VoiceAssistant({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('hi-IN'); // 'hi-IN' or 'en-IN'

  const sampleQueries = [
    { text: 'खसरा १४२ का वर्तमान स्टेटस और मालिक कौन है?', en: 'Khasra 142 current status and owner' },
    { text: 'खसरा १४३ में क्या सिंडिकेट फ्रॉड हुआ है?', en: 'Khasra 143 syndicate fraud detection' },
    { text: 'खसरा १४४ में जनजाति सुरक्षा का क्या उल्लंघन है?', en: 'Khasra 144 Section 157-A tribal alienation' },
    { text: 'खसरा १४० का स्टेटस बताएं', en: 'Khasra 140 clean title verification' },
  ];

  // Web Speech API Voice Synthesis (Audio playback)
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (customQuery) => {
    const textToSend = customQuery || query;
    if (!textToSend.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/voice/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: textToSend })
      });
      const data = await res.json();
      setResponse(data);
      setLoading(false);

      // Play audio response
      const reply = language === 'hi-IN' ? (data.answer_hi || data.answer_en) : (data.answer_en || data.answer_hi);
      speakText(reply);
    } catch (err) {
      console.error('Voice query failed', err);
      setLoading(false);
    }
  };

  // Web Speech Recognition
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your browser. Please type your query.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      setIsListening(false);
      handleSend(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-3.5 flex items-center justify-between text-slate-950">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-slate-950 text-amber-400 flex items-center justify-center font-black">
            🎙️
          </div>
          <div>
            <div className="font-extrabold text-sm text-slate-950">भू-मित्र AI Assistant</div>
            <div className="text-[10px] text-slate-900 font-medium">Indic Voice & Revenue Query Engine</div>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setLanguage(language === 'hi-IN' ? 'en-IN' : 'hi-IN')}
            className="px-2 py-0.5 rounded bg-slate-950/20 text-slate-950 font-bold text-[10px] hover:bg-slate-950/30 transition-all"
          >
            {language === 'hi-IN' ? '🇮🇳 हिन्दी' : '🌐 English'}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-950/20 text-slate-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body / Chat Area */}
      <div className="p-4 space-y-4 max-h-80 overflow-y-auto text-xs">
        {/* Sample queries chips */}
        <div>
          <span className="text-[10px] text-slate-400 font-medium block mb-1.5">
            Suggested Voice Queries (सुझाए गए प्रश्न):
          </span>
          <div className="space-y-1.5">
            {sampleQueries.map((sq, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQuery(sq.text);
                  handleSend(sq.text);
                }}
                className="w-full text-left p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] transition-all flex items-center justify-between group"
              >
                <span className="truncate">{sq.text}</span>
                <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-amber-400 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* AI Answer Bubble */}
        {loading && (
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-400 flex items-center space-x-2">
            <span className="animate-spin text-amber-400">⚡</span>
            <span>भू-अभिलेख डेटाबेस की खोज जारी है...</span>
          </div>
        )}

        {response && !loading && (
          <div className="p-3.5 bg-slate-950 rounded-xl border border-amber-500/30 space-y-2 animate-in fade-in duration-200">
            <div className="flex items-center justify-between text-[10px] text-amber-400 font-bold">
              <span>Bhu-Mitra Revenue Intelligence:</span>
              <button
                onClick={() => speakText(language === 'hi-IN' ? response.answer_hi : response.answer_en)}
                className="flex items-center gap-1 hover:text-white"
              >
                <Volume2 className="w-3 h-3" />
                <span>Replay</span>
              </button>
            </div>
            <p className="text-slate-200 text-xs leading-relaxed">
              {language === 'hi-IN' ? response.answer_hi : response.answer_en}
            </p>
            {response.risk_score && (
              <div className="pt-1.5 border-t border-slate-800 flex justify-between text-[10px]">
                <span className="text-slate-400">Parcel #{response.khasra_no}</span>
                <span className="font-bold text-red-400">Risk Score: {response.risk_score}/100</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2">
        <button
          onClick={toggleListening}
          className={`p-2 rounded-xl transition-all ${
            isListening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
          }`}
          title={isListening ? 'Listening...' : 'Click to Speak (Microphone)'}
        >
          {isListening ? <Mic className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask in Hindi or English..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
        />

        <button
          onClick={() => handleSend()}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
