import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play } from 'lucide-react';

const ROW_HEIGHT = 12;
const PIXELS_PER_SECOND = 90;
const KEY_WIDTH = 48;

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export default function MidiPreview({ notes, duration, url, filename }) {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [follow, setFollow] = useState(true);
  const [error, setError] = useState('');
  const contextRef = useRef(null);
  const playbackRef = useRef(null);
  const viewportRef = useRef(null);
  const timerRef = useRef(null);
  const positionRef = useRef(0);
  const sortedNotes = useMemo(() => [...notes].sort((a, b) => a.time - b.time), [notes]);
  const lowest = Math.max(21, Math.min(...notes.map((note) => note.midi)) - 3);
  const highest = Math.min(108, Math.max(...notes.map((note) => note.midi)) + 3);
  const pitchCount = highest - lowest + 1;
  const canvasWidth = Math.max(680, Math.ceil(duration * PIXELS_PER_SECOND) + 30);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    playbackRef.current?.voices.forEach((voice) => { try { voice.stop(); } catch { /* already stopped */ } });
    contextRef.current?.close();
  }, []);

  function stop() {
    clearInterval(timerRef.current);
    timerRef.current = null;
    playbackRef.current?.voices.forEach((voice) => { try { voice.stop(); } catch { /* already stopped */ } });
    playbackRef.current = null;
    setPlaying(false);
  }

  function seek(seconds) {
    const next = Math.max(0, Math.min(duration, seconds));
    const wasPlaying = Boolean(playbackRef.current);
    stop();
    positionRef.current = next;
    setPosition(next);
    if (wasPlaying && next < duration) start(next);
  }

  function schedule(note, context, at, voices) {
    const start = Math.max(at, context.currentTime);
    const remaining = note.duration - Math.max(0, positionRef.current - note.time);
    if (remaining <= 0) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 440 * 2 ** ((note.midi - 69) / 12);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(Math.min(0.12, note.velocity * 0.12), start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + Math.max(0.03, remaining));
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + Math.max(0.03, remaining) + 0.02);
    voices.add(oscillator);
    oscillator.onended = () => voices.delete(oscillator);
  }

  async function start(from = positionRef.current) {
    try {
      const context = contextRef.current || new AudioContext();
      contextRef.current = context;
      await context.resume();
      const startTime = context.currentTime;
      const voices = new Set();
      const playback = { startTime, from, voices, index: sortedNotes.findIndex((note) => note.time + note.duration > from) };
      if (playback.index < 0) playback.index = sortedNotes.length;
      playbackRef.current = playback;
      setPlaying(true);
      setError('');
      timerRef.current = setInterval(() => {
        if (playbackRef.current !== playback) return;
        const current = from + context.currentTime - startTime;
        positionRef.current = Math.min(duration, current);
        setPosition(positionRef.current);
        while (playback.index < sortedNotes.length && sortedNotes[playback.index].time < current + 0.35) {
          const note = sortedNotes[playback.index];
          schedule(note, context, startTime + Math.max(0, note.time - from), voices);
          playback.index += 1;
        }
        if (current >= duration) stop();
      }, 50);
    } catch {
      setError('Audio tidak dapat diputar di browser ini.');
      stop();
    }
  }

  useEffect(() => {
    if (!follow || !playing || !viewportRef.current) return;
    const viewport = viewportRef.current;
    const x = position * PIXELS_PER_SECOND;
    if (x > viewport.scrollLeft + viewport.clientWidth * 0.72) {
      viewport.scrollLeft = x - viewport.clientWidth * 0.3;
    }
  }, [position, follow, playing]);

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900" aria-label="Pratinjau MIDI">
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4 dark:border-zinc-700">
        <button type="button" onClick={() => playing ? stop() : start(position >= duration ? 0 : position)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-700 px-4 font-semibold text-white hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">{playing ? <Pause size={17} /> : <Play size={17} />} {playing ? 'Jeda' : 'Putar MIDI'}</button>
        <span className="tabular-nums text-sm text-zinc-600 dark:text-zinc-300">{formatTime(position)} / {formatTime(duration)}</span>
        <label className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={follow} onChange={(event) => setFollow(event.target.checked)} className="accent-orange-700" /> Ikuti playhead</label>
      </div>
      <div ref={viewportRef} className="max-h-[510px] overflow-auto bg-[#f5f2ec] dark:bg-zinc-950">
        <div className="relative" style={{ width: canvasWidth + KEY_WIDTH, height: pitchCount * ROW_HEIGHT }}>
          <div className="sticky left-0 z-20 h-full w-12 border-r border-zinc-400 bg-white dark:bg-zinc-800">
            {Array.from({ length: pitchCount }, (_, index) => {
              const pitch = highest - index;
              const black = [1, 3, 6, 8, 10].includes(pitch % 12);
              return <div key={pitch} className={`border-b border-zinc-300 dark:border-zinc-600 ${black ? 'w-8 bg-zinc-800 dark:bg-zinc-950' : 'bg-white dark:bg-zinc-200'}`} style={{ height: ROW_HEIGHT }} title={`MIDI ${pitch}`} />;
            })}
          </div>
          <div className="absolute inset-y-0" style={{ left: KEY_WIDTH, width: canvasWidth, backgroundImage: `linear-gradient(to right, rgba(120,113,108,.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,113,108,.16) 1px, transparent 1px)`, backgroundSize: `${PIXELS_PER_SECOND}px ${ROW_HEIGHT}px` }} onClick={(event) => seek((event.clientX - event.currentTarget.getBoundingClientRect().left) / PIXELS_PER_SECOND)} role="presentation">
            {notes.map((note, index) => <div key={index} className="absolute rounded-sm bg-orange-700 dark:bg-orange-400" style={{ left: note.time * PIXELS_PER_SECOND, top: (highest - note.midi) * ROW_HEIGHT + 2, width: Math.max(2, note.duration * PIXELS_PER_SECOND), height: ROW_HEIGHT - 4 }} title={`Nada ${note.midi}, ${formatTime(note.time)}`} />)}
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-zinc-900 dark:bg-white" style={{ left: position * PIXELS_PER_SECOND }} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t border-zinc-200 p-4 dark:border-zinc-700">
        <label htmlFor="midi-position" className="text-sm font-medium">Posisi</label>
        <input id="midi-position" type="range" min="0" max={duration} step="0.01" value={position} onChange={(event) => seek(Number(event.target.value))} className="min-w-32 flex-1 accent-orange-700" />
        <a href={url} download={filename} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-4 font-semibold hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"><Download size={17} /> Unduh MIDI</a>
      </div>
      {error && <p role="alert" className="px-4 pb-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
    </section>
  );
}
