import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  ImagePlus,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  ScanLine,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/presets';
import { runVehicleScan } from '../services/scannerService';
import type { AppSettings, CurrencyCode, LockState, ScanResult } from '../types/scan';
import { TelemetrySheet } from './TelemetrySheet';

interface ScannerViewProps {
  settings: AppSettings;
  isResultSaved: (id: string) => boolean;
  onSaveResult: (result: ScanResult) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  settings,
  isResultSaved,
  onSaveResult,
  onCurrencyChange,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SAMPLE_PRESETS[0]!.id);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const activePreset = SAMPLE_PRESETS.find((p) => p.id === selectedPresetId) ?? SAMPLE_PRESETS[0]!;

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera unavailable in this browser. Use Upload Photo or Sample Presets below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setUploadedImageUrl(null);
      setCameraActive(true);
    } catch {
      setCameraError('Camera access denied or no camera found. Use Upload Photo or Sample Presets.');
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    // Attempt live camera on mount; gracefully fall back to sample presets on desktop/denied permissions
    void startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const captureFrame = (): string | undefined => {
    if (cameraActive && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const width = video.videoWidth || 640;
      const height = video.videoHeight || 480;
      const canvas = canvasRef.current;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, width, height);
        return canvas.toDataURL('image/jpeg', 0.85);
      }
    }
    if (uploadedImageUrl) return uploadedImageUrl;
    return activePreset.imageUrl;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopCamera();
        setUploadedImageUrl(reader.result);
        setScanError(null);
        setScanResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (isScanning) return;
    setScanError(null);
    setIsScanning(true);

    try {
      const imageDataUrl = captureFrame();
      const result = await runVehicleScan({
        imageDataUrl,
        presetId: settings.mode === 'MOCK' ? activePreset.id : undefined,
        notes,
        settings,
      });
      setScanResult(result);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Scan failed. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleOverrideLock = (lockStatus: LockState) => {
    setScanResult((prev) =>
      prev
        ? {
            ...prev,
            security: {
              ...prev.security,
              lockStatus,
              lockSource: 'manual_override',
            },
          }
        : null
    );
  };

  const isLockedOn = Boolean(scanResult);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b0c10]">
      {/* Hidden capture canvas + file input */}
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* VIEWFINDER BACKGROUND: live camera OR uploaded photo OR offline sample scene */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      {!cameraActive && (
        <img
          src={uploadedImageUrl ?? activePreset.imageUrl}
          alt="Scanner preview"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Subtle optical grid + vignette */}
      {settings.showReticleGrid && <div className="pointer-events-none absolute inset-0 viewfinder-grid opacity-70" />}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/75" />

      {/* Scanline sweep during active scan */}
      {isScanning && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-amber-300/35 to-amber-300/80 border-b-2 border-amber-300 animate-scanline z-20" />
      )}

      {/* TOP HUD BAR */}
      <div className="safe-pt absolute inset-x-0 top-0 z-30 px-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 bg-black/55 backdrop-blur-md border border-white/15 rounded-full px-3 py-1">
          <span
            className={`w-2 h-2 rounded-full ${
              isScanning
                ? 'bg-amber-400 animate-pulse'
                : isLockedOn
                  ? 'bg-emerald-400'
                  : 'bg-red-400/90'
            }`}
          />
          <span className="font-hud text-[15px] tracking-[0.12em] font-bold uppercase text-white">
            <span className="normal-case">i</span>WAiNK<span className="text-amber-300">.HUD</span>
          </span>
          <span className="text-[10px] font-mono text-zinc-300 px-1.5 py-0.5 rounded bg-white/10">
            {settings.mode}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowNotesInput((prev) => !prev)}
            title="Optional scan notes"
            className={`p-2 rounded-full backdrop-blur-md border transition ${
              showNotesInput || notes
                ? 'bg-amber-400 text-zinc-950 border-amber-300'
                : 'bg-black/55 text-zinc-100 border-white/15 hover:bg-black/75'
            }`}
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload / Sample Photo"
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-mono text-zinc-100 transition"
          >
            <ImagePlus className="w-4 h-4" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          <button
            type="button"
            onClick={() => (cameraActive ? stopCamera() : void startCamera())}
            title={cameraActive ? 'Pause camera' : 'Start live camera'}
            className="p-2 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-zinc-100 transition"
          >
            {cameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Optional notes input popover */}
      {showNotesInput && (
        <div className="absolute top-16 inset-x-3 z-30 max-w-md mx-auto">
          <div className="bg-black/80 backdrop-blur-xl border border-white/20 rounded-lg p-2.5 flex items-center gap-2 shadow-xl">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note (e.g. 'rear badge says S2', 'approx 1990')..."
              className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-400 outline-none"
            />
            {notes && (
              <button
                type="button"
                onClick={() => setNotes('')}
                className="text-[11px] text-zinc-400 hover:text-white px-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* TACTICAL CORNER BRACKETS + CENTER RETICLE */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
        <div
          className={`relative w-[78vw] max-w-[360px] h-[36vh] max-h-[300px] transition-all duration-300 ${
            isLockedOn ? 'scale-95 -translate-y-20' : isScanning ? 'scale-105' : 'scale-100 -translate-y-8'
          }`}
        >
          {/* Four corner brackets */}
          <span
            className={`absolute top-0 left-0 w-7 h-7 border-t-[3px] border-l-[3px] rounded-tl transition-colors ${
              isScanning ? 'border-amber-300' : isLockedOn ? 'border-emerald-400' : 'border-white/75'
            }`}
          />
          <span
            className={`absolute top-0 right-0 w-7 h-7 border-t-[3px] border-r-[3px] rounded-tr transition-colors ${
              isScanning ? 'border-amber-300' : isLockedOn ? 'border-emerald-400' : 'border-white/75'
            }`}
          />
          <span
            className={`absolute bottom-0 left-0 w-7 h-7 border-b-[3px] border-l-[3px] rounded-bl transition-colors ${
              isScanning ? 'border-amber-300' : isLockedOn ? 'border-emerald-400' : 'border-white/75'
            }`}
          />
          <span
            className={`absolute bottom-0 right-0 w-7 h-7 border-b-[3px] border-r-[3px] rounded-br transition-colors ${
              isScanning ? 'border-amber-300' : isLockedOn ? 'border-emerald-400' : 'border-white/75'
            }`}
          />

          {/* Center reticle crosshair */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                isScanning
                  ? 'border-amber-300 animate-pulseRing'
                  : isLockedOn
                    ? 'border-emerald-400/90'
                    : 'border-white/55'
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  isScanning ? 'bg-amber-300' : isLockedOn ? 'bg-emerald-400' : 'bg-white/80'
                }`}
              />
            </div>
          </div>

          {/* Lock-on status label */}
          <div className="absolute -bottom-6 inset-x-0 flex justify-center">
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.2em] px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm ${
                isScanning ? 'text-amber-300' : isLockedOn ? 'text-emerald-300' : 'text-zinc-300'
              }`}
            >
              {isScanning ? 'ANALYZING TARGET…' : isLockedOn ? 'TARGET LOCKED' : 'ALIGN VEHICLE IN FRAME'}
            </span>
          </div>
        </div>
      </div>

      {/* Camera / Scan Error Banners */}
      {(cameraError || scanError) && (
        <div className="absolute top-16 inset-x-3 z-20 max-w-md mx-auto space-y-1.5">
          {cameraError && !uploadedImageUrl && (
            <div className="text-[11px] font-mono text-zinc-200 bg-black/70 border border-white/15 backdrop-blur-md rounded px-3 py-1.5 text-center">
              {cameraError}
            </div>
          )}
          {scanError && (
            <div className="text-[11px] font-mono text-red-200 bg-red-950/85 border border-red-400/40 backdrop-blur-md rounded px-3 py-2 text-center">
              {scanError}
            </div>
          )}
        </div>
      )}

      {/* SLIDE-UP TELEMETRY SHEET (shown after pressing the circle scan trigger) */}
      {scanResult && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[76px] z-40">
          <TelemetrySheet
            result={scanResult}
            currency={settings.currency}
            isSaved={isResultSaved(scanResult.id)}
            onCurrencyChange={onCurrencyChange}
            onOverrideLock={handleOverrideLock}
            onSaveToGarage={() => onSaveResult(scanResult)}
            onClose={() => setScanResult(null)}
          />
        </div>
      )}

      {/* BOTTOM CONTROLS: sample preset selector + circular "WAiNK IT" shutter button */}
      {!scanResult && (
        <div className="absolute inset-x-0 bottom-[76px] z-30 flex flex-col items-center gap-3 px-3">
          {/* Sample preset chips (shown when camera is inactive or in MOCK mode) */}
          {(!cameraActive || settings.mode === 'MOCK') && !uploadedImageUrl && (
            <div className="flex items-center gap-1.5 max-w-full overflow-x-auto pb-1 no-scrollbar">
              {SAMPLE_PRESETS.map((preset) => {
                const active = preset.id === selectedPresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-mono backdrop-blur-md border transition ${
                      active
                        ? 'bg-amber-400 text-zinc-950 border-amber-300 font-semibold'
                        : 'bg-black/55 text-zinc-200 border-white/15 hover:bg-black/75'
                    }`}
                  >
                    {preset.label.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          )}

          {uploadedImageUrl && (
            <button
              type="button"
              onClick={() => setUploadedImageUrl(null)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 border border-white/20 text-[11px] font-mono text-zinc-200"
            >
              <RotateCcw className="w-3 h-3" /> Reset photo
            </button>
          )}

          {/* Circular shutter trigger ("WAiNK IT") */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleScan()}
              disabled={isScanning}
              aria-label="WAiNK IT — Scan vehicle"
              className="group relative w-[76px] h-[76px] rounded-full p-1.5 bg-black/45 backdrop-blur-md border-2 border-white/85 shadow-[0_0_28px_rgba(245,185,66,0.35)] active:scale-95 transition disabled:opacity-75"
            >
              <span
                className={`w-full h-full rounded-full flex flex-col items-center justify-center transition-colors ${
                  isScanning ? 'bg-amber-400 text-zinc-950' : 'bg-white group-hover:bg-amber-300 text-zinc-950'
                }`}
              >
                {isScanning ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : settings.mode === 'GEMINI_API' ? (
                  <Sparkles className="w-5 h-5" />
                ) : (
                  <ScanLine className="w-5 h-5" />
                )}
                <span className="font-hud text-[10px] font-extrabold tracking-[0.08em] uppercase leading-none mt-0.5">
                  {isScanning ? 'SCAN' : 'WAiNK IT'}
                </span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
