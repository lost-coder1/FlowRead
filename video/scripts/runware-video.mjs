// One image-to-video clip through Runware's videoInference task. Plain fetch (§20).
// The key is read from video/.env and never printed.
//
//   node scripts/runware-video.mjs <id> <image.png> "<motion prompt>" [model] [seconds]
//
// Writes public/scenes/s1/<id>.mp4 and logs date, id, model and cost to cost.log.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const line = fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')
  .find((l) => l.startsWith('RUNWARE_API_KEY='));
const KEY = line?.slice(line.indexOf('=') + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
if (!KEY) throw new Error('RUNWARE_API_KEY missing from video/.env');

const [id, imagePath, prompt, model = 'alibaba:wan@3.0', seconds = '5'] = process.argv.slice(2);
const outDir = path.join(root, 'public', 'scenes', 's1');
const call = (tasks) => fetch('https://api.runware.ai/v1', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
  body: JSON.stringify(tasks),
}).then((r) => r.json());

const taskUUID = crypto.randomUUID();
const image = `data:image/png;base64,${fs.readFileSync(path.resolve(root, imagePath)).toString('base64')}`;
const sent = await call([{
  taskType: 'videoInference', taskUUID, model,
  positivePrompt: prompt,
  frameImages: [{ inputImage: image, frame: 'first' }],
  width: 720, height: 1280, duration: Number(seconds),
  outputFormat: 'MP4', deliveryMethod: 'async', includeCost: true,
}]);
if (sent.errors?.length) { console.error(JSON.stringify(sent.errors)); process.exit(1); }

for (let i = 0; i < 120; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  const got = await call([{ taskType: 'getResponse', taskUUID }]);
  if (got.errors?.length) { console.error(JSON.stringify(got.errors)); process.exit(1); }
  const r = got.data?.find((d) => d.taskUUID === taskUUID);
  if (r?.status === 'success' && r.videoURL) {
    fs.writeFileSync(path.join(outDir, `${id}.mp4`),
      Buffer.from(await (await fetch(r.videoURL)).arrayBuffer()));
    fs.appendFileSync(path.join(outDir, 'cost.log'),
      `${new Date().toISOString()} ${id} ${model} ${seconds}s $${r.cost}\n`);
    console.log(`${id}  ${model}  $${r.cost}`);
    process.exit(0);
  }
  if (r?.status === 'error') { console.error(JSON.stringify(r)); process.exit(1); }
}
console.error('timed out after 10 minutes; taskUUID', taskUUID);
