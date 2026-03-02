'use client';

import React from 'react';

const CRISIS_RESOURCES = [
  {
    name: 'Línea de la Vida',
    number: '800 911 2000',
    description: 'Atención 24/7 Depresión/Sustancias',
    type: 'Tel'
  },
  {
    name: 'SAPTEL',
    number: '55 5259 8121',
    description: 'Apoyo psicológico a distancia',
    type: 'Tel'
  },
  {
    name: 'Emergencias',
    number: '911',
    description: 'Ayuda inmediata',
    type: 'Tel'
  }
];

/**
 * PROMPT PARA CLAUDE:
 * Implementa la interfaz de usuario para el CrisisButton (Botón de Pánico).
 * Debe ser un botón flotante (fixed) en la esquina inferior derecha.
 * Al hacer clic, debe mostrar un modal o panel con los recursos de CRISIS_RESOURCES definidos arriba.
 * Usa Tailwind CSS para el diseño, con tonos rojos para indicar urgencia pero manteniendo una estética limpia y profesional.
 * Utiliza iconos de lucide-react (Phone, AlertCircle, etc.).
 */
export const CrisisButton = () => {
  // UI eliminada temporalmente para que Claude la implemente.
  return null;
};
