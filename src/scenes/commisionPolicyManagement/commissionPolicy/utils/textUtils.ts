export const truncateText = (text: string, maxLength: number = 70) => {
  if (!text) return "-"
  if (text.length > maxLength) {
    return text.substring(0, maxLength) + "..."
  }
  return text
}