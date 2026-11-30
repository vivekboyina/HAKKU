import React from 'react';
import { Shield, Globe, Volume2, VolumeX } from 'lucide-react';

export default function Header({ language, onLanguageChange, isMuted, onToggleMute, activeStage, onStageChange }) {
  const stages = [
    { id: 'before', label: { en: 'BEFORE', te: 'ముందు' }, sublabel: { en: 'Prevent Problems', te: 'సమస్యలను నివారించండి' }, color: 'bg-blue-500', activeColor: 'bg-blue-500 text-white shadow-blue-500/30' },
    { id: 'during', label: { en: 'DURING', te: 'సమయంలో' }, sublabel: { en: 'Real-Time Rights', te: 'తక్షణ హక్కులు' }, color: 'bg-amber-500', activeColor: 'bg-amber-500 text-white shadow-amber-500/30' },
    { id: 'after', label: { en: 'AFTER', te: 'తర్వాత' }, sublabel: { en: 'Resolve & Draft', te: 'పరిష్కారం & ఫిర్యాదు' }, color: 'bg-emerald-500', activeColor: 'bg-emerald-500 text-white shadow-emerald-500/30' },
  ];

  const languages = [
    { id: 'en', label: 'English' },
    { id: 'te', label: 'తెలుగు (Telugu)' },
    { id: 'tanglish', label: 'Auto / Mixed' },
  ];

  const lang = language === 'te' ? 'te' : 'en';

  return (
    <>
      <header className="sticky top-0 z-50 bg-hakku-navy/95 backdrop-blur-xl border-b border-hakku-border/50">
        <div className="max-w-6xl mx-auto px-4">
          {/* Top row: Brand + Controls */}
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl accent-gradient flex items-center justify-center shadow-lg shadow-hakku-accent/20">
                <Shield className="w-5 h-5 text-hakku-navy" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">HAKKU</h1>
                <p className="text-[10px] text-hakku-text-muted leading-none hidden sm:block">Your Rights & Legal Awareness Assistant</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              {/* Language selector */}
              <div className="relative">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-hakku-slate/80 border border-hakku-border/50 text-sm text-hakku-text-secondary hover:text-hakku-text hover:border-hakku-accent/30 transition-all">
                  <Globe className="w-3.5 h-3.5" />
                  <select aria-label="Response language"
                    value={language}
                    onChange={(e) => onLanguageChange(e.target.value)}
                    className="bg-transparent border-none outline-none cursor-pointer text-sm appearance-none pr-4"
                  >
                    {languages.map(l => (
                      <option key={l.id} value={l.id} className="bg-hakku-slate text-hakku-text">{l.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Mute toggle */}
              <button
                onClick={onToggleMute}
                className={`p-2 rounded-lg border transition-all ${isMuted ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-hakku-slate/80 border-hakku-border/50 text-hakku-text-muted hover:text-hakku-text'}`}
                title={isMuted ? 'Unmute voice output' : 'Mute voice output'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

            </div>
          </div>

          {/* Stage pills row */}
          <div className="flex items-center gap-2 pb-3 overflow-x-auto scrollbar-hide">
            {stages.map(stage => (
              <button
                key={stage.id} aria-pressed={activeStage === stage.id}
                onClick={() => onStageChange(stage.id === activeStage ? null : stage.id)}
                className={`stage-pill flex-shrink-0 ${
                  activeStage === stage.id
                    ? `stage-pill-active ${stage.activeColor}`
                    : 'bg-hakku-slate/60 text-hakku-text-muted hover:text-hakku-text hover:bg-hakku-slate'
                }`}
              >
                <span className="font-bold">{stage.label[lang]}</span>
                <span className={`ml-1.5 text-xs ${activeStage === stage.id ? 'opacity-90' : 'opacity-60'}`}>
                  {stage.sublabel[lang]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

    </>
  );
}
