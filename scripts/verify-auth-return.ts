import assert from 'node:assert/strict'
import { authReturnCode, isAuthReturn } from '../mobile/src/lib/auth-return.ts'

// The Google return link in the real app and in Expo Go.
assert.equal(authReturnCode('untilfire://auth?code=abc-123'), 'abc-123')
assert.equal(authReturnCode('untilfire:///auth?code=abc-123&state=x'), 'abc-123')
assert.equal(authReturnCode('exp://192.168.1.4:8081/--/auth?code=abc'), 'abc')
assert.equal(authReturnCode('/auth?code=a%2Fb'), 'a/b')
assert.equal(authReturnCode('untilfire://auth#code=frag'), 'frag')

// A return with an error, or any other link, carries no code.
assert.equal(authReturnCode('untilfire://auth?error=access_denied&error_description=No'), null)
assert.equal(authReturnCode('untilfire://auth'), null)
assert.equal(authReturnCode('untilfire://sky?code=abc'), null)
assert.equal(authReturnCode('untilfire://authors?code=abc'), null)
assert.equal(authReturnCode('https://www.untilfire.com/auth/callback?code=abc'), null)
assert.equal(authReturnCode('untilfire://auth?code=%E0%A4%A'), null)

// The router check is unchanged for the paths +native-intent sees.
assert.ok(isAuthReturn('/auth'))
assert.ok(isAuthReturn('auth?code=1'))
assert.ok(!isAuthReturn('/sign-in'))

console.log('auth-return: ok')
