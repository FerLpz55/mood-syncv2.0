'use client';

import { useState } from 'react';
import { Phone, AlertTriangle, X, Shield } from 'lucide-react';

/**
 * Botón de Crisis — fixed bottom-left en desktop, oculto en móvil.
 * Llama al 911 por defecto al hacer click.
 * Expandible para ver más recursos.
 */
export function CrisisButton() {
  const [expanded, setExpanded] = useState(false);

  function handleCall911() {
    window.location.href = 'tel:911';
  }

  return (
    <>
      {/* Fixed bottom-right, to the left of VoiceAssistant FAB */}
      <div className="fixed bottom-6 right-20 z-50">
        {expanded ? (
          <div className="w-72 rounded-2xl bg-white p-4 shadow-2xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-red-500" />
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  Línea de Crisis
                </span>
              </div>
              <button
                onClick={() => setExpanded(false)}
                className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            </div>

            <button
              onClick={handleCall911}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-red-700 hover:shadow-xl mb-2"
            >
              <Phone className="h-4 w-4" />
              Llamar al 911
            </button>

            <div className="space-y-2">
              <a
                href="tel:8009112000"
                className="flex items-center gap-2 rounded-lg bg-gray-50 p-2.5 text-xs transition-colors hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                <Phone className="h-3.5 w-3.5 text-green-500" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Línea de la Vida</p>
                  <p className="text-gray-500 dark:text-gray-400">800 911 2000</p>
                </div>
              </a>
              <a
                href="tel:5552598121"
                className="flex items-center gap-2 rounded-lg bg-gray-50 p-2.5 text-xs transition-colors hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                <Phone className="h-3.5 w-3.5 text-green-500" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">SAPTEL</p>
                  <p className="text-gray-500 dark:text-gray-400">55 5259 8121</p>
                </div>
              </a>
            </div>

            <p className="mt-3 text-center text-xs text-gray-400 dark:text-gray-500">
              No estás solo. Pedir ayuda es un acto de valentía.
            </p>
          </div>
        ) : (
          <button
            onClick={handleCall911}
            onContextMenu={(e) => { e.preventDefault(); setExpanded(true); }}
            title="Click: Llamar al 911 | Click derecho: Ver más recursos"
            className="group flex h-12 items-center gap-2 rounded-full bg-red-600 pl-3 pr-4 text-white shadow-xl shadow-red-200 transition-all hover:bg-red-700 hover:shadow-2xl dark:shadow-red-900/30"
          >
            <AlertTriangle className="h-5 w-5" />
            <span className="text-sm font-bold">SOS</span>
          </button>
        )}
      </div>
    </>
  );
}

/**
 * Crisis Widget for mobile (shown from Settings).
 */
export function CrisisWidget() {
  return (
    <a
      href="tel:911"
      className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 p-4 text-white shadow-lg transition-all hover:shadow-xl"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
        <Phone className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-bold">Botón de Crisis</p>
        <p className="text-xs text-red-100">Toca para llamar al 911</p>
      </div>
    </a>
  );
}
