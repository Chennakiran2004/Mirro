const storageKey = 'mirro.guestId'

const createGuestId = () => `guest-${crypto.randomUUID().slice(0, 8)}`

const hashText = (text: string) =>
  [...text].reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) % 100000, 7)

export const getGuestId = () => {
  try {
    const existing = sessionStorage.getItem(storageKey)

    if (existing) {
      return existing
    }

    const created = createGuestId()

    sessionStorage.setItem(storageKey, created)

    return created
  } catch {
    return createGuestId()
  }
}

export const getGuestName = (guestId: string) => `Guest ${String(hashText(guestId) % 9000 + 1000)}`

export const pickColor = (seed: string, palette: readonly string[]) =>
  palette[hashText(seed) % palette.length] ?? '#2456C9'
