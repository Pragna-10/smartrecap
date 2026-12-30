import React from 'react';
import { Globe, Mic, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card } from './ui';

interface OnboardingViewProps {
  onComplete: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const { updateSettings } = useApp();

  const handleFinish = async () => {
    await updateSettings({ onboardingCompleted: true });
    onComplete();
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-indigo-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Welcome to SmartRecap
        </div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-slate-100">
          AI Meeting Intelligence & Multilingual Notes
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Capture meeting audio with explicit permission, generate structured 10-section notes, and
          translate transcripts into 12+ languages including regional variants.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2">
          <Mic className="w-5 h-5 text-brand-600" />
          <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Explicit Audio Capture
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            SmartRecap never records automatically. You choose Tab Audio, Microphone, or both, with
            a clear recording indicator at all times.
          </p>
        </Card>

        <Card className="p-4 space-y-2">
          <Globe className="w-5 h-5 text-brand-600" />
          <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Multilingual Precision
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Translate into up to 3 languages simultaneously. Regional languages like Swiss German
            (gsw) and Scottish Gaelic (gd) are never silently substituted.
          </p>
        </Card>

        <Card className="p-4 space-y-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Local-First Privacy
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Meetings are stored locally in your browser&apos;s IndexedDB. API keys stay on your
            backend server—never in extension bundles.
          </p>
        </Card>
      </div>

      <Card className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/70 dark:bg-navy-900">
        <div className="text-xs text-slate-600 dark:text-slate-300">
          <strong>Demo Mode Ready:</strong> A sample meeting (&ldquo;Q1 Product Strategy
          Discussion&rdquo;) is pre-loaded so you can explore every feature without external API
          keys.
        </div>
        <Button size="lg" onClick={handleFinish} className="shrink-0">
          Get Started
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Card>
    </div>
  );
};
