import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
// The reveal's own lib imports, loaded from source rather than stubbed.
const loadTs = (path, deps = {}) => {
  const mod = { exports: {} };
  vm.runInNewContext(ts.transpileModule(readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, { exports: mod.exports, module: mod, require: (id) => deps[id] ?? require(id) });
  return mod.exports;
};
const fireNumber = loadTs('lib/fire-number.ts', { './sp500-history.ts': loadTs('lib/sp500-history.ts') });
const yearCubes = loadTs('components/ui/YearCubes.tsx', {'./YearCubes.module.css':{default:{cell:'year-cell'}}});
const signInCard = { default: (p) => React.createElement('signin-card', { 'data-verb': p.verb, 'data-tone': p.tone, onClick: p.onStart }) };
const skyScreens = loadTs('app/components/SkyScreens.tsx', {
  '@/lib/freedom-progress': loadTs('lib/freedom-progress.ts'),
  '@/lib/star-sky': loadTs('lib/star-sky.ts'),
  '@/components/ui': { Button: (p) => React.createElement('button', { onClick: p.onClick }, p.children) },
  '@/app/components/auth/SignInCard': signInCard,
});
// The pages are separate components: expand any that hold no hooks so the tree can be searched.
const expand = (node) => {
  if (!node || typeof node !== 'object') return node;
  if (typeof node.type === 'function' && node.type !== skyScreens.StarsScreen && node.type !== signInCard.default) return expand(node.type(node.props));
  if (node.props?.children === undefined) return node;
  return React.cloneElement(node, undefined, ...React.Children.toArray(node.props.children).map(expand));
};
// Exercise the real final-step component/callback without the video or animation.
let targetStep = 7;
const exports = {};
vm.runInNewContext(ts.transpileModule(readFileSync('app/components/RevealFlow.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText, {
  exports,
  require: (id) => id === 'react' ? {
    ...React, useEffect: () => {}, useMemo: (fn) => fn(), useRef: (value) => ({ current: value }),
    useState: (value) => [value === 1 ? targetStep : typeof value === 'function' ? value() : value, () => {}],
  } : id === '@/components/ui/YearCubes' ? yearCubes : id === '@/app/components/Logo' ? { default: () => React.createElement('img', { src: '/logo/horizon-color.svg', alt: 'UntilFire' }) } : id === '@/app/components/PercentileTrack' ? { default: () => null } : id === 'next/dynamic' ? { default: () => () => null } : id === '@/lib/currency' ? loadTs('lib/currency.ts') : id === '@/lib/fire-number' ? fireNumber
    : id === '@/lib/first-step' ? loadTs('lib/first-step.ts')
    // The sky and save pages (SkyScreens), loaded from source; the sign-up card inside is stubbed.
    : id === '@/app/components/SkyScreens' ? skyScreens
    : id === '@/lib/freedom-checks' ? loadTs('lib/freedom-checks.ts')
    : id === '@/app/components/auth/SignInCard' ? signInCard
    // The Freedom age share button (D-98), stubbed: test:freedom-share covers it.
    : id === '@/app/components/ShareFreedomYear' ? { default: () => null }
    : require(id),
});
const props = {
  freeDaysCount: 41,
  freedomAge: 52, freedomYear: 2048, yearsToFire: 22, planningAge: 30,
  ageWasAssumed: false, returnPct: fireNumber.DEFAULT_RETURN_PCT, isAlreadyFire: false, fireTarget: 1200000, pctThere: 0,
  savingsRatePct: 20, usBaselineRate: 5, fireBenchmarkRate: 25,
  expatHome: { name: 'Austin', lat: 30, lng: -97 }, expatBaseAge: 52, expatCities: [],
  formatCompact: (n) => `$${n}`, onAdjust: () => {}, onShare: () => {},
};
function findButton(node, label) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'button' && String(node.props.children).includes(label)) return node;
  for (const child of React.Children.toArray(node.props?.children)) {
    const match = findButton(child, label);
    if (match) return match;
  }
}
function findCard(node) {
  if (!node || typeof node !== 'object') return;
  if (node.props?.verb) return node;
  for (const child of React.Children.toArray(node.props?.children)) {
    const match = findCard(child);
    if (match) return match;
  }
}
// The save step is the sign-up card itself (D-96): starting sign-up keeps the result.
for (const yearsToFire of [22, 0]) {
  let kept = 0;
  const tree = exports.default({ ...props, freeDaysCount: 41, yearsToFire, prefill: {}, onKeepResult: () => { kept++; }, onSave: () => { throw new Error('the save step does not leave for /login'); } });
  const html = renderToStaticMarkup(tree);
  assert.match(html, /Free (at|in)/);
  assert.match(html, /Every forgotten subscription, found/);
  assert.match(html, /data-verb="Save"/);
  assert.match(html, /data-tone="sky"/);
  // The calculator computes no improved age, so no arrow or "if you follow your plan" is made up.
  assert.doesNotMatch(html, /→ \d|if you follow your plan/);
  // The proof line is only ever a real count: with none loaded, it is absent (never a made-up number).
  assert.doesNotMatch(html, /people checked their freedom age/);
  assert.doesNotMatch(html, /EXPLORE SCENARIOS|Save \$500|future 5% raise|sabbatical/);
  const expanded = expand(tree);
  for (const label of ['Back to your sky', 'Share result', 'See my Home first']) assert.ok(findButton(expanded, label), label);
  let peeks = 0;
  findButton(expand(exports.default({ ...props, yearsToFire, prefill: {}, onKeepResult: () => {}, onPeek: () => { peeks++; } })), 'See my Home first').props.onClick();
  assert.equal(peeks, 1);
  assert.equal(findButton(expanded, 'Adjust inputs'), undefined, 'final save step follows the approved forward-only flow');
  findCard(expanded).props.onStart();
  assert.equal(kept, 1);
}
// Your sky (10) comes right before save: free days as stars, or "Your first star is close" at zero.
{
  targetStep = 10;
  const stars = renderToStaticMarkup(exports.default({ ...props, prefill: {}, onKeepResult: () => {} }));
  assert.match(stars, /Your sky so far/);
  assert.match(stars, /stars already unlocked/);
  // The way on is the read-only Home preview; saving stays one tap away (peek before sign-up).
  assert.match(stars, /See my Home/);
  assert.match(stars, /Save my plan/);
  {
    // The page's own handlers: "See my Home" is onPeek, "Save my plan" its own step.
    let peeked = 0;
    const findStars = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === skyScreens.StarsScreen) return node;
      for (const child of React.Children.toArray(node.props?.children)) { const m = findStars(child); if (m) return m; }
    };
    const el = findStars(exports.default({ ...props, prefill: {}, onKeepResult: () => {}, onPeek: () => { peeked++; } }));
    el.props.onPeek();
    assert.equal(peeked, 1);
    assert.equal(typeof el.props.onSave, 'function');
  }
  assert.match(stars, /41 gold stars among 365/);
  assert.match(stars, /Every gold star is a day each year your money already pays for/);
  const none = renderToStaticMarkup(exports.default({ ...props, freeDaysCount: 0, prefill: {}, onKeepResult: () => {} }));
  assert.match(none, /Your first star is close/);
  assert.doesNotMatch(none, /stars already unlocked|\/365/);
  targetStep = 7;
}
{
  let saves = 0;
  const tree = exports.default({ ...props, yearsToFire: null, prefill: {}, onKeepResult: () => {}, onSave: () => { saves++; } });
  const html = renderToStaticMarkup(tree);
  assert.match(html, /Save my starting point/);
  findButton(tree, 'Save my starting point').props.onClick();
  assert.equal(saves, 1);
  assert.match(html, /Not reached under these assumptions/);
  assert.doesNotMatch(html, /2048|Infinity|NaN|Free years|Share result/);
  assert.ok(findButton(tree, 'Adjust inputs'));
}
console.log('Starting-point save and unreachable-result rendering checks passed.');
// Verify the real save handler carries entered numbers through the browser handoff.
const home = readFileSync('app/HomeClient.tsx', 'utf8');
const ast = ts.createSourceFile('HomeClient.tsx', home, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let handler;
function visit(node) {
  if (ts.isFunctionDeclaration(node) && node.name?.text === 'RevealScreen') {
    function find(child) {
      if (ts.isVariableStatement(child) && ['prefill', 'keepResult', 'onSave', 'onPeek'].includes(child.declarationList.declarations[0].name.getText(ast))) handler = (handler ?? '') + child.getText(ast) + '\n';
      ts.forEachChild(child, find);
    }
    find(node);
  }
  ts.forEachChild(node, visit);
}
visit(ast);
assert.ok(handler, 'Starting-point save handler exists');
for (const retireYear of [2048, null]) {
  let saved;
  let destination;
  // The handler records which CTA was used before saving (eb53299), so the
  // sandbox provides the analytics call and checks what it was given.
  const tracked = [];
  const scope = {
    trackRevealCtaClicked: (props) => { tracked.push(JSON.parse(JSON.stringify(props))); },
    exports: {}, Math, Date, takeHome: 60000, savings: 1000,
    city: { name: 'Austin', col: 48000 }, stateKey: 'TX',
    result: { fireTarget: 1200000, retireYear }, planningAge: 30,
    // An age the visitor gave, or none: the assumed 30 is never saved as theirs.
    currentAge: retireYear ? 34 : undefined,
    portfolioBalance: 25000, landingSource: 'beta', currency: 'USD', marketReturn: 0.05,
    freedomAge: retireYear ? 52 : null, ageWasAssumed: !retireYear,
    saveCalculatorPrefill: (value) => { saved = JSON.parse(JSON.stringify(value)); },
    router: { push: (path) => { destination = path; } },
  };
  vm.runInNewContext(ts.transpileModule(`${handler}\nexports.save = onSave;exports.peek = onPeek;`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, scope);
  scope.exports.save('reveal_save_step');
  assert.deepEqual(tracked, [{ placement: 'reveal_save_step', landingSource: 'beta' }], 'the save click is tracked once, with its placement');
  assert.equal(saved.monthlyIncome, 5000);
  assert.equal(saved.monthlySavings, 1000);
  assert.equal(saved.monthlySpendEstimate, 4000);
  assert.equal(saved.portfolioBalance, 25000);
  assert.equal(saved.retireYear, retireYear ?? undefined);
  assert.equal(saved.realReturn, 0.05, 'the growth the result was shown at carries into the dashboard');
  assert.equal(saved.currentAge, retireYear ? 34 : undefined, 'only an age the visitor entered is saved, never the assumed 30');
  assert.equal(saved.freedomAge, retireYear ? 52 : undefined, 'the freedom age shown (not an assumed one) carries to the Home preview');
  assert.equal(destination, '/login');
  // "See my Home" keeps the answers and opens the preview; it is not a save click, so nothing is tracked as one.
  saved = undefined; destination = undefined; tracked.length = 0;
  scope.exports.peek();
  assert.equal(destination, '/preview');
  assert.equal(saved.monthlyIncome, 5000);
  assert.deepEqual(tracked, []);
}
console.log('Starting-point handoff preserves entered finances and omits unreached dates.');

// Monthly figures must remain exact even though the target uses compact labels.
targetStep=9;
const monthly=renderToStaticMarkup(exports.default({...props,prefill:{monthlyIncome:4500,monthlySavings:1500,monthlySpendEstimate:3000,defaultCurrency:'USD'}}));
assert.match(monthly,/\$1,500 a month/);assert.doesNotMatch(monthly,/\$2k/);
console.log('Your first step shows the exact entered monthly saving.');
