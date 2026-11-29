#!/usr/bin/env node
/**
 * A website signup count that matches the phone.
 *
 * The phone emits funnel_signup_completed only for a first sign-in. The
 * website emits that same event on every sign-in, and keeps doing so. A
 * separate event fires once per new website account.
 *
 * Run: npm run test:signup-new-user
 */
import { readFileSync } from 'node:fs';
import { isFirstSignIn } from '../lib/auth-user.ts';
import {
  NEW_SIGNUP_STORAGE_KEY,
  claimNewSignupEmit,
  clearNewSignupClaimsForTests,
  readTrackedNewSignups,
  rememberNewSignup,
  shouldEmitNewSignup,
} from '../lib/signup-new-user.ts';

const checks = [];
const check = (name, ok, detail = '') => checks.push({ name, ok, detail });
const at = (msAgo, now) => new Date(now - msAgo).toISOString();

function memoryStore(initial = null) {
  const data = new Map(initial ? [[NEW_SIGNUP_STORAGE_KEY, initial]] : []);
  return {
    data,
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, value); },
  };
}

// ── Who counts as new
{
  const now = Date.parse('2026-11-29T12:00:00Z');
  check('a code typed two minutes after the account was made still counts as a first sign-in',
    isFirstSignIn({ created_at: at(120_000, now), email_confirmed_at: at(2_000, now) }, now));
  check('confirmation just inside one minute is new, and the minute itself is not',
    isFirstSignIn({ created_at: at(59_999, now), email_confirmed_at: at(59_999, now) }, now) &&
    !isFirstSignIn({ created_at: at(60_000, now), email_confirmed_at: at(60_000, now) }, now));
  check('a returning email user is not new',
    !isFirstSignIn({ created_at: at(9e8, now), email_confirmed_at: at(8e8, now) }, now));
  check('a new Google account is new, and a returning one is not',
    isFirstSignIn({ created_at: at(3_000, now), email_confirmed_at: at(3_000, now) }, now) &&
    !isFirstSignIn({ created_at: at(9e8, now), email_confirmed_at: at(9e8, now) }, now));
  check('confirmed_at is used when the email confirmation time is missing',
    isFirstSignIn({ created_at: at(9e8, now), email_confirmed_at: null, confirmed_at: at(1_000, now) }, now) &&
    !isFirstSignIn({ created_at: at(9e8, now), email_confirmed_at: null, confirmed_at: at(120_000, now) }, now));
  check('without a confirmation time it falls back to when the account was made',
    isFirstSignIn({ created_at: at(5_000, now) }, now) && !isFirstSignIn({ created_at: at(120_000, now) }, now));
  check('an unparseable confirmation time is not a new account',
    !isFirstSignIn({ created_at: 'not-a-time' }, now) &&
    !isFirstSignIn({ created_at: at(9e8, now), email_confirmed_at: '' }, now));
  check('a recent created_at does not override an older confirmation',
    !isFirstSignIn({ created_at: at(1_000, now), email_confirmed_at: at(120_000, now) }, now));
}

// ── Whether to emit
check('a new external account emits',
  shouldEmitNewSignup({ userId: 'user-1', isNewUser: true, isInternal: false }));
check('a returning account does not emit',
  !shouldEmitNewSignup({ userId: 'user-1', isNewUser: false, isInternal: false }));
check('an internal account does not emit',
  !shouldEmitNewSignup({ userId: 'founder', isNewUser: true, isInternal: true }));
check('a missing user id does not emit',
  !shouldEmitNewSignup({ userId: '', isNewUser: true, isInternal: false }));

// ── Once per account, including a refresh
{
  clearNewSignupClaimsForTests();
  const store = memoryStore();
  check('the first claim emits and remembers the account',
    claimNewSignupEmit('user-1', store) &&
    readTrackedNewSignups(store.getItem(NEW_SIGNUP_STORAGE_KEY)).includes('user-1'));
  check('a second call on the same page does not emit',
    !claimNewSignupEmit('user-1', store));
  clearNewSignupClaimsForTests();
  check('a later page load with the same storage does not emit',
    !claimNewSignupEmit('user-1', store));
  check('a different account still emits',
    claimNewSignupEmit('user-2', store));
  clearNewSignupClaimsForTests();
  const broken = {
    getItem() { throw new Error('private'); },
    setItem() { throw new Error('private'); },
  };
  check('storage that throws still emits once on this page',
    claimNewSignupEmit('user-3', broken) && !claimNewSignupEmit('user-3', broken));
  clearNewSignupClaimsForTests();
  check('corrupt storage is ignored and the account can emit',
    claimNewSignupEmit('user-4', memoryStore('not-json')));
  const capped = rememberNewSignup(Array.from({ length: 50 }, (_, i) => `old-${i}`), 'newest');
  check('the remembered list stays bounded and keeps the newest account',
    capped.length === 50 && capped.at(-1) === 'newest' && !capped.includes('old-0'));
  clearNewSignupClaimsForTests();
}

// ── Wiring. The old event stays; the new one is gated.
const finish = readFileSync('lib/auth-finish.ts', 'utf8');
const analytics = readFileSync('lib/analytics.ts', 'utf8');
const events = readFileSync('lib/analytics-events.ts', 'utf8');
const contract = readFileSync('docs/analytics/EVENTS.md', 'utf8');
const phone = readFileSync('mobile/src/state/auth.tsx', 'utf8');
check('every sign-in still records funnel_signup_completed',
  /trackSignupCompleted\(\{ isNewUser, authProvider: method \}\)/.test(finish));
check('the new event is sent only after the new-account and internal checks, and only once claimed',
  /shouldEmitNewSignup\(\{[\s\S]*?isInternal: isInternalUser\(session\.user\.id\)[\s\S]*?\}\) && claimNewSignupEmit\(session\.user\.id, signupStore\(\)\)/.test(finish) &&
  /trackSignupNewUser\(\{ userId: session\.user\.id, authProvider: method \}\)/.test(finish));
check('the helper refuses an internal id and sends the same instant beacon',
  /function trackSignupNewUser[\s\S]*?if \(isInternalUser\(input\.userId\)\) return;[\s\S]*?is_new_user: true,[\s\S]*?auth_provider: input\.authProvider,[\s\S]*?platform: 'web',[\s\S]*?SIGNUP_NEW_USER, props, \{ sendInstantly: true \}/.test(analytics));
check('the event name follows the funnel contract',
  /SIGNUP_NEW_USER: 'funnel_signup_new_user'/.test(events) && contract.includes('funnel_signup_new_user'));
check('the phone still emits funnel_signup_completed only for a first sign-in, and has no second event name',
  /if \(!isFirstSignIn\(session\.user\)\) return[\s\S]*?Events\.SIGNUP_COMPLETED/.test(phone) &&
  !/funnel_signup_new_user/.test(phone));

let failed = 0;
for (const c of checks) {
  console.log(`${c.ok ? '✓' : '✗'} ${c.name}${c.detail && !c.ok ? `  — ${c.detail}` : ''}`);
  if (!c.ok) failed++;
}
console.log(failed ? `\nNew-user signup verification failed: ${failed} check(s).` : '\nNew-user signup verification passed');
process.exit(failed ? 1 : 0);
