"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Volume2, Music } from "lucide-react";
import Link from "next/link";

// Default songs — admin can manage these via the admin panel
const DEFAULT_SONGS = [
  {
    id: "1",
    title: "Calma Interior",
    artist: "MoodSync",
    url: "/audio/calm.mp3",
  },
  {
    id: "2",
    title: "Reyna de Mi Vida",
    artist: "MoodSync",
    url: "/audio/Reyna%20de%20Mi%20Vida.mp3",
  },
  {
    id: "3",
    title: "Meditación Suave",
    artist: "MoodSync",
    url: "/audio/meditation.mp3",
  },
];

export default function MusicActivity() {
  const [songs] = useState(DEFAULT_SONGS);
  const [currentSong, setCurrentSong] = useState(songs[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
    };
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => { setIsPlaying(false); setProgress(0); setCurrentTime(0); nextSong(); };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentSong]);

  function togglePlay() {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  }

  function restart() {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    setProgress(0);
    setCurrentTime(0);
  }

  function seekTo(e: React.MouseEvent<HTMLDivElement>) {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    audioRef.current.currentTime = pct * duration;
  }

  function changeSong(song: typeof DEFAULT_SONGS[number]) {
    setCurrentSong(song);
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
    // Auto-play after switching
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }, 100);
  }

  function nextSong() {
    const idx = songs.findIndex((s) => s.id === currentSong.id);
    changeSong(songs[(idx + 1) % songs.length]);
  }

  function prevSong() {
    const idx = songs.findIndex((s) => s.id === currentSong.id);
    changeSong(songs[(idx - 1 + songs.length) % songs.length]);
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/recommendations"
          className="rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Música Relajante
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Escucha y déjate llevar
          </p>
        </div>
      </div>

      <audio ref={audioRef} src={currentSong.url} preload="metadata" />

      {/* Player Card */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-rose-500 p-1">
        <div className="rounded-[14px] bg-white p-8 dark:bg-gray-800">
          <div className="flex flex-col items-center text-center">
            {/* Album art placeholder */}
            <div className="mb-6 flex h-40 w-40 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-rose-100 dark:from-violet-900/30 dark:to-rose-900/30">
              <Volume2 className={`h-16 w-16 text-violet-400 ${isPlaying ? "animate-pulse" : ""}`} />
            </div>

            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {currentSong.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {currentSong.artist}
            </p>

            {/* Progress bar */}
            <div className="mt-6 w-full max-w-sm">
              <div
                className="h-1.5 w-full cursor-pointer rounded-full bg-gray-200 dark:bg-gray-700"
                onClick={seekTo}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-rose-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-xs text-gray-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={prevSong}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={togglePlay}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-violet-500 to-rose-500 text-white shadow-lg transition-all hover:shadow-xl"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6" />
                )}
              </button>
              <button
                onClick={nextSong}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-violet-50 p-4 text-center dark:bg-violet-950/30">
        <p className="text-sm text-violet-700 dark:text-violet-300">
          💜 Cierra los ojos, respira profundo y deja que la música te acompañe.
        </p>
      </div>

      {/* Song list */}
      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-800">
        <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
          Lista de reproducción
        </h3>
        <div className="space-y-1">
          {songs.map((song) => (
            <button
              key={song.id}
              onClick={() => changeSong(song)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                currentSong.id === song.id
                  ? "bg-violet-50 dark:bg-violet-950/30"
                  : "hover:bg-gray-50 dark:hover:bg-gray-700/50"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  currentSong.id === song.id
                    ? "bg-violet-500 text-white"
                    : "bg-gray-100 text-gray-400 dark:bg-gray-700"
                }`}
              >
                {currentSong.id === song.id && isPlaying ? (
                  <Volume2 className="h-4 w-4 animate-pulse" />
                ) : (
                  <Music className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${
                  currentSong.id === song.id
                    ? "text-violet-700 dark:text-violet-300"
                    : "text-gray-700 dark:text-gray-300"
                }`}>
                  {song.title}
                </p>
                <p className="text-xs text-gray-400">{song.artist}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
