// Generates the illustrated scenes for a short through Runware's REST API.
// Plain fetch, no SDK (§20). The key is read from video/.env and never printed.
//
//   node scripts/runware.mjs scripts/s1-scenes.json [sceneId ...]
//
// Writes public/scenes/<short>/<id>.png and appends what each call cost to
// public/scenes/<short>/cost.log, so the credit balance is known, not guessed.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const env = Object.fromEntries(
  fs.readFileSync(path.join(root, '.env'), 'utf8')
    .split('\n').filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^(['"])(.*)\1$/, '$2')]),
);
const KEY = env.RUNWARE_API_KEY;
if (!KEY) throw new Error('RUNWARE_API_KEY missing from video/.env');

const [specPath, ...only] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(path.resolve(root, specPath), 'utf8'));
const outDir = path.join(root, 'public', 'scenes', spec.short);
fs.mkdirSync(outDir, { recursive: true });

const scenes = spec.scenes.filter((s) => only.length === 0 || only.includes(s.id));
let total = 0;
for (const s of scenes) {
  const task = {
    taskType: 'imageInference',
    taskUUID: crypto.randomUUID(),
    model: spec.model,
    positivePrompt: `${s.prompt}. ${spec.style}`,
    negativePrompt: spec.negative,
    width: spec.width,
    height: spec.height,
    steps: spec.steps,
    seed: s.seed ?? spec.seed,
    numberResults: 1,
    outputType: 'URL',
    outputFormat: 'PNG',
    includeCost: true,
  };
  if (!spec.negative) delete task.negativePrompt;
  const res = await fetch('https://api.runware.ai/v1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify([task]),
  });
  const json = await res.json();
  if (json.errors?.length) { console.error(s.id, JSON.stringify(json.errors)); continue; }
  const r = json.data[0];
  const img = Buffer.from(await (await fetch(r.imageURL)).arrayBuffer());
  fs.writeFileSync(path.join(outDir, `${s.id}.png`), img);
  total += r.cost ?? 0;
  fs.appendFileSync(path.join(outDir, 'cost.log'),
    `${new Date().toISOString()} ${s.id} ${spec.model} $${r.cost}\n`);
  console.log(`${s.id}  $${r.cost}`);
}
console.log(`total $${total.toFixed(4)}`);
