const pointsPerPixel = 0.75

const maxPageSide = 14400

const encoder = new TextEncoder()

export const pageSizeFor = (width: number, height: number) => {
  const scale = Math.min(pointsPerPixel, maxPageSide / Math.max(width, height))

  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

export const buildImagePdf = (
  jpeg: Uint8Array,
  pixelWidth: number,
  pixelHeight: number,
  page: { width: number; height: number },
) => {
  const content = `q ${page.width} 0 0 ${page.height} 0 0 cm /Im0 Do Q`

  const objects: Array<Array<string | Uint8Array>> = [
    ['<< /Type /Catalog /Pages 2 0 R >>'],
    ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
    [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.width} ${page.height}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    ],
    [
      `<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      '\nendstream',
    ],
    [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`],
  ]

  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0

  const push = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part

    chunks.push(bytes)
    length += bytes.length
  }

  push('%PDF-1.4\n')

  objects.forEach((parts, index) => {
    offsets.push(length)
    push(`${index + 1} 0 obj\n`)
    parts.forEach(push)
    push('\nendobj\n')
  })

  const xrefOffset = length
  const entries = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')

  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}`)
  push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`)

  const output = new Uint8Array(length)
  let cursor = 0

  chunks.forEach((chunk) => {
    output.set(chunk, cursor)
    cursor += chunk.length
  })

  return output
}
