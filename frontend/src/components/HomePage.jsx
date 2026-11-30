import React, { useState } from 'react';
import { Mic, MicOff, MessageSquare, ChevronRight, Shield, Car, Phone, Users, FileText, Scale, Heart, Building2, AlertTriangle, Sparkles, Volume2 } from 'lucide-react';

const SIMULATE_CHIPS = [
  {
    id: 1,
    text: 'I want to buy a new car, what should I check before visiting the showroom?',
    label: { en: '🚗 Buying a new car', te: '🚗 కొత్త కారు కొనడం' },
    lang: 'en',
    stage: 'before',
  },
  {
    id: 2,
    text: 'Car konali, showroom ki velle mundu em chudali?',
    label: { en: '🚗 Car buying (Tanglish)', te: '🚗 కారు కొనడం (తెంగ్లిష్)' },
    lang: 'tanglish',
    stage: 'before',
  },
  {
    id: 3,
    text: 'కొత్త కారు కొనే ముందు షోరూమ్లో ఏం చెక్ చేయాలి?',
    label: { en: '🚗 Car buying (Telugu)', te: '🚗 కారు కొనడం (తెలుగు)' },
    lang: 'te',
    stage: 'before',
  },
  {
    id: 4,
    text: 'Police arrested my brother, what are our rights?',
    label: { en: '🚔 Police arrest rights', te: '🚔 పోలీస్ అరెస్ట్ హక్కులు' },
    lang: 'en',
    stage: 'during',
  },
  {
    id: 5,
    text: 'I bought a fake mobile phone and seller refuses refund',
    label: { en: '📱 Fake product refund', te: '📱 నకిలీ ఉత్పత్తి రీఫండ్' },
    lang: 'en',
    stage: 'after',
  },
];

const STAGE_CARDS = {
  before: [
    { icon: Car, title: { en: 'Buying a Vehicle', te: 'వాహనం కొనడం' }, desc: { en: 'Price traps, documents, dealer questions, PDI checklist', te: 'ధర ఉచ్చులు, పత్రాలు, డీలర్ ప్రశ్నలు' }, query: 'I want to buy a new car, what should I check?' },
    { icon: Building2, title: { en: 'Renting a House', te: 'ఇల్లు అద్దెకు' }, desc: { en: 'Agreement review, deposit rules, tenant rights', te: 'ఒప్పందం సమీక్ష, డిపాజిట్ నియమాలు' }, query: 'What should I check before renting a house?' },
    { icon: FileText, title: { en: 'Taking a Loan', te: 'రుణం తీసుకోవడం' }, desc: { en: 'Hidden charges, EMI traps, pre-closure penalty', te: 'దాచిన ఛార్జీలు, EMI ఉచ్చులు' }, query: 'What should I check before taking a bank loan?' },
    { icon: Heart, title: { en: 'Buying Insurance', te: 'బీమా కొనడం' }, desc: { en: 'Policy terms, claim process, exclusion clauses', te: 'పాలసీ నిబంధనలు, క్లెయిమ్ ప్రక్రియ' }, query: 'What should I check before buying insurance?' },
  ],
  during: [
    { icon: Users, title: { en: 'Police Interaction', te: 'పోలీస్ సంబంధం' }, desc: { en: 'Arrest rights, family safeguards, legal aid', te: 'అరెస్ట్ హక్కులు, కుటుంబ రక్షణ' }, query: 'Police arrested my brother, what are our rights?' },
    { icon: Building2, title: { en: 'Hospital Visit', te: 'ఆసుపత్రి' }, desc: { en: 'Patient rights, billing disputes, emergency care', te: 'రోగి హక్కులు, బిల్లింగ్ వివాదాలు' }, query: 'What are my rights as a patient in a hospital?' },
    { icon: Scale, title: { en: 'Government Office', te: 'ప్రభుత్వ కార్యాలయం' }, desc: { en: 'RTI, service timelines, complaint procedures', te: 'RTI, సేవా సమయాలు' }, query: 'How to deal with government office delays?' },
  ],
  after: [
    { icon: Phone, title: { en: 'Fake Product', te: 'నకిలీ ఉత్పత్తి' }, desc: { en: 'Consumer rights, complaint filing, evidence preservation', te: 'వినియోగదారు హక్కులు, ఫిర్యాదు' }, query: 'I bought a fake mobile phone and seller refuses refund' },
    { icon: AlertTriangle, title: { en: 'Online Fraud', te: 'ఆన్‌లైన్ మోసం' }, desc: { en: 'Cyber complaint, bank dispute, evidence steps', te: 'సైబర్ ఫిర్యాదు, బ్యాంక్ వివాదం' }, query: 'I was cheated in an online transaction, what should I do?' },
    { icon: FileText, title: { en: 'Salary Dispute', te: 'జీతం వివాదం' }, desc: { en: 'Labour laws, notice period, PF/gratuity', te: 'కార్మిక చట్టాలు, నోటీస్ పీరియడ్' }, query: 'My employer is not paying my salary, what are my options?' },
  ],
};

