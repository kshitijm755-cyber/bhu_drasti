import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

const STABILITY_DURATION_MS = 2000;
const DETECTION_INTERVAL_MS = 120;

export default function Webcam({
  mode = 'enroll',
  actionLabel,
  submitting = false,
  disabled = false,
  disabledReason = '',
  onCapture,
  onSubmitCapture,
  onFaceStateChange,
}) {
  const videoRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const frameCanvasRef = useRef(null);
  const detectorRef = useRef(null);
  const streamRef = useRef(null);
  const animationRef = useRef(null);
  const lastDetectRef = useRef(0);
  const singleFaceStartRef = useRef(null);
  const capturedRef = useRef(false);

  const [cameraReady, setCameraReady] = useState(false);
  const [status, setStatus] = useState('Initializing camera...');
  const [faceCount, setFaceCount] = useState(0);
  const [stabilityMs, setStabilityMs] = useState(0);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [capturedAt, setCapturedAt] = useState(null);
  const [error, setError] = useState('');

  const drawOverlay = useCallback((detections, video) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas || !video || !video.videoWidth || !video.videoHeight) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const count = detections.length;
    const strokeColor =
      count === 1 ? '#10b981' : count > 1 ? '#ef4444' : '#f59e0b';

    detections.forEach((det, idx) => {
      const box = det.boundingBox;
      if (!box) return;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(box.originX, box.originY, box.width, box.height);

      const label =
        count === 1
          ? 'Single Face OK'
          : `Face #${idx + 1} (Blocked)`;
      ctx.font = 'bold 14px sans-serif';
      const textWidth = ctx.measureText(label).width;
      ctx.fillStyle = strokeColor;
      ctx.fillRect(
        box.originX,
        Math.max(0, box.originY - 24),
        textWidth + 12,
        22
      );
      ctx.fillStyle = '#0f172a';
      ctx.fillText(label, box.originX + 6, Math.max(16, box.originY - 8));
    });
  }, []);

  const captureFrameFromVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;

    const captureCanvas = document.createElement('canvas');
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;
    const ctx = captureCanvas.getContext('2d');
    ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);

    const dataUrl = captureCanvas.toDataURL('image/jpeg', 0.92);
    const timestamp = new Date().toLocaleTimeString();
    capturedRef.current = true;
    setCapturedPhoto(dataUrl);
    setCapturedAt(timestamp);
    setStabilityMs(STABILITY_DURATION_MS);
    setStatus('Live photo captured automatically after 2s stable single-face detection.');
    onCapture?.(dataUrl, { faceCount: 1, capturedAt: timestamp });
    return dataUrl;
  }, [onCapture]);

  const handleRetake = useCallback(() => {
    capturedRef.current = false;
    singleFaceStartRef.current = null;
    setCapturedPhoto(null);
    setCapturedAt(null);
    setStabilityMs(0);
    setStatus('Camera active. Hold a single face steady for 2 seconds...');
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function createDetector(vision) {
      return await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/blaze_face_short_range.tflite',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.5,
      });
    }

    async function initialize() {
      try {
        setError('');
        setCameraReady(false);
        setStatus('Requesting camera permission...');

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera API unavailable. Open using localhost or HTTPS.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const videoEl = videoRef.current;
        if (!videoEl) return;

        videoEl.srcObject = stream;
        await videoEl.play();
        setCameraReady(true);

        setStatus('Loading live face detection model...');
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        const detector = await createDetector(vision);

        if (cancelled) {
          detector.close();
          return;
        }

        detectorRef.current = detector;
        setStatus('Camera active. Position exactly one face in the frame...');

        const detectLoop = () => {
          if (cancelled) return;

          const video = videoRef.current;
          if (
            !capturedRef.current &&
            video &&
            video.readyState >= 2 &&
            video.videoWidth > 0 &&
            video.videoHeight > 0 &&
            detectorRef.current
          ) {
            const now = performance.now();
            if (now - lastDetectRef.current >= DETECTION_INTERVAL_MS) {
              const timestampMs = Math.max(Math.round(now), lastDetectRef.current + 1);
              lastDetectRef.current = timestampMs;
              try {
                if (!frameCanvasRef.current) {
                  frameCanvasRef.current = document.createElement('canvas');
                }
                const frameCanvas = frameCanvasRef.current;
                if (
                  frameCanvas.width !== video.videoWidth ||
                  frameCanvas.height !== video.videoHeight
                ) {
                  frameCanvas.width = video.videoWidth;
                  frameCanvas.height = video.videoHeight;
                }
                const frameCtx = frameCanvas.getContext('2d');
                frameCtx.drawImage(video, 0, 0, frameCanvas.width, frameCanvas.height);

                const result = detectorRef.current.detectForVideo(frameCanvas, timestampMs);
                const detections = result?.detections || [];
                const count = detections.length;

                setFaceCount(count);
                onFaceStateChange?.(count);
                drawOverlay(detections, video);

                if (count === 1) {
                  if (singleFaceStartRef.current === null) {
                    singleFaceStartRef.current = now;
                  }
                  const elapsed = Math.min(
                    STABILITY_DURATION_MS,
                    now - singleFaceStartRef.current
                  );
                  setStabilityMs(elapsed);

                  const remainingSec = Math.max(
                    0,
                    (STABILITY_DURATION_MS - elapsed) / 1000
                  ).toFixed(1);

                  if (elapsed >= STABILITY_DURATION_MS) {
                    captureFrameFromVideo();
                  } else {
                    setStatus(
                      `Single face locked. Hold steady (${remainingSec}s to auto-capture)...`
                    );
                  }
                } else if (count > 1) {
                  singleFaceStartRef.current = null;
                  setStabilityMs(0);
                  setStatus(
                    `Blocked: ${count} faces detected. Only one citizen allowed in frame.`
                  );
                } else {
                  singleFaceStartRef.current = null;
                  setStabilityMs(0);
                  setStatus('No face detected. Position your face clearly in front of the camera.');
                }
              } catch (err) {
                console.error('Face detection error:', err);
              }
            }
          }

          animationRef.current = requestAnimationFrame(detectLoop);
        };

        detectLoop();
      } catch (err) {
        console.error('Webcam initialization failed:', err);
        setError(err.message || 'Camera initialization failed.');
        setStatus('Camera unavailable');
      }
    }

    initialize();

    return () => {
      cancelled = true;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      detectorRef.current?.close();
      detectorRef.current = null;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [captureFrameFromVideo, drawOverlay, onFaceStateChange]);

  const progressPct = Math.min(100, Math.round((stabilityMs / STABILITY_DURATION_MS) * 100));
  const isBlockedMulti = !capturedPhoto && faceCount > 1;
  const isSingleLive = !capturedPhoto && faceCount === 1;

  const defaultActionLabel =
    mode === 'verify'
      ? 'Verify Face & Sign In'
      : 'Confirm & Enroll Citizen Face';

  return (
    <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold text-white">
            {mode === 'verify'
              ? 'Live Citizen Face Authentication'
              : 'Automatic Single-Face Capture'}
          </span>
        </div>

        <span
          data-testid="face-count-badge"
          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
            capturedPhoto
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
              : faceCount === 1
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
              : faceCount > 1
              ? 'bg-red-500/20 text-red-300 border-red-500/50'
              : 'bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          {capturedPhoto ? 'Captured (1 Face)' : `Faces detected: ${faceCount}`}
        </span>
      </div>

      {/* Live Video + Bounding Box Overlay (hidden while showing preview, kept mounted for quick retake) */}
      <div className={`relative w-full max-w-lg mx-auto ${capturedPhoto ? 'hidden' : 'block'}`}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full rounded-xl border-2 bg-black ${
            isBlockedMulti
              ? 'border-red-500'
              : isSingleLive
              ? 'border-emerald-500'
              : 'border-amber-500/70'
          }`}
        />
        <canvas
          ref={overlayCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none rounded-xl"
        />
      </div>

      {/* Captured Photo Preview */}
      {capturedPhoto && (
        <div className="w-full max-w-lg mx-auto space-y-3" data-testid="captured-photo-preview">
          <div className="relative rounded-xl overflow-hidden border-2 border-emerald-500 bg-black">
            <img
              src={capturedPhoto}
              alt="Captured citizen face preview"
              className="w-full object-cover"
            />
            <div className="absolute top-2 left-2 bg-emerald-600/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Preview Ready &bull; {capturedAt}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRetake}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Photo</span>
            </button>

            {onSubmitCapture && (
              <button
                type="button"
                onClick={() => onSubmitCapture(capturedPhoto)}
                disabled={submitting || disabled}
                className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Biometrics...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>{actionLabel || defaultActionLabel}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {disabled && disabledReason && (
            <p className="text-xs text-amber-400">{disabledReason}</p>
          )}
        </div>
      )}

      {/* Multi-face blocking banner */}
      {isBlockedMulti && (
        <div
          data-testid="multi-face-blocked-banner"
          className="bg-red-500/15 border border-red-500/50 rounded-lg p-3 flex items-start gap-2.5 text-red-200 text-xs"
        >
          <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-300">
              Enrollment &amp; Authentication Blocked ({faceCount} Faces Detected)
            </p>
            <p className="text-red-200/80 mt-0.5">
              Please ensure only one citizen is visible in the camera frame. Auto-capture will resume once a single face is detected.
            </p>
          </div>
        </div>
      )}

      {/* Status & 2-second stability progress bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-amber-400 font-bold">
            {cameraReady ? 'Live Detection Status' : 'Camera Initialization'}
          </span>
          {!capturedPhoto && (
            <span className="text-slate-400 font-mono">
              {(stabilityMs / 1000).toFixed(1)}s / 2.0s
            </span>
          )}
        </div>

        <p className="text-white text-xs" data-testid="webcam-status">
          {status}
        </p>

        {!capturedPhoto && (
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                isBlockedMulti
                  ? 'bg-red-500'
                  : isSingleLive
                  ? 'bg-emerald-500'
                  : 'bg-slate-600'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 rounded-lg p-3 flex items-center gap-2 text-red-300 text-xs">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
