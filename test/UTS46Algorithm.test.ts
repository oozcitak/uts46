import { suite, test } from 'node:test'
import { strictEqual } from 'node:assert'
import * as uts46 from '../lib/index.js'

suite('UTS46Algorithm', () => {

  test('toUnicode - non-transitional', () => {
    strictEqual(uts46.toUnicode("fass.de", { transitionalProcessing: false }), "fass.de")
    strictEqual(uts46.toUnicode("faß.de", { transitionalProcessing: false }), "faß.de")
    strictEqual(uts46.toUnicode("Faß.de", { transitionalProcessing: false }), "faß.de")
    strictEqual(uts46.toUnicode("xn--fa-hia.de", { transitionalProcessing: false }), "faß.de")
  })

  test('toASCII - transitional', () => {
    strictEqual(uts46.toASCII("fass.de"), "fass.de")
    strictEqual(uts46.toASCII("faß.de"), "fass.de")
    strictEqual(uts46.toASCII("Faß.de"), "fass.de")
    strictEqual(uts46.toASCII("xn--fa-hia.de"), "xn--fa-hia.de")
  })

  test('toASCII - non-transitional', () => {
    strictEqual(uts46.toASCII("fass.de", { transitionalProcessing: false }), "fass.de")
    strictEqual(uts46.toASCII("faß.de", { transitionalProcessing: false }), "xn--fa-hia.de")
    strictEqual(uts46.toASCII("Faß.de", { transitionalProcessing: false }), "xn--fa-hia.de")
    strictEqual(uts46.toASCII("xn--fa-hia.de", { transitionalProcessing: false }), "xn--fa-hia.de")
  })

  test('decoded Punycode label must be NFC', () => {
    // xn--u-ccb decodes to "u" + U+0308 (not NFC)
    const output = { errors: false }
    strictEqual(uts46.toUnicode("xn--u-ccb.com", {}, output), "ü.com")
    strictEqual(output.errors, true)
    strictEqual(uts46.toASCII("xn--u-ccb.com"), null)
    // NFC label is still accepted
    strictEqual(uts46.toASCII("xn--tda.com"), "xn--tda.com")
  })

  test('toASCII - trailing root dot and DNS length', () => {
    strictEqual(uts46.toASCII("example.com."), "example.com.")
    strictEqual(uts46.toASCII("."), null)
    strictEqual(uts46.toASCII("example..com."), null)
    const l63 = "a".repeat(63)
    const l61 = "a".repeat(61)
    const name253 = `${l63}.${l63}.${l63}.${l61}`
    strictEqual(uts46.toASCII(name253)?.length, 253)
    strictEqual(uts46.toASCII(name253 + ".")?.length, 254)
    strictEqual(uts46.toASCII(name253 + "a"), null)
    strictEqual(uts46.toASCII(name253 + "a."), null)
  })

})