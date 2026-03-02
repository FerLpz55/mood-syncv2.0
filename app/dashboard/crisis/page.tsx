"use client";

import { Phone, ExternalLink, AlertTriangle, Heart, Shield } from "lucide-react";
import type { CrisisResource } from "@/types";

const CRISIS_RESOURCES: CrisisResource[] = [
  {
    id: "1",
    country: "México",
    name: "Línea de la Vida",
    phone: "800 911 2000",
    url: "https://www.gob.mx/salud/conadic",
    description: "Línea de atención emocional y prevención del suicidio. 24/7.",
  },
  {
    id: "2",
    country: "México",
    name: "SAPTEL",
    phone: "55 5259 8121",
    url: "https://www.saptel.org.mx",
    description: "Servicio de atención psicológica telefónica. 24/7.",
  },
  {
    id: "3",
    country: "Internacional",
    name: "Crisis Text Line",
    phone: "Text HOME to 741741",
    url: "https://www.crisistextline.org",
    description: "Apoyo por mensaje de texto (inglés). 24/7.",
  },
  {
    id: "4",
    country: "España",
    name: "Teléfono de la Esperanza",
    phone: "717 003 717",
    url: "https://www.telefonodelaesperanza.org",
    description: "Línea de atención en crisis y prevención del suicidio.",
  },
  {
    id: "5",
    country: "Argentina",
    name: "Centro de Asistencia al Suicida",
    phone: "(011) 5275-1135",
    url: "https://www.casbuenosaires.com.ar",
    description: "Atención las 24 horas.",
  },
];

export default function CrisisPage() {
  return (
    <div className="space-y-6">
      {/* SOS Header */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 p-8 text-white shadow-xl shadow-rose-200 dark:shadow-rose-900/30">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <AlertTriangle className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Línea de Crisis</h1>
          <p className="mt-2 max-w-md text-sm text-rose-100">
            Si estás pasando por un momento difícil, no estás solo. Aquí tienes
            recursos profesionales de ayuda inmediata.
          </p>
        </div>
      </div>

      {/* Encouragement */}
      <div className="flex items-start gap-3 rounded-2xl bg-violet-50 p-5 dark:bg-violet-950/30">
        <Heart className="mt-0.5 h-5 w-5 shrink-0 text-violet-500" />
        <div>
          <p className="text-sm font-medium text-violet-900 dark:text-violet-200">
            Recuerda que pedir ayuda es un acto de valentía
          </p>
          <p className="mt-1 text-xs text-violet-600 dark:text-violet-400">
            Las crisis son temporales y hay personas capacitadas esperando para
            ayudarte. Mereces sentirte bien.
          </p>
        </div>
      </div>

      {/* Resources */}
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
          <Shield className="h-5 w-5 text-blue-500" />
          Recursos de ayuda
        </h2>
        {CRISIS_RESOURCES.map((resource) => (
          <div
            key={resource.id}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {resource.name}
                  </h3>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                    {resource.country}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {resource.description}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`tel:${resource.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-green-100 px-3 py-2 text-xs font-medium text-green-700 transition-colors hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
              >
                <Phone className="h-3.5 w-3.5" />
                {resource.phone}
              </a>
              {resource.url && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-100 px-3 py-2 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Sitio web
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Emergency note */}
      <div className="rounded-2xl bg-red-50 p-5 text-center dark:bg-red-950/30">
        <p className="text-sm font-medium text-red-800 dark:text-red-200">
          Si estás en peligro inmediato, llama al número de emergencias de tu país
        </p>
        <a
          href="tel:911"
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-red-700 hover:shadow-xl"
        >
          <Phone className="h-4 w-4" />
          Llamar al 911
        </a>
      </div>
    </div>
  );
}
