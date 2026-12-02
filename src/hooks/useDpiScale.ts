// hooks/useDpiScale.ts
import { useEffect, useState } from "react"

export default function useDpiScale() {
  const [dpiScale, setDpiScale] = useState<number>(1)

  useEffect(() => {
    const updateScale = () => setDpiScale(window.devicePixelRatio || 1)
    updateScale()

    window.addEventListener("resize", updateScale)
    return () => window.removeEventListener("resize", updateScale)
  }, [])

  return dpiScale
}