export default function HomePage({ language, activeStage, onStartConversation, onStageChange, voice, children }) {
  const [textInput, setTextInput] = useState('');
  const {supported:isVoiceSupported, listening:isListening, interim:interimText, toggle:toggleMic, error} = voice;
  const lang = language === 'te' ? 'te' : 'en';

  const handleSubmitText = (e) => {
    e.preventDefault();
    if (textInput.trim()) {
      onStartConversation(textInput.trim());
      setTextInput('');
    }
  };

  const visibleStages = activeStage ? [activeStage] : ['before', 'during', 'after'];
  const stageLabels = {
    before: { en: 'BEFORE — Prevent Problems', te: 'ముందు — సమస్యలను నివారించండి' },
    during: { en: 'DURING — Know Your Rights', te: 'సమయంలో — మీ హక్కులు తెలుసుకోండి' },
    after: { en: 'AFTER — Resolve & Recover', te: 'తర్వాత — పరిష్కరించండి & రికవర్ చేయండి' },
  };
  const stageColors = {
    before: 'from-blue-500/20 to-blue-600/5 border-blue-500/20',
    during: 'from-amber-500/20 to-amber-600/5 border-amber-500/20',
    after: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
  };
  const stageIconColors = {
    before: 'text-blue-400',
    during: 'text-amber-400',
    after: 'text-emerald-400',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-10">
      {/* Hero Section */}
      <div className="text-center space-y-4 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-hakku-accent/10 border border-hakku-accent/20 text-hakku-accent text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Voice-First Legal Awareness for Every Indian Citizen
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
          <span className="accent-text-gradient">HAKKU</span>
        </h2>
        <p className="text-hakku-text-secondary text-base sm:text-lg max-w-xl mx-auto">
          {lang === 'te'
            ? 'మీరు నిర్ణయించుకునే ముందు. మీరు చేసే సమయంలో. ఏదైనా తప్పు జరిగినప్పుడు.'
            : 'Before you decide. While you act. When something goes wrong.'}
        </p>
      </div>

      {/* Voice Button */}
      <div className="flex flex-col items-center gap-4 animate-slide-up">
        <button
          onClick={toggleMic}
          disabled={!isVoiceSupported}
          className={`mic-button ${isListening ? 'listening' : ''}`}
          aria-label={isListening ? 'Stop listening' : 'Start speaking'}
        >
          <div className={`mic-ring ${isListening ? 'listening' : ''}`} />
          <div className={`mic-ring ${isListening ? 'listening' : ''}`} style={{ animationDelay: '0.3s', transform: 'scale(1.3)' }} />
          {isListening ? (
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="waveform-bar" style={{ animationDelay: `${i * 0.15}s`, height: '12px' }} />
              ))}
            </div>
          ) : (
            <Mic className="w-10 h-10 text-hakku-navy" />
          )}
        </button>
        
        <div className="text-center">
          {isListening ? (
            <p className="text-hakku-accent font-medium animate-pulse">
              {interimText || (lang === 'te' ? '🎤 వింటున్నాను... మీ పరిస్థితి చెప్పండి' : '🎤 Listening... describe your situation')}
            </p>
          ) : !isVoiceSupported ? (
            <p className="text-hakku-text-muted text-sm">
              {lang === 'te' ? 'వాయిస్ ఈ బ్రౌజర్‌లో అందుబాటులో లేదు. టెక్స్ట్ ఉపయోగించండి.' : 'Voice not available in this browser. Use text input below.'}
            </p>
          ) : (
            <p className="text-hakku-text-muted text-sm">
              {lang === 'te' ? '🎤 మీ పరిస్థితి చెప్పడానికి నొక్కి మాట్లాడండి' : '🎤 Tap & speak your situation'}
            </p>
          )}
        </div>
      </div>

      {error && <p role="alert" className="text-center text-red-300 text-sm">{error}</p>}
      {/* Text Input */}
      <form onSubmit={handleSubmitText} className="max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="relative">
          <input
            aria-label="Describe your situation" maxLength={4000} type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={lang === 'te' ? 'లేదా ఇక్కడ టైప్ చేయండి... ఉదా: "కొత్త కారు కొనాలి"' : 'Or type here... e.g. "I want to buy a new car"'}
            className="w-full px-5 py-3.5 pr-14 rounded-2xl bg-hakku-slate/80 border border-hakku-border/50 text-sm placeholder-hakku-text-muted focus:outline-none focus:border-hakku-accent/50 focus:ring-1 focus:ring-hakku-accent/20 transition-all"
          />
          <button
            aria-label="Send question" type="submit"
            disabled={!textInput.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-hakku-accent text-hakku-navy disabled:opacity-30 disabled:cursor-not-allowed hover:bg-hakku-accent-light transition-all"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Simulate Voice Input Bar */}
      <div className="max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <p className="text-xs text-hakku-text-muted mb-2.5 flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5" />
          {lang === 'te' ? 'వాయిస్ ఇన్‌పుట్ అనుకరించండి — ఒక ఉదాహరణ నొక్కండి' : 'Try a question'}
        </p>
        <div className="flex flex-wrap gap-2">
          {SIMULATE_CHIPS.map(chip => (
            <button
              key={chip.id}
              onClick={() => onStartConversation(chip.text)}
              className="chip-primary text-left"
            >
              {chip.label[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Stage Cards */}
      <div className="space-y-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
        {visibleStages.map(stageKey => (
          <div key={stageKey}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-hakku-text-secondary uppercase tracking-wider">
                {stageLabels[stageKey][lang]}
              </h3>
              {activeStage && (
                <button
                  onClick={() => onStageChange(null)}
                  className="text-xs text-hakku-accent hover:underline"
                >
                  {lang === 'te' ? 'అన్నీ చూడండి' : 'Show all stages'}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(STAGE_CARDS[stageKey] || []).map((card, i) => {
                const Icon = card.icon;
                return (
                  <button
                    key={i}
                    onClick={() => onStartConversation(card.query)}
                    className={`glass-card-hover p-4 text-left bg-gradient-to-br ${stageColors[stageKey]} group`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg bg-white/5 ${stageIconColors[stageKey]}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold mb-0.5 group-hover:text-hakku-accent transition-colors">
                          {card.title[lang]}
                        </h4>
                        <p className="text-xs text-hakku-text-muted line-clamp-2">
                          {card.desc[lang]}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-hakku-text-muted opacity-0 group-hover:opacity-100 transition-all flex-shrink-0 mt-1" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {children}
      {/* Footer */}
      <footer className="text-center py-8 space-y-3 border-t border-hakku-border/20">
        <div className="flex items-center justify-center gap-2">
          <Shield className="w-4 h-4 text-hakku-accent" />
          <span className="text-sm font-semibold accent-text-gradient">HAKKU</span>
        </div>
        <p className="text-xs text-hakku-text-muted max-w-md mx-auto">
          HAKKU provides legal awareness and practical guidance, not formal legal representation. 
          Consult a qualified advocate for court proceedings.
        </p>
        <p className="text-[10px] text-hakku-text-muted/50">
          Built for Scaler × Wispr Flow Hackathon 2026
        </p>
      </footer>
    </div>
  );
}

