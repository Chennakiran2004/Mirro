const storageKey = 'mirro.guestId'

const createGuestId = () => `guest-${crypto.randomUUID().slice(0, 8)}`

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
