import React, { useEffect, useState } from 'react';
import { Car, Scan, Settings } from 'lucide-react';
import { GarageView } from './components/GarageView';
import { ScannerView } from './components/ScannerView';
import { SettingsView } from './components/SettingsView';
import { loadGarage, loadSettings, saveGarage, saveSettings } from './services/storageService';
import type { AppSettings, AppTab, CurrencyCode, ScanResult } from './types/scan';

export const App: React.FC = () => {
  const [tab, setTab] = useState<AppTab>('scanner');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [garage, setGarage] = useState<ScanResult[]>(() => loadGarage());

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveGarage(garage);
  }, [garage]);

  const handleSaveResult = (result: ScanResult) => {
    setGarage((prev) => {
      if (prev.some((item) => item.id === result.id)) {
        return prev.map((item) => (item.id === result.id ? result : item));
      }
      return [result, ...prev];
    });
  };

  const handleUpdateItem = (updated: ScanResult) => {
    setGarage((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleDeleteItem = (id: string) => {
    setGarage((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCurrencyChange = (currency: CurrencyCode) => {
    setSettings((prev) => ({ ...prev, currency }));
  };

  const tabs: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
    { id: 'scanner', label: 'Scanner', icon: <Scan className="w-5 h-5" /> },
    { id: 'garage', label: 'Garage', icon: <Car className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="relative w-full h-full bg-[#0b0c10] overflow-hidden">
      <main className="w-full h-full">
        {tab === 'scanner' && (
          <ScannerView
            settings={settings}
            isResultSaved={(id) => garage.some((item) => item.id === id)}
            onSaveResult={handleSaveResult}
            onCurrencyChange={handleCurrencyChange}
          />
        )}
        {tab === 'garage' && (
          <GarageView
            items={garage}
            currency={settings.currency}
            onCurrencyChange={handleCurrencyChange}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onClearAll={() => setGarage([])}
          />
        )}
        {tab === 'settings' && <SettingsView settings={settings} onChange={setSettings} />}
      </main>

      {/* Bottom Tab Navigation */}
      <nav
        aria-label="Primary navigation"
        className="safe-pb fixed inset-x-0 bottom-0 z-50 bg-[#0d0e14]/95 backdrop-blur-xl border-t border-white/15"
      >
        <div className="max-w-md mx-auto grid grid-cols-3">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative py-2.5 flex flex-col items-center justify-center gap-0.5 transition ${
                  active ? 'text-amber-300' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {active && (
                  <span className="absolute top-0 inset-x-8 h-[2px] rounded-full bg-amber-400" />
                )}
                {item.icon}
                <span className="text-[10px] font-mono uppercase tracking-wider">
                  {item.label}
                  {item.id === 'garage' && garage.length > 0 ? ` (${garage.length})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
