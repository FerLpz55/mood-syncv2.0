"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Eraser,
  Download,
  Palette,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";

const COLORS = [
  "#000000", "#FFFFFF", "#EF4444", "#F97316", "#EAB308",
  "#22C55E", "#3B82F6", "#8B5CF6", "#EC4899", "#6B7280",
  "#92400E", "#0D9488",
];

export default function DrawingActivity() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(4);
  const [isEraser, setIsEraser] = useState(false);
  const [saved, setSaved] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    // White background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getPos = useCallback(
    (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      if ("touches" in e) {
        const touch = e.touches[0];
        return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
      }
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    },
    []
  );

  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    setIsDrawing(true);
    const pos = getPos(e);
    lastPos.current = pos;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = isEraser ? "#FFFFFF" : color;
    ctx.fill();
  }

  function draw(e: React.MouseEvent | React.TouchEvent) {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !lastPos.current) return;

    const pos = getPos(e);
    ctx.strokeStyle = isEraser ? "#FFFFFF" : color;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  }

  function endDraw() {
    setIsDrawing(false);
    lastPos.current = null;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, rect.width, rect.height);
  }

  function saveCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `moodsync-dibujo-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/recommendations"
          className="rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dibujar y Colorear
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Expresa lo que sientes a través del arte
          </p>
        </div>
      </div>

      {/* Canvas */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700">
        <canvas
          ref={canvasRef}
          className="h-[400px] w-full cursor-crosshair touch-none"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-800">
        {/* Colors */}
        <div className="flex flex-wrap gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { setColor(c); setIsEraser(false); }}
              className={`h-7 w-7 rounded-full border-2 transition-all ${
                color === c && !isEraser
                  ? "border-violet-500 scale-110"
                  : "border-gray-200 dark:border-gray-600"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />

        {/* Brush size */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setBrushSize(Math.max(1, brushSize - 2))}
            className="rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Minus className="h-4 w-4 text-gray-500" />
          </button>
          <span className="w-6 text-center text-xs text-gray-500">{brushSize}</span>
          <button
            onClick={() => setBrushSize(Math.min(30, brushSize + 2))}
            className="rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Plus className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />

        {/* Tools */}
        <button
          onClick={() => setIsEraser(!isEraser)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            isEraser
              ? "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
          }`}
        >
          <Eraser className="h-3.5 w-3.5" />
          Borrador
        </button>

        <button
          onClick={clearCanvas}
          className="flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Limpiar
        </button>

        <button
          onClick={saveCanvas}
          className="ml-auto flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-rose-500 px-4 py-1.5 text-xs font-bold text-white shadow-md transition-all hover:shadow-lg"
        >
          <Download className="h-3.5 w-3.5" />
          {saved ? "¡Guardado!" : "Guardar"}
        </button>
      </div>

      <div className="rounded-2xl bg-violet-50 p-4 text-center dark:bg-violet-950/30">
        <p className="text-sm text-violet-700 dark:text-violet-300">
          🎨 No hay reglas. Dibuja lo que sientas. Tu arte es válido.
        </p>
      </div>
    </div>
  );
}
