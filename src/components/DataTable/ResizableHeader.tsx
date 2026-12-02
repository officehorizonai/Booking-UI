import React, { useCallback, useRef, useState } from "react"
import { Resizable } from "react-resizable"
import "./resizable-header.less"

export type ResizeData = { size: { width: number; height: number } }
export type ResizeCallback = (e: React.SyntheticEvent, data: ResizeData) => void

export type ResizableHeaderProps = {
  /** Độ rộng hiện tại của cột. Không có width => render <th> thường (không kéo được). */
  width?: number
  minWidth?: number
  maxWidth?: number
  /** Chỉ được gọi 1 lần khi THẢ chuột (không gọi liên tục lúc đang kéo) */
  onResize?: ResizeCallback
  className?: string
  [key: string]: any
}

/**
 * Header cell hỗ trợ kéo giãn độ rộng cột.
 *
 * Tối ưu performance: trong lúc kéo, width tạm được giữ ở state cục bộ của chính <th>
 * này nên chỉ 1 cell re-render; vạch xanh chỉ báo di chuyển theo chuột. Width thật của
 * cột chỉ commit ra ngoài khi thả chuột -> tránh re-render toàn bộ table (tới 500 dòng)
 * ở mỗi lần mousemove.
 *
 * Lưu ý về react-resizable: deltaX trong callback là GIA SỐ của từng bước kéo, và thư
 * viện tính `size.width = props.width + deltaX`. Vì vậy bắt buộc phải feed lại width
 * tạm (draft) vào <Resizable> ở mỗi bước, nếu không giá trị trả về sẽ không cộng dồn.
 */
const ResizableHeader: React.FC<ResizableHeaderProps> = (props) => {
  const {
    width,
    minWidth = 80,
    maxWidth = 1200,
    onResize,
    className,
    ...restProps
  } = props

  const [draft, setDraft] = useState<number | null>(null)
  const draftRef = useRef<number | null>(null)

  const updateDraft = useCallback((value: number | null) => {
    draftRef.current = value
    setDraft(value)
  }, [])

  const clamp = useCallback(
    (w: number) => Math.min(maxWidth, Math.max(minWidth, Math.round(w))),
    [minWidth, maxWidth]
  )

  const handleResizeStart = useCallback(
    (e: any) => {
      e.stopPropagation()
      updateDraft(width || 0)
    },
    [updateDraft, width]
  )

  const handleResizing = useCallback(
    (_e: any, data: ResizeData) => {
      updateDraft(clamp(data.size.width))
    },
    [clamp, updateDraft]
  )

  const handleResizeStop = useCallback(
    (e: any) => {
      const final = clamp(draftRef.current ?? width ?? 0)
      updateDraft(null)
      if (onResize && final !== width) {
        onResize(e, { size: { width: final, height: 0 } })
      }
    },
    [clamp, onResize, updateDraft, width]
  )

  if (!width) {
    return <th className={className} {...restProps} />
  }

  const dragging = draft !== null
  const currentWidth = draft ?? width

  return (
    <Resizable
      className={className}
      width={currentWidth}
      height={0}
      axis="x"
      minConstraints={[minWidth, 0]}
      maxConstraints={[maxWidth, 0]}
      handle={(_axis: any, ref: any) => (
        <span
          ref={ref}
          className={`react-resizable-handle${dragging ? " is-dragging" : ""}`}
          style={dragging ? { transform: `translateX(${currentWidth - width}px)` } : undefined}
          onClick={(e) => e.stopPropagation()}
        />
      )}
      onResizeStart={handleResizeStart}
      onResize={handleResizing}
      onResizeStop={handleResizeStop}
      draggableOpts={{ enableUserSelectHack: true }}
    >
      <th {...restProps} />
    </Resizable>
  )
}

export const resizableComponent = {
  header: {
    cell: ResizableHeader,
  },
}

export default ResizableHeader
