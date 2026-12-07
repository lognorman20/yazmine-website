import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSignup, parseUsPhone } from './signup.ts'

test('a signup needs an email', () => {
  assert.deepEqual(parseSignup({ firstName: 'Ada', phone: '2125550142' }), { kind: 'invalid', field: 'email' })
  assert.deepEqual(parseSignup({ email: '   ', phone: '2125550142' }), { kind: 'invalid', field: 'email' })
  assert.deepEqual(parseSignup(null), { kind: 'invalid', field: 'body' })
})

test('a malformed email is rejected', () => {
  for (const email of ['ada', 'ada@example', 'ada @example.com', '@example.com']) {
    assert.deepEqual(parseSignup({ email }), { kind: 'invalid', field: 'email' }, email)
  }
})

test('a signup needs a phone', () => {
  for (const phone of [undefined, null, '', '   ']) {
    assert.deepEqual(parseSignup({ email: 'ada@example.com', phone, smsConsent: true }), { kind: 'invalid', field: 'phone' }, String(phone))
  }
})

test('a non-US phone is rejected', () => {
  for (const phone of ['+44 20 7946 0958', '+33 1 23 45 67 89', '555-0142', '(012) 555-0142', 'call me']) {
    assert.deepEqual(parseSignup({ email: 'ada@example.com', phone }), { kind: 'invalid', field: 'phone' }, phone)
  }
})

test('common US formats normalize to E.164', () => {
  for (const phone of ['(212) 555-0142', '212.555.0142', '2125550142', '1 212 555 0142', '+1 (212) 555-0142']) {
    assert.equal(parseUsPhone(phone), '+12125550142', phone)
  }
})

test('a valid body parses into a Signup with a lowercased email and trimmed fields', () => {
  assert.deepEqual(parseSignup({ firstName: '  Ada ', email: ' Ada@Example.COM ', phone: '212-555-0142', smsConsent: true }), {
    kind: 'ok',
    signup: { firstName: 'Ada', email: 'ada@example.com', phone: { number: '+12125550142', smsConsent: true } },
  })
  assert.deepEqual(parseSignup({ firstName: '', email: 'ada@example.com', phone: '2125550142' }), {
    kind: 'ok',
    signup: { firstName: null, email: 'ada@example.com', phone: { number: '+12125550142', smsConsent: false } },
  })
})

test('a filled honeypot is spam', () => {
  assert.deepEqual(parseSignup({ email: 'ada@example.com', website: 'http://spam.example' }), { kind: 'spam' })
})
