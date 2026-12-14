const fs = require('fs');
const store = {};
global.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};
let asked = 0;
global.window = {
  Capacitor: { Plugins: { FlowReadReview: { requestReview: () => { asked++; return Promise.resolve({requested:true}); } } } },
};
global.AppState = { activeModal: null };
const day = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const src = fs.readFileSync('www/js/features/review.js', 'utf8');
eval(src + '\nglobal.ReviewFeature = ReviewFeature;');

function reset(tenureDays) {
  for (const k of Object.keys(store)) delete store[k];
  store['fr_first_launch_day'] = iso(Date.now() - tenureDays * day);
  asked = 0; global.AppState.activeModal = null; global.window.__frErrorShown = false;
}
const t = [];
const check = (name, got, want) => t.push([name, got === want, got, want]);

reset(30);
check('9th nudge-read: no ask', ReviewFeature.afterNudgeUnlock(9), false);
check('10th nudge-read: asks', ReviewFeature.afterNudgeUnlock(10), true);
check('  native called once', asked, 1);
check('11th, same day: refused (90-day gap)', ReviewFeature.afterNudgeUnlock(11), false);

reset(30);
store['fr_review_asked'] = JSON.stringify({ count: 1, lastAt: Date.now() - 91 * day });
check('2nd ask after 91 days: allowed', ReviewFeature.afterNudgeUnlock(25), true);
reset(30);
store['fr_review_asked'] = JSON.stringify({ count: 1, lastAt: Date.now() - 89 * day });
check('2nd ask after 89 days: refused', ReviewFeature.afterNudgeUnlock(25), false);
reset(30);
store['fr_review_asked'] = JSON.stringify({ count: 2, lastAt: Date.now() - 400 * day });
check('3rd ask ever: refused for good', ReviewFeature.afterNudgeUnlock(50), false);

reset(3);
check('tenure 3 days: refused', ReviewFeature.afterNudgeUnlock(10), false);
reset(7);
check('tenure 7 days: allowed', ReviewFeature.afterNudgeUnlock(10), true);

reset(30);
global.AppState.activeModal = 'share-sheet';
check('a modal of ours is open: refused', ReviewFeature.afterNudgeUnlock(10), false);
reset(30);
global.window.__frErrorShown = true;
check('error card this session: refused', ReviewFeature.afterNudgeUnlock(10), false);

reset(30);
check('home with nothing armed: no ask', ReviewFeature.onHome(), false);
ReviewFeature.armAfterBookFinished();
check('book finished: nothing on this render', asked, 0);
check('next open: asks', ReviewFeature.onHome(), true);
check('open after that: armed flag spent', ReviewFeature.onHome(), false);

reset(2);
ReviewFeature.armAfterBookFinished();
check('armed but too new: no ask', ReviewFeature.onHome(), false);
check('  and the flag is spent anyway', store['fr_review_armed'], undefined);

reset(30);
delete global.window.Capacitor;
check('browser / no plugin: refused', ReviewFeature.afterNudgeUnlock(10), false);

let bad = 0;
t.forEach(([n, ok, got, want]) => { if (!ok) bad++; console.log((ok ? '  PASS  ' : '  FAIL  ') + n + (ok ? '' : '   got ' + JSON.stringify(got) + ', wanted ' + JSON.stringify(want))); });
console.log(bad ? '\n' + bad + ' FAILED' : '\nALL PASS (' + t.length + ' checks)');
