/** Converts a six-digit hex color to an rgba() string with the given alpha. */
export function rgba(hex: string, alpha: number): string {
  const value = Number.parseInt(hex.replace('#', ''), 16)
  const red = (value >> 16) & 0xff
  const green = (value >> 8) & 0xff
  const blue = value & 0xff

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}
