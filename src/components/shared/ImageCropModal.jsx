import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function ImageCropModal({
  imageSrc,
  onComplete,
  onCancel,
  aspectRatio = '1:1', // '1:1' circle/square
}) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropShape, setCropShape] = useState('circle'); // 'circle' | 'square'

  const imageRef = useRef(null);
  const previewCanvasRef = useRef(null);

  // Handle Drag / Pan
  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Support
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPosition({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  // Final High-Res Canvas Crop Export
  const handleApplyCrop = () => {
    const img = imageRef.current;
    if (!img) return;

    const CROP_SIZE = 512; // Crisp export dimension
    const canvas = document.createElement('canvas');
    canvas.width = CROP_SIZE;
    canvas.height = CROP_SIZE;
    const ctx = canvas.getContext('2d');

    // Smooth scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.save();
    // Center of canvas
    ctx.translate(CROP_SIZE / 2, CROP_SIZE / 2);
    ctx.rotate((rotation * Math.PI) / 180);

    // Bounding calculation: viewport preview box is 260px
    const PREVIEW_BOX_SIZE = 260;
    const scaleFactor = CROP_SIZE / PREVIEW_BOX_SIZE;

    const drawX = position.x * scaleFactor;
    const drawY = position.y * scaleFactor;
    const drawWidth = img.naturalWidth * (PREVIEW_BOX_SIZE / img.width) * zoom * scaleFactor;
    const drawHeight = img.naturalHeight * (PREVIEW_BOX_SIZE / img.height) * zoom * scaleFactor;

    // Draw transformed image
    ctx.drawImage(
      img,
      drawX - drawWidth / 2,
      drawY - drawHeight / 2,
      drawWidth,
      drawHeight
    );

    ctx.restore();

    // Export high-quality JPEG / PNG
    const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onComplete(croppedDataUrl);
  };

  return (
    <div
      className="crop-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 10, 15, 0.86)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: 20,
      }}
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div
        className="crop-modal-card"
        style={{
          background: '#0f172a',
          border: '1px solid #1e293b',
          borderRadius: 20,
          padding: 28,
          maxWidth: 480,
          width: '100%',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(122, 248, 68, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          color: '#f8fafc',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
              ✂ Crop & Adjust Photo
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Drag to reposition · Zoom or rotate to fit</span>
          </div>
          <button
            onClick={onCancel}
            style={{
              background: '#1e293b',
              border: 'none',
              color: '#cbd5e1',
              width: 32,
              height: 32,
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Viewport Mask Stage */}
        <div
          style={{
            position: 'relative',
            width: 260,
            height: 260,
            overflow: 'hidden',
            background: '#020617',
            borderRadius: cropShape === 'circle' ? '50%' : 16,
            border: '2px solid #7af844',
            boxShadow: '0 0 30px rgba(122, 248, 68, 0.25)',
            cursor: isDragging ? 'grabbing' : 'grab',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none',
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Draggable & Scalable Image */}
          <img
            ref={imageRef}
            src={imageSrc}
            alt="Crop target"
            draggable={false}
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom}) rotate(${rotation}deg)`,
              maxWidth: 'none',
              width: 260,
              height: 'auto',
              pointerEvents: 'none',
              transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            }}
          />

          {/* Grid lines overlay for alignment */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              border: '1px dashed rgba(255, 255, 255, 0.25)',
              borderRadius: cropShape === 'circle' ? '50%' : 16,
            }}
          />
        </div>

        {/* Shape Switcher */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button
            type="button"
            onClick={() => setCropShape('circle')}
            style={{
              background: cropShape === 'circle' ? '#7af844' : '#1e293b',
              color: cropShape === 'circle' ? '#091203' : '#94a3b8',
              border: 'none',
              borderRadius: 20,
              padding: '4px 14px',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ⚪ Circular Avatar
          </button>
          <button
            type="button"
            onClick={() => setCropShape('square')}
            style={{
              background: cropShape === 'square' ? '#7af844' : '#1e293b',
              color: cropShape === 'square' ? '#091203' : '#94a3b8',
              border: 'none',
              borderRadius: 20,
              padding: '4px 14px',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ◻ Square Frame
          </button>
        </div>

        {/* Controls: Zoom & Rotate */}
        <div style={{ width: '100%', marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Zoom Slider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: '#94a3b8', minWidth: 50 }}>Zoom:</span>
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              style={{
                flex: 1,
                accentColor: '#7af844',
                cursor: 'pointer',
              }}
            />
            <span style={{ fontSize: 12, color: '#7af844', fontWeight: 700, minWidth: 35 }}>
              {Math.round(zoom * 100)}%
            </span>
          </div>

          {/* Action Buttons: Rotate & Reset */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={handleRotate}
              style={{
                background: '#1e293b',
                border: '1px solid #334155',
                color: '#e2e8f0',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              🔄 Rotate 90°
            </button>
            <button
              type="button"
              onClick={handleReset}
              style={{
                background: '#1e293b',
                border: '1px solid #334155',
                color: '#94a3b8',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ⟲ Center & Reset
            </button>
          </div>
        </div>

        {/* Bottom Action Footer */}
        <div style={{ width: '100%', display: 'flex', gap: 10, marginTop: 22, borderTop: '1px solid #1e293b', paddingTop: 16 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              background: 'transparent',
              border: '1px solid #334155',
              color: '#94a3b8',
              borderRadius: 10,
              padding: '11px 0',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            style={{
              flex: 1.5,
              background: '#7af844',
              color: '#091203',
              border: 'none',
              borderRadius: 10,
              padding: '11px 0',
              fontWeight: 900,
              fontSize: 13,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(122, 248, 68, 0.3)',
            }}
          >
            Apply & Save Crop ✦
          </button>
        </div>
      </div>
    </div>
  );
}
