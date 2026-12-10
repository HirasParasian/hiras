import { useRef, useState } from 'react';
import { BasicPitch, noteFramesToTime, outputToNotesPoly } from '@spotify/basic-pitch';
import { Midi } from '@tonejs/midi';
import { Download, ExternalLink, Music2, Upload } from 'lucide-react';
import { usePageSEO } from '../hooks/usePageSEO';

const modes = [
  { id: 1, title: 'Instrumen tunggal', detail: 'Rekaman vokal, gitar, piano, atau instrumen lain menjadi MIDI.' },
  { id: 2, title: 'Lagu multi instrumen', detail: 'Transkripsi musik menjadi MIDI, partitur, dan tab gitar lewat MuScriptor.' },
];

export default function KoalaMidiPage() {
  usePageSEO({ title: 'Koala MIDI', description: 'Ubah rekaman instrumen menjadi MIDI atau transkripsikan lagu multi instrumen.', url: 'https://www.hiras.my.id/koala-midi' });
  const [mode, setMode] = useState(1);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const downloadUrl = useRef(null);

  function clearResult() {
    if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
    downloadUrl.current = null;
    setResult(null);
    setError('');
  }

  async function transcribe() {
    if (!file) return;
    clearResult();
    setProgress(0);
    let context;
    try {
      context = new AudioContext({ sampleRate: 22050 });
      const audio = await context.decodeAudioData(await file.arrayBuffer());
      const mono = new Float32Array(audio.length);
      for (let channel = 0; channel < audio.numberOfChannels; channel += 1) {
        const samples = audio.getChannelData(channel);
        for (let i = 0; i < mono.length; i += 1) mono[i] += samples[i] / audio.numberOfChannels;
      }
      const model = new BasicPitch(`${import.meta.env.BASE_URL}basic-pitch-model/model.json`);
      const midi = new Midi();
      const track = midi.addTrack();
      const allFrames = [];
      const allOnsets = [];
      await model.evaluateModel(mono, (frames, onsets) => {
        allFrames.push(...frames);
        allOnsets.push(...onsets);
      }, (percent) => setProgress(Math.round(percent * 100)));
      const notes = noteFramesToTime(outputToNotesPoly(allFrames, allOnsets));
      notes.forEach((note) => track.addNote({ midi: note.pitchMidi, time: Math.max(0, note.startTimeSeconds), duration: note.durationSeconds, velocity: Math.min(1, Math.max(0.1, note.amplitude)) }));
      if (!track.notes.length) throw new Error('Tidak ada nada yang terdeteksi. Coba rekaman instrumen yang lebih jelas.');
      downloadUrl.current = URL.createObjectURL(new Blob([midi.toArray()], { type: 'audio/midi' }));
      setResult({ url: downloadUrl.current, count: track.notes.length });
    } catch (cause) {
      setError(cause.message || 'Transkripsi gagal. Coba file audio lain.');
    } finally {
      await context?.close();
      setProgress(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Koala MIDI</h1>
        <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-300">Pilih jenis rekaman yang ingin kamu transkripsikan.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Pilih versi transkripsi">
        {modes.map((item) => (
          <button key={item.id} type="button" onClick={() => { setMode(item.id); clearResult(); }} aria-pressed={mode === item.id} className={`rounded-xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${mode === item.id ? 'border-orange-700 bg-orange-50 dark:border-orange-400 dark:bg-orange-950/30' : 'border-zinc-300 bg-white hover:border-orange-500 dark:border-zinc-700 dark:bg-zinc-900'}`}>
            <span className="text-sm font-semibold text-orange-800 dark:text-orange-300">Versi {item.id}</span>
            <strong className="mt-2 block text-xl">{item.title}</strong>
            <span className="mt-2 block text-sm leading-6 text-zinc-600 dark:text-zinc-300">{item.detail}</span>
          </button>
        ))}
      </div>
      <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        {mode === 1 ? <>
          <div className="mb-6 flex items-center gap-3"><Music2 className="text-orange-700 dark:text-orange-400" aria-hidden="true" /><h2 className="text-xl font-semibold">Audio ke MIDI</h2></div>
          <label htmlFor="midi-audio" className="block font-medium">Pilih rekaman audio</label>
          <input id="midi-audio" type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" onChange={(event) => { setFile(event.target.files?.[0] || null); clearResult(); }} className="mt-3 block w-full rounded-lg border border-zinc-300 p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-orange-100 file:px-3 file:py-2 file:font-semibold file:text-orange-900 dark:border-zinc-700 dark:file:bg-orange-950 dark:file:text-orange-200" />
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">Pemrosesan berjalan di perangkatmu. Rekaman panjang dapat membutuhkan waktu lebih lama. Hasilnya dapat diedit di aplikasi musik.</p>
          <button type="button" onClick={transcribe} disabled={!file || progress !== null} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-700 px-5 py-2 font-semibold text-white hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"><Upload size={18} aria-hidden="true" />{progress === null ? 'Ubah ke MIDI' : `Memproses ${progress}%`}</button>
          {progress !== null && <progress className="mt-4 block w-full accent-orange-700" value={progress} max="100" aria-label="Progres transkripsi" />}
          {error && <p role="alert" className="mt-5 text-sm text-red-700 dark:text-red-300">{error}</p>}
          {result && <div className="mt-6 border-t border-zinc-200 pt-6 dark:border-zinc-700"><p className="mb-4">Selesai. {result.count} nada terdeteksi.</p><a href={result.url} download={`${file.name.replace(/\.[^.]+$/, '')}.mid`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"><Download size={18} aria-hidden="true" />Unduh MIDI</a></div>}
        </> : <>
          <h2 className="text-xl font-semibold">Musik ke MIDI dan partitur</h2>
          <p className="mt-3 max-w-2xl leading-7 text-zinc-600 dark:text-zinc-300">Untuk rekaman yang berisi beberapa instrumen, gunakan MuScriptor. Unggah audio di situsnya, lalu unduh hasil MIDI, partitur PDF, atau tab gitar di sana.</p>
          <a href="https://muscriptor.kyutai.org/" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-700 px-5 py-2 font-semibold text-white hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">Buka MuScriptor <ExternalLink size={18} aria-hidden="true" /></a>
        </>}
      </section>
    </div>
  );
}
