import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crc32} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {credit, pngParts} from '../src/film/credit.js'
import {reviewReport} from '../src/film/reviews.js'

test('browser Blob and Node Buffer add the same PNG copyright without changing image data', async () => {
  const original = createCanvas(2, 2).toBuffer('image/png')
  const output = Buffer.concat(pngParts(original))
  const blob = new Blob(pngParts(new Blob([original])), {type:'image/png'})
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), output)

  const start = 33 // immediately after IHDR
  const length = output.readUInt32BE(start)
  const crcOffset = start + 8 + length
  assert.equal(output.toString('ascii', start + 4, start + 8), 'iTXt')
  assert.equal(output.readUInt32BE(crcOffset), crc32(output.subarray(start + 4, crcOffset)))
  assert.equal(output.toString('utf8', start + 8, crcOffset), 'Copyright\0\0\0\0\0' + credit)
  assert.deepEqual(Buffer.concat([output.subarray(0, start), output.subarray(crcOffset + 4)]), original)
})

test('downloaded reviews and PNGs identify the contributors, source and content license', () => {
  assert.equal(credit, 'SAFE by the SAFE contributors · https://github.com/Hendler/safe · CC BY-NC-ND 4.0 · https://creativecommons.org/licenses/by-nc-nd/4.0/')
  assert.equal(reviewReport({}).credit, credit)
})
