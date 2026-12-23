import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Sigma,
  PenTool,
  Eraser,
  Trash2,
  Undo2,
  StickyNote,
  BookOpen
} from 'lucide-react';
import { FORMULA_SHEETS } from '../data/formulas.js';

const PEN_COLORS = [
  { id: 'indigo', label: 'Indigo', value: '#4338ca' },
  { id: 'slate', label: 'Dark', value: '#0f172a' },
  { id: 'rose', label: 'Rose', value: '#e11d48' },
  { id: 'emerald', label: 'Green', value: '#059669' }
];

export default function QuizToolsDrawer({
  isOpen,
  onClose,
  activeSubjectId,
  initialTab = 'formulas',
  notes,
  onNotesChange,
  canvasDataRef
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [formulaSubjectId, setFormulaSubjectId] = useState(
    FORMULA_SHEETS.some((s) => s.id === activeSubjectId) ? activeSubjectId : 'calculus'
  );

  // Scratchpad drawing state
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const historyRef = useRef([]);
  const [tool, setTool] = useState('pen'); // 'pen' | 'eraser'
  const [penColor, setPenColor] = useState('#4338ca');
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  const [canUndo, setCanUndo] = useState(false);

  // Sync formula tab when switching question subjects
  useEffect(() => {
    if (FORMULA_SHEETS.some((s) => s.id === activeSubjectId)) {
      setFormulaSubjectId(activeSubjectId);
    }
  }, [activeSubjectId]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Restore saved canvas bitmap whenever scratchpad tab becomes visible
  const restoreCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle dot-grid background for neat math rough work
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = '#e2e8f0';
    for (let x = 16; x < rect.width; x += 20) {
      for (let y = 16; y < rect.height; y += 20) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const savedDataUrl = canvasDataRef?.current;
    if (savedDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = savedDataUrl;
    }
  }, [canvasDataRef]);

  useEffect(() => {
    if (isOpen && activeTab === 'scratchpad') {
      const raf = requestAnimationFrame(restoreCanvas);
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [isOpen, activeTab, restoreCanvas]);

  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const persistCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !canvasDataRef) return;
    canvasDataRef.current = canvas.toDataURL('image/png');
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture?.(e.pointerId);

    // Save snapshot for Undo
    const snapshot = canvas.toDataURL('image/png');
    historyRef.current = [...historyRef.current.slice(-19), snapshot];
    setCanUndo(true);

    const pos = getPointerPos(e);
    isDrawingRef.current = true;
    lastPointRef.current = pos;

    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, (tool === 'eraser' ? strokeWidth * 3.5 : strokeWidth) / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === 'eraser' ? '#ffffff' : penColor;
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPointerPos(e);
    const prev = lastPointRef.current || pos;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : penColor;
    ctx.lineWidth = tool === 'eraser' ? strokeWidth * 5 : strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastPointRef.current = pos;
  };

  const handlePointerUp = (e) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    canvasRef.current?.releasePointerCapture?.(e.pointerId);
    persistCanvas();
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current = [...historyRef.current.slice(-19), canvas.toDataURL('image/png')];
    setCanUndo(true);
    if (canvasDataRef) canvasDataRef.current = null;
    restoreCanvas();
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const prevUrl = historyRef.current[historyRef.current.length - 1];
    historyRef.current = historyRef.current.slice(0, -1);
    setCanUndo(historyRef.current.length > 0);
    if (canvasDataRef) canvasDataRef.current = prevUrl;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.drawImage(img, 0, 0, rect.width, rect.height);
    };
    img.src = prevUrl;
  };

  const activeSheet =
    FORMULA_SHEETS.find((s) => s.id === formulaSubjectId) || FORMULA_SHEETS[0];

  return (
    <>
      {/* Subtle backdrop on smaller screens */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Slide-over drawer */}
      <aside
        aria-label="Formula Sheet and Rough Scratchpad"
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md transform border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-indigo-950 to-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/30 border border-indigo-400/40">
              <BookOpen className="h-4 w-4 text-indigo-200" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">Study Drawer</h3>
              <p className="text-[11px] text-indigo-200">
                AKTU Formulas &amp; Rough Scratchpad
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('formulas')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'formulas'
                ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sigma className="h-3.5 w-3.5" />
            Formula Reference
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('scratchpad')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'scratchpad'
                ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            Scratchpad &amp; Notes
          </button>
        </div>

        {/* Drawer Body */}
        {activeTab === 'formulas' ? (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Subject Pills */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-white px-4 py-3 sticky top-0 z-10">
              {FORMULA_SHEETS.map((sheet) => {
                const active = sheet.id === activeSheet.id;
                return (
                  <button
                    key={sheet.id}
                    type="button"
                    onClick={() => setFormulaSubjectId(sheet.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    {sheet.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="p-4 space-y-4">
              <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 px-3.5 py-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-indigo-950">
                  {activeSheet.title}
                </span>
                <span className="rounded-md bg-white border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  {activeSheet.code}
                </span>
              </div>

              {activeSheet.sections.map((section) => (
                <div
                  key={section.heading}
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="border-b border-slate-100 bg-slate-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                    {section.heading}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {section.items.map((item) => (
                      <div key={item.label} className="px-3.5 py-2.5 space-y-1">
                        <div className="text-[11px] font-semibold text-slate-500">
                          {item.label}
                        </div>
                        <div className="font-mono text-xs font-semibold text-slate-900 bg-slate-50/80 rounded-lg px-2.5 py-1.5 border border-slate-100 leading-relaxed">
                          {item.expr}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {/* Drawing Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTool('pen')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    tool === 'pen'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                  title="Pen"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  Pen
                </button>
                <button
                  type="button"
                  onClick={() => setTool('eraser')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    tool === 'eraser'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                  title="Eraser"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Erase
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={c.label}
                    onClick={() => {
                      setTool('pen');
                      setPenColor(c.value);
                    }}
                    className={`h-5 w-5 rounded-full border-2 transition-transform cursor-pointer ${
                      tool === 'pen' && penColor === c.value
                        ? 'scale-110 border-slate-900 ring-1 ring-indigo-400'
                        : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setStrokeWidth((w) => (w === 2.5 ? 5 : 2.5))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  title="Toggle stroke thickness"
                >
                  {strokeWidth === 2.5 ? 'Thin' : 'Bold'}
                </button>
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={handleUndo}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 disabled:opacity-40 cursor-pointer"
                  title="Undo last stroke"
                  aria-label="Undo"
                >
                  <Undo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  title="Clear scratchpad"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
            </div>

            {/* Canvas Drawing Area */}
            <div className="relative rounded-2xl border-2 border-slate-200 bg-white overflow-hidden shadow-inner">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-72 touch-none block cursor-crosshair"
              />
              <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] font-medium text-slate-400">
                Draw calculations with mouse or touch
              </span>
            </div>

            {/* Quick Text Notes */}
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="scratchpad-notes"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"
                >
                  <StickyNote className="h-3.5 w-3.5 text-indigo-600" />
                  Quick Rough Notes
                </label>
                {notes && (
                  <button
                    type="button"
                    onClick={() => onNotesChange('')}
                    className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    Clear notes
                  </button>
                )}
              </div>
              <textarea
                id="scratchpad-notes"
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder="Jot down matrix steps, K-map groupings, intermediate values, or formulas..."
                className="w-full flex-1 min-h-32 resize-none rounded-xl border border-slate-200 bg-amber-50/40 p-3 text-xs font-mono text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
