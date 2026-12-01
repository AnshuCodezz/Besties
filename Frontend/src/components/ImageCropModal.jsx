import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { BouncyButton } from './MotionPrimitives';

const OUTPUT_WIDTH = 800;
const OUTPUT_HEIGHT = 450; // Strict 16:9 output

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function ImageCropModal({ file, onCancel, onCropComplete }) {
  const [imageEl, setImageEl] = useState(null);
  const [imageSrc, setImageSrc] = useState('');
  const [boxSize, setBoxSize] = useState({ width: 320, height: 180 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  const viewportRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const pinchRef = useRef({ active: false, startDist: 0, startZoom: 1 });
  const shouldReduceMotion = useReducedMotion();

  // Load selected file into an HTMLImageElement
  useEffect(() => {
    if (!file) return undefined;
    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);

    const img = new Image();
    img.onload = () => {
      setImageEl(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.src = objectUrl;

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  // Measure the 16:9 crop viewport dynamically across phones/tablets/desktop
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setBoxSize({ width: rect.width, height: rect.width * (9 / 16) });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const naturalW = imageEl?.naturalWidth || 16;
  const naturalH = imageEl?.naturalHeight || 9;
  const baseScale = Math.max(boxSize.width / naturalW, boxSize.height / naturalH);
  const scale = baseScale * zoom;
  const dispW = naturalW * scale;
  const dispH = naturalH * scale;
  const maxOffsetX = Math.max(0, (dispW - boxSize.width) / 2);
  const maxOffsetY = Math.max(0, (dispH - boxSize.height) / 2);

  const clampedOffsetX = clamp(offset.x, -maxOffsetX, maxOffsetX);
  const clampedOffsetY = clamp(offset.y, -maxOffsetY, maxOffsetY);

  function handleZoomChange(nextZoom) {
    const z = clamp(nextZoom, 1, 3);
    const nextScale = baseScale * z;
    const nextDispW = naturalW * nextScale;
    const nextDispH = naturalH * nextScale;
    const nextMaxX = Math.max(0, (nextDispW - boxSize.width) / 2);
    const nextMaxY = Math.max(0, (nextDispH - boxSize.height) / 2);

    setZoom(z);
    setOffset((prev) => ({
      x: clamp(prev.x, -nextMaxX, nextMaxX),
      y: clamp(prev.y, -nextMaxY, nextMaxY),
    }));
  }

  function handlePointerDown(e) {
    if (pinchRef.current.active) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: clampedOffsetX,
      baseY: clampedOffsetY,
    };
  }

  function handlePointerMove(e) {
    if (!dragRef.current.active || pinchRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: clamp(dragRef.current.baseX + dx, -maxOffsetX, maxOffsetX),
      y: clamp(dragRef.current.baseY + dy, -maxOffsetY, maxOffsetY),
    });
  }

  function handlePointerUp() {
    dragRef.current.active = false;
  }

  function handleTouchStart(e) {
    if (e.touches.length === 2) {
      dragRef.current.active = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(dx, dy) || 1,
        startZoom: zoom,
      };
    }
  }

  function handleTouchMove(e) {
    if (e.touches.length === 2 && pinchRef.current.active) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchRef.current.startDist;
      handleZoomChange(pinchRef.current.startZoom * ratio);
    }
  }

  function handleTouchEnd(e) {
    if (e.touches.length < 2) {
      pinchRef.current.active = false;
    }
  }

  function handleApplyCrop() {
    if (!imageEl || saving) return;
    setSaving(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_WIDTH;
      canvas.height = OUTPUT_HEIGHT;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);

      const srcW = clamp(boxSize.width / scale, 1, naturalW);
      const srcH = clamp(boxSize.height / scale, 1, naturalH);
      const rawSrcX = (dispW / 2 - boxSize.width / 2 - clampedOffsetX) / scale;
      const rawSrcY = (dispH / 2 - boxSize.height / 2 - clampedOffsetY) / scale;
      const srcX = clamp(rawSrcX, 0, Math.max(0, naturalW - srcW));
      const srcY = clamp(rawSrcY, 0, Math.max(0, naturalH - srcH));

      ctx.drawImage(
        imageEl,
        srcX,
        srcY,
        srcW,
        srcH,
        0,
        0,
        OUTPUT_WIDTH,
        OUTPUT_HEIGHT
      );

      const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
      onCropComplete(dataUrl);
    } finally {
      setSaving(false);
    }
  }

  const imgLeft = boxSize.width / 2 + clampedOffsetX - dispW / 2;
  const imgTop = boxSize.height / 2 + clampedOffsetY - dispH / 2;

  return (
    <div className="gate-backdrop" role="dialog" aria-modal="true" aria-labelledby="crop-modal-title">
      <motion.div
        className="card stack-md"
        style={{
          width: '100%',
          maxWidth: '500px',
          boxShadow: 'var(--shadow-float)',
        }}
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={shouldReduceMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 360, damping: 22 }}
      >
        <div className="row-between">
          <div>
            <span className="pill pill--lavender">Locked 16:9</span>
            <h2 id="crop-modal-title" style={{ fontSize: '1.35rem', marginTop: '6px' }}>
              Crop your image
            </h2>
          </div>
          <BouncyButton
            variant="ghost"
            size="sm"
            onClick={onCancel}
            aria-label="Cancel crop"
            style={{ width: '44px', padding: 0 }}
          >
            <X size={20} />
          </BouncyButton>
        </div>

        <p className="text-muted" style={{ fontSize: '0.9rem' }}>
          Drag to reposition and pinch or slide to zoom. All quiz photos are cropped to 16:9.
        </p>

        {/* 16:9 Interactive Crop Viewport */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onWheel={(e) => {
            e.preventDefault();
            handleZoomChange(zoom - e.deltaY * 0.0015);
          }}
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            background: '#22142b',
            border: '3px solid var(--pink-500)',
            cursor: 'grab',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          {imageSrc && imageEl && (
            <img
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              style={{
                position: 'absolute',
                left: `${imgLeft}px`,
                top: `${imgTop}px`,
                width: `${dispW}px`,
                height: `${dispH}px`,
                maxWidth: 'none',
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Subtle Rule-of-Thirds Overlay */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              backgroundImage:
                'linear-gradient(to right, transparent 33.2%, rgba(255,255,255,0.28) 33.4%, transparent 33.8%, transparent 66.2%, rgba(255,255,255,0.28) 66.4%, transparent 66.8%), linear-gradient(to bottom, transparent 33.2%, rgba(255,255,255,0.28) 33.4%, transparent 33.8%, transparent 66.2%, rgba(255,255,255,0.28) 66.4%, transparent 66.8%)',
            }}
          />
        </div>

        {/* Zoom Controls */}
        <div className="row-center" style={{ gap: '10px' }}>
          <BouncyButton
            variant="soft"
            size="sm"
            onClick={() => handleZoomChange(zoom - 0.2)}
            aria-label="Zoom out"
            style={{ width: '44px', padding: 0, flexShrink: 0 }}
          >
            <ZoomOut size={18} />
          </BouncyButton>

          <input
            type="range"
            min="1"
            max="3"
            step="0.02"
            value={zoom}
            aria-label="Zoom level"
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            style={{
              flex: 1,
              accentColor: 'var(--pink-500)',
              height: '44px',
              cursor: 'pointer',
            }}
          />

          <BouncyButton
            variant="soft"
            size="sm"
            onClick={() => handleZoomChange(zoom + 0.2)}
            aria-label="Zoom in"
            style={{ width: '44px', padding: 0, flexShrink: 0 }}
          >
            <ZoomIn size={18} />
          </BouncyButton>

          <BouncyButton
            variant="ghost"
            size="sm"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            aria-label="Reset crop"
            style={{ width: '44px', padding: 0, flexShrink: 0 }}
          >
            <RotateCcw size={17} />
          </BouncyButton>
        </div>

        <div className="row-between" style={{ gap: '12px' }}>
          <BouncyButton variant="soft" onClick={onCancel} style={{ flex: 1 }}>
            Cancel
          </BouncyButton>
          <BouncyButton
            variant="pink"
            onClick={handleApplyCrop}
            disabled={!imageEl || saving}
            style={{ flex: 1.4 }}
          >
            <Check size={18} />
            <span>{saving ? 'Cropping...' : 'Use 16:9 Photo'}</span>
          </BouncyButton>
        </div>
      </motion.div>
    </div>
  );
}
