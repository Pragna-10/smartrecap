import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Globe, Search, AlertTriangle } from 'lucide-react';
import {
  MAX_SIMULTANEOUS_TRANSLATION_LANGUAGES,
  SUPPORTED_LANGUAGES,
} from '../../../shared/languages';
import type { LanguageOption } from '../../../shared/types';
import { Badge, cn } from './ui';

interface LanguageSelectorProps {
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
  maxSelection?: number;
  excludeCode?: string;
  label?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedCodes,
  onChange,
  maxSelection = MAX_SIMULTANEOUS_TRANSLATION_LANGUAGES,
  excludeCode,
  label = 'Target Translation Languages',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPORTED_LANGUAGES.filter((l) => l.code !== excludeCode).filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.regionalVariant.toLowerCase().includes(q)
    );
  }, [query, excludeCode]);

  const toggleLanguage = (lang: LanguageOption) => {
    if (selectedCodes.includes(lang.code)) {
      onChange(selectedCodes.filter((c) => c !== lang.code));
      return;
    }
    if (maxSelection === 1) {
      onChange([lang.code]);
      setOpen(false);
      return;
    }
    if (selectedCodes.length >= maxSelection) return;
    onChange([...selectedCodes, lang.code]);
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-brand-500" />
          {label}
        </label>
        {maxSelection > 1 && (
          <span className="text-[11px] text-slate-400">
            {selectedCodes.length}/{maxSelection} selected
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-left text-xs hover:border-brand-500 transition-colors"
      >
        <div className="flex flex-wrap gap-1.5 min-h-[20px]">
          {selectedCodes.length === 0 ? (
            <span className="text-slate-400">Select language(s)...</span>
          ) : (
            selectedCodes.map((code) => {
              const lang = SUPPORTED_LANGUAGES.find((l) => l.code === code);
              return (
                <Badge key={code} variant="brand">
                  {lang ? `${lang.name} (${lang.nativeName})` : code}
                </Badge>
              );
            })
          )}
        </div>
        <ChevronDown className={cn('w-4 h-4 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, native script, code, region..."
              className="w-full bg-transparent text-xs text-navy-900 dark:text-slate-100 focus:outline-none"
              autoFocus
            />
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
            {filtered.map((lang) => {
              const selected = selectedCodes.includes(lang.code);
              const disabled = !selected && maxSelection > 1 && selectedCodes.length >= maxSelection;
              return (
                <button
                  key={lang.code}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleLanguage(lang)}
                  className={cn(
                    'w-full flex items-start justify-between gap-2 px-3 py-2.5 text-left transition-colors',
                    selected
                      ? 'bg-brand-50/70 dark:bg-brand-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-navy-800/60',
                    disabled && 'opacity-45 cursor-not-allowed'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-navy-900 dark:text-slate-100">
                        {lang.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {lang.nativeName}
                      </span>
                      <code className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                        {lang.code}
                      </code>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {lang.regionGroup} · {lang.regionalVariant}
                    </div>
                    {lang.providerSupport !== 'full' && (
                      <div className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>
                          {lang.providerSupport === 'partial' ? 'Partial support' : 'Fallback provider'} —{' '}
                          {lang.availabilityNote}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="pt-0.5">
                    {selected && <Check className="w-4 h-4 text-brand-600" />}
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-4 text-center text-xs text-slate-400">No matching languages.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
