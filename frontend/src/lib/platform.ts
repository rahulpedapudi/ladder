const isAppleDevice =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(
    `${navigator.platform ?? ""} ${navigator.userAgent ?? ""}`
  )

export const modKeyLabel = isAppleDevice ? "⌘" : "Ctrl"
export const commandKeyLabel = isAppleDevice ? "⌘K" : "Ctrl K"
