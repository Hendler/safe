export const credit = 'SAFE by the SAFE contributors · https://github.com/Hendler/safe · CC BY-NC-ND 4.0 · https://creativecommons.org/licenses/by-nc-nd/4.0/'

// PNG iTXt, uncompressed UTF-8. The keyword terminator is followed by zero
// flag and method bytes, then empty language and translated keyword fields.
function copyrightChunk() {
  const bytes = new TextEncoder().encode('iTXtCopyright\0\0\0\0\0' + credit)
  const chunk = new Uint8Array(bytes.length + 8)
  const view = new DataView(chunk.buffer)
  view.setUint32(0, bytes.length - 4)
  chunk.set(bytes, 4)
  // PNG CRC-32 covers the four-byte type and the data, excluding the length.
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  view.setUint32(chunk.length - 4, ~crc)
  return chunk
}

const copyright = copyrightChunk()

// Both canvas encoders emit the eight-byte signature and 25-byte IHDR
// first. Slice the Blob or Buffer without decoding or repainting the image.
export function pngParts(png) {
  return [png.slice(0, 33), copyright, png.slice(33)]
}
