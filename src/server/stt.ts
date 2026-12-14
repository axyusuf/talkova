// Konuşma → metin. Varsayılan: laptopta yerel whisper.cpp (anahtarsız). GROQ_API_KEY varsa Groq.
/* eslint-disable @typescript-eslint/no-require-imports */
// Node modülleri tembel yüklenir: yayın sunucusunda (EAS Hosting) child_process yoktur, orada yalnız Groq çalışır.
const node = () => ({
  run: (require('node:util') as typeof import('node:util')).promisify((require('node:child_process') as typeof import('node:child_process')).execFile),
  fs: require('node:fs') as typeof import('node:fs'),
  fsp: require('node:fs/promises') as typeof import('node:fs/promises'),
  os: require('node:os') as typeof import('node:os'),
  join: (require('node:path') as typeof import('node:path')).join,
});

export type SttWord = { w: string; p: number };
export type SttResult = { text: string; words: SttWord[]; engine: 'whisper' | 'groq' };

function paths() {
  const { os, join } = node();
  const dir = process.env.WHISPER_DIR || join(os.homedir(), '.tools', 'whisper');
  return {
    cli: join(dir, 'Release', 'whisper-cli.exe'),
    model: join(dir, 'ggml-base.en.bin'),
    ffmpeg: join(process.cwd(), 'node_modules', 'ffmpeg-static', 'ffmpeg.exe'),
  };
}

export function sttReady() {
  if (process.env.GROQ_API_KEY) return true;
  try {
    const { fs } = node();
    return Object.values(paths()).every((p) => fs.existsSync(p));
  } catch {
    return false;
  }
}

const clean = (s: string) => s.replace(/\[[^\]]*\]|\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();

type WhisperJson = { transcription: { text: string; tokens?: { text: string; p: number }[] }[] };

export function parseWhisper(json: WhisperJson): { text: string; words: SttWord[] } {
  const words: SttWord[] = [];
  for (const seg of json.transcription) {
    for (const t of seg.tokens ?? []) {
      if (t.text.startsWith('[_')) continue;
      const isStart = t.text.startsWith(' ') || words.length === 0;
      if (isStart) words.push({ w: t.text.trim(), p: t.p });
      else {
        const last = words[words.length - 1];
        last.w += t.text;
        if (/\w/.test(t.text)) last.p = Math.min(last.p, t.p);
      }
    }
  }
  return { text: clean(json.transcription.map((s) => s.text).join(' ')), words: words.filter((x) => /\w/.test(x.w)) };
}

async function groq(audio: Buffer, ext: string): Promise<SttResult> {
  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(audio)]), `audio.${ext}`);
  form.append('model', 'whisper-large-v3-turbo');
  form.append('language', 'en');
  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);
  const { text } = (await res.json()) as { text: string };
  return { text: clean(text), words: [], engine: 'groq' };
}

async function local(audio: Buffer, ext: string): Promise<SttResult> {
  const { run, fsp: { mkdtemp, readFile, rm, writeFile }, os, join } = node();
  const { cli, model, ffmpeg } = paths();
  const dir = await mkdtemp(join(os.tmpdir(), 'konuskan-'));
  try {
    const input = join(dir, `src.${ext}`);
    const wav = join(dir, 'in.wav');
    await writeFile(input, audio);
    await run(ffmpeg, ['-y', '-i', input, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav], { timeout: 30_000 });
    await run(cli, ['-m', model, '-f', wav, '-l', 'en', '-t', '4', '-np', '-ojf', '-of', join(dir, 'out')], {
      timeout: 60_000,
    });
    const json = JSON.parse(await readFile(join(dir, 'out.json'), 'utf8')) as WhisperJson;
    return { ...parseWhisper(json), engine: 'whisper' };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export const transcribe = (audio: Buffer, ext: string) =>
  process.env.GROQ_API_KEY ? groq(audio, ext) : local(audio, ext);
