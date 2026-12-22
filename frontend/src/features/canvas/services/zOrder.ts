let lastTimestamp = 0

let sequence = 0

export const createZKey = () => {
  const now = Date.now()

  if (now === lastTimestamp) {
    sequence += 1
  } else {
    lastTimestamp = now
    sequence = 0
  }

  const timePart = now.toString(36).padStart(9, '0')
  const sequencePart = sequence.toString(36).padStart(3, '0')
  const randomPart = Math.floor(Math.random() * 1296)
    .toString(36)
    .padStart(2, '0')

  return `${timePart}${sequencePart}${randomPart}`
}

export const frameZKey = () => `0${createZKey()}`
