import { describe, expect, it } from 'vitest'

import { buildImagePdf, pageSizeFor } from './pdfDocument'

const decode = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes)

describe('pdfDocument', () => {
  it('sizes the page from pixels and caps very large boards', () => {
    expect(pageSizeFor(1600, 800)).toEqual({ width: 1200, height: 600 })
    expect(pageSizeFor(40000, 20000)).toEqual({ width: 14400, height: 7200 })
  })

  it('writes a one-page document whose cross-reference table points at each object', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9])
    const text = decode(buildImagePdf(jpeg, 200, 100, { width: 150, height: 75 }))

    expect(text.startsWith('%PDF-1.4')).toBe(true)
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true)
    expect(text).toContain('/MediaBox [0 0 150 75]')
    expect(text).toContain(`/Length ${jpeg.length}`)

    const xrefOffset = Number(/startxref\n(\d+)/.exec(text)?.[1])
    const offsets = [...text.slice(xrefOffset).matchAll(/(\d{10}) 00000 n /g)].map((match) =>
      Number(match[1]),
    )

    expect(text.slice(xrefOffset, xrefOffset + 4)).toBe('xref')
    expect(offsets).toHaveLength(5)
    offsets.forEach((offset, index) => {
      expect(text.slice(offset, offset + 7)).toBe(`${index + 1} 0 obj`)
    })
  })
})
