import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react"
import ResizableHeader, { ResizeData } from "./ResizableHeader"

const STORAGE_PREFIX = "table-col-widths:"

/** Tham chiếu ổn định, tránh tạo mảng mới mỗi render */
const EMPTY_COLUMNS: any[] = []

/** Class đánh dấu ô auto-fit (xem resizable-header.less) */
const AUTO_CELL_CLASS = "auto-width-cell"
const AUTO_COL_CLASS_PREFIX = "auto-width-col-"
/** Class bật chế độ đo, chỉ tồn tại trong 1 nhịp useLayoutEffect */
const MEASURING_CLASS = "measuring-auto-width"

/** Cột đệm hứng khoảng trống thừa (xem B3 trong hook) */
const FILLER_COLUMN_KEY = "__resizable_filler__"
const FILLER_CELL_CLASS = "resizable-filler-cell"

/**
 * Bề rộng nội dung thật của một ô (đã gồm padding).
 *
 * Đo bằng `Range` bọc phần nội dung bên trong ô — trả về đúng bounding box của
 * nội dung, cả khi nội dung là block/flex (cụm nút) lẫn inline (tiêu đề header
 * là text thuần).
 *
 * KHÔNG dùng `scrollWidth`: khi ô rộng hơn nội dung thì `scrollWidth` trả về
 * chính bề rộng ô (đang có thể đã bị kéo giãn), làm phép đo phình theo width
 * hiện tại thay vì bám nội dung.
 */
const measureCellContent = (node: HTMLElement): number => {
  const style = window.getComputedStyle(node)
  const padding = parseFloat(style.paddingLeft || "0") + parseFloat(style.paddingRight || "0")

  let contentWidth = 0
  try {
    const range = document.createRange()
    range.selectNodeContents(node)
    contentWidth = range.getBoundingClientRect().width
  } catch {
    contentWidth = 0
  }

  // Ô rỗng -> bỏ qua, để hàng/ô khác quyết định
  if (!contentWidth) return 0

  return Math.ceil(contentWidth + padding)
}

export type UseResizableColumnsOptions = {
  /** Bật/tắt. Mặc định true. (Hook luôn được gọi để không vi phạm rules-of-hooks) */
  enabled?: boolean
  /** Key lưu độ rộng vào localStorage. Bỏ trống => tự suy ra từ danh sách column key. */
  storageKey?: string
  /** Độ rộng tối thiểu khi kéo (px). Mặc định 80 */
  minWidth?: number
  /** Độ rộng tối đa khi kéo (px). Mặc định 1200 */
  maxWidth?: number
  /** Các column key KHÔNG cho kéo. Cột có `fixed` luôn được tự động loại trừ. */
  excludeKeys?: string[]
  /** Width mặc định cho cột chưa khai báo width. Mặc định 150 */
  defaultWidth?: number
  /**
   * Width khởi tạo theo từng cột (key -> px), dùng khi CHƯA có giá trị đã lưu
   * trong localStorage (lần đầu render / sau khi resetWidths). Ưu tiên hơn
   * `col.width` và `defaultWidth`, nhưng vẫn nhường cho width người dùng đã
   * kéo giãn trước đó. Không áp dụng cho cột auto-fit (auto-fit luôn đo lại
   * theo nội dung).
   */
  initialWidths?: Record<string, number>
  /**
   * Width dự phòng cho cột `fixed` (cột thao tác) trước khi đo được nội dung thật.
   * Mặc định 320.
   */
  fixedColumnWidth?: number
  /**
   * Tự co giãn cột theo nội dung rộng nhất (ô hoặc header). Mặc định true.
   * Mặc định áp dụng cho các cột `fixed` (cột thao tác).
   */
  autoWidth?: boolean
  /** Các column key muốn auto-fit thêm (ngoài các cột `fixed`) */
  autoWidthKeys?: string[]
  /** Đệm thêm sau khi đo (px). Mặc định 8 */
  autoWidthPadding?: number
  /** Ref tới phần tử bao <Table> — cần để đo DOM. DataTableBudget tự truyền. */
  containerRef?: React.RefObject<HTMLElement | null>
  /** Đổi giá trị này để buộc đo lại (thường truyền chính dataSource) */
  dataVersion?: any
}

const getColKey = (col: any, index: number): string =>
  String(col?.key ?? col?.dataIndex ?? `col-${index}`)

/** djb2 hash -> base36, dùng để sinh storageKey ngắn gọn từ danh sách cột */
const hashString = (input: string): string => {
  let hash = 5381
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i)
  }
  return (hash >>> 0).toString(36)
}

const readStored = (storageKey?: string): Record<string, number> => {
  if (!storageKey) return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + storageKey)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

const writeStored = (storageKey: string | undefined, value: Record<string, number>) => {
  if (!storageKey) return
  try {
    window.localStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(value))
  } catch {
    /* quota / private mode -> bỏ qua */
  }
}

/**
 * Bọc mảng columns của antd Table để hỗ trợ kéo giãn độ rộng cột.
 *
 * Thông thường KHÔNG cần gọi trực tiếp: `DataTableBudget` đã tự áp dụng cho <Table>
 * con của nó. Chỉ dùng hook này khi cần gắn thủ công vào một <Table> nằm ngoài
 * DataTableBudget.
 *
 *   const { columns, mergeTableProps } = useResizableColumns(baseColumns)
 *   <Table {...mergeTableProps({ scroll: { y: 400 } })} />
 *
 * Lưu ý: MỌI cột đều được gán width dạng số (từ col.width, localStorage hoặc
 * defaultWidth) vì antd không resize được cột có width undefined.
 */
export const useResizableColumns = (
  baseColumns: any,
  options: UseResizableColumnsOptions = {}
) => {
  const {
    enabled = true,
    storageKey,
    minWidth = 80,
    maxWidth = 1200,
    excludeKeys = [],
    defaultWidth = 150,
    initialWidths,
    fixedColumnWidth = 320,
    autoWidth = true,
    autoWidthKeys = [],
    autoWidthPadding = 8,
    containerRef,
    dataVersion,
  } = options

  const source: any[] = Array.isArray(baseColumns) ? baseColumns : EMPTY_COLUMNS

  // Chữ ký của bảng: chuỗi primitive nên dùng làm dependency ổn định được
  // (mảng columns ở các scene thường bị tạo mới ở mỗi lần render)
  const columnsSignature = source.map((col, i) => getColKey(col, i)).join("|")

  const effectiveStorageKey = useMemo(() => {
    if (storageKey) return storageKey
    if (!columnsSignature) return undefined
    return `auto-${hashString(columnsSignature)}`
  }, [storageKey, columnsSignature])

  const [widthMap, setWidthMap] = useState<Record<string, Record<string, number>>>({})
  const storedWidths = useMemo(() => readStored(effectiveStorageKey), [effectiveStorageKey])
  const widths = widthMap[effectiveStorageKey || ""] ?? storedWidths

  const handleResize = useCallback(
    (key: string) => (_e: any, data: ResizeData) => {
      if (!effectiveStorageKey) return
      setWidthMap((prev) => {
        const current = prev[effectiveStorageKey] ?? readStored(effectiveStorageKey)
        const nextWidths = { ...current, [key]: data.size.width }
        writeStored(effectiveStorageKey, nextWidths)
        return { ...prev, [effectiveStorageKey]: nextWidths }
      })
    },
    [effectiveStorageKey]
  )

  const resetWidths = useCallback(() => {
    if (!effectiveStorageKey) return
    try {
      window.localStorage.removeItem(STORAGE_PREFIX + effectiveStorageKey)
    } catch {
      /* bỏ qua */
    }
    setWidthMap((prev) => ({ ...prev, [effectiveStorageKey]: {} }))
  }, [effectiveStorageKey])

  // ─── Auto-fit theo nội dung ────────────────────────────────────────────────
  const [autoWidths, setAutoWidths] = useState<Record<string, number>>({})
  const autoWidthsRef = useRef<Record<string, number>>({})
  autoWidthsRef.current = autoWidths

  const isAutoColumn = useCallback(
    (col: any, key: string) => autoWidth && (!!col?.fixed || autoWidthKeys.includes(key)),
    [autoWidth, autoWidthKeys.join("|")]
  )

  // ─── Bề rộng khung chứa, để phân bổ phần dư ────────────────────────────────
  const [containerWidth, setContainerWidth] = useState(0)

  useLayoutEffect(() => {
    const node = containerRef?.current
    if (!enabled || !node || typeof ResizeObserver === "undefined") return

    const sync = () =>
      setContainerWidth(Math.floor(node.getBoundingClientRect().width) || 0)
    sync()

    const observer = new ResizeObserver(sync)
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, containerRef])

  const columns = useMemo(() => {
    if (!enabled) return source

    // B1: chốt width cơ sở của từng cột
    const resolved = source.map((col: any, index: number) => {
      const key = getColKey(col, index)
      const isAuto = isAutoColumn(col, key)
      // Cột fixed thường là cột thao tác nhiều nút -> rộng hơn mặc định
      // Thứ tự ưu tiên: width khai báo trên cột > initialWidths (nếu có) > mặc định
      const fallback =
        Number(col?.width) ||
        initialWidths?.[key] ||
        (col?.fixed ? fixedColumnWidth : defaultWidth)
      return {
        col,
        key,
        index,
        isAuto,
        isFixed: !!col?.fixed,
        // Cột auto: ưu tiên giá trị đo được từ nội dung thật
        width: isAuto ? autoWidths[key] ?? fallback : widths[key] ?? fallback,
      }
    })

    // B2: dựng lại column của antd
    const built = resolved.map(({ col, key, index, isAuto, isFixed, width }) => {
      if (isAuto) {
        const marker = `${AUTO_CELL_CLASS} ${AUTO_COL_CLASS_PREFIX}${index}`
        return {
          ...col,
          width,
          onCell: (record: any, rowIndex?: number) => {
            const base =
              typeof col?.onCell === "function" ? col.onCell(record, rowIndex) : {}
            return {
              ...base,
              className: [base.className, marker].filter(Boolean).join(" "),
            }
          },
          onHeaderCell: (headerCol: any) => {
            const base =
              typeof col?.onHeaderCell === "function" ? col.onHeaderCell(headerCol) : {}
            return {
              ...base,
              className: [base.className, marker].filter(Boolean).join(" "),
            }
          },
        }
      }

      // Cột fixed (left/right) không cho kéo: tay kéo bị lệch do lớp phủ fixed của antd
      const isLocked = isFixed || excludeKeys.includes(key)
      if (isLocked) return { ...col, width }

      return {
        ...col,
        width,
        onHeaderCell: (headerCol: any) => ({
          ...(typeof col?.onHeaderCell === "function" ? col.onHeaderCell(headerCol) : {}),
          width,
          minWidth,
          maxWidth,
          onResize: handleResize(key),
        }),
      }
    })

    /*
     * B3: cột đệm hứng khoảng trống thừa.
     *
     * rc-table đặt `min-width: 100%` lên <table>. Khi tổng width các cột nhỏ hơn
     * khung chứa, `table-layout: fixed` bắt trình duyệt chia phần dư cho MỌI cột
     * theo tỉ lệ — không có cách nào cho một cột đứng ngoài. Hậu quả: cột fixed bị
     * kéo rộng ra, và kéo hẹp một cột thì các cột khác tự phình lên.
     *
     * Cách xử lý: chèn một cột đệm rỗng (vô hình) ngay TRƯỚC cụm cột fixed right,
     * width đúng bằng phần dư. Tổng width khớp tuyệt đối bề rộng khung nên trình
     * duyệt không còn gì để chia -> mọi cột giữ nguyên đúng width của nó, chỉ cột
     * đệm co giãn.
     *
     * CHỈ làm khi bảng CÓ cột fixed right — vì đó mới là cột cần được bảo vệ.
     * Bảng không có cột fixed (vd các card ở dashboard) thì để trình duyệt chia
     * đều như mặc định, nếu không toàn bộ cột sẽ bị dồn về một bên và chừa một
     * khoảng trống lớn bên phải.
     */
    const firstRightFixed = resolved.findIndex((item) => item.col?.fixed === "right")
    if (firstRightFixed < 0) return built

    const totalWidth = resolved.reduce((sum, item) => sum + item.width, 0)
    const surplus = containerWidth > 0 ? containerWidth - totalWidth : 0
    if (surplus <= 0) return built

    const fillerIndex = firstRightFixed
    const fillerCellProps = () => ({ className: FILLER_CELL_CLASS })

    const filler = {
      key: FILLER_COLUMN_KEY,
      title: "",
      width: surplus,
      render: () => null,
      onCell: fillerCellProps,
      onHeaderCell: fillerCellProps,
    }

    return [...built.slice(0, fillerIndex), filler, ...built.slice(fillerIndex)]
  }, [
    enabled,
    source,
    widths,
    autoWidths,
    containerWidth,
    isAutoColumn,
    defaultWidth,
    initialWidths,
    fixedColumnWidth,
    minWidth,
    maxWidth,
    handleResize,
    excludeKeys.join("|"),
  ])

  /**
   * Đo nội dung thật của các cột auto rồi set lại width.
   *
   * Bật `MEASURING_CLASS` để ép nội dung về đúng bề rộng tự nhiên (`max-content`)
   * rồi đo, xong tắt ngay — tất cả nằm trong 1 nhịp useLayoutEffect nên không
   * bao giờ hiện ra màn hình. Không đo ở trạng thái bình thường vì rc-table đặt
   * `min-width: 100%` lên <table>, khi bảng hẹp hơn khung thì trình duyệt kéo
   * giãn các cột -> đo ra bề rộng đã giãn và cột sẽ phình dần sau mỗi lần đo.
   */
  useLayoutEffect(() => {
    if (!enabled || !autoWidth) return
    const root = containerRef?.current
    if (!root) return

    const next = { ...autoWidthsRef.current }
    let changed = false

    root.classList.add(MEASURING_CLASS)
    try {
      source.forEach((col: any, index: number) => {
        const key = getColKey(col, index)
        if (!isAutoColumn(col, key)) return

        const nodes = root.querySelectorAll(`.${AUTO_COL_CLASS_PREFIX}${index}`)
        let widest = 0
        nodes.forEach((node: any) => {
          widest = Math.max(widest, measureCellContent(node))
        })
        if (!widest) return

        const measured = Math.min(
          maxWidth,
          Math.max(minWidth, widest + autoWidthPadding)
        )
        if (Math.abs((next[key] ?? 0) - measured) > 1) {
          next[key] = measured
          changed = true
        }
      })
    } finally {
      root.classList.remove(MEASURING_CLASS)
    }

    if (changed) setAutoWidths(next)
  }, [
    enabled,
    autoWidth,
    columnsSignature,
    dataVersion,
    minWidth,
    maxWidth,
    autoWidthPadding,
    containerRef,
  ])

  const scrollX = useMemo(
    () => columns.reduce((sum: number, col: any) => sum + (Number(col?.width) || 0), 0),
    [columns]
  )

  /** Trộn props resize vào props gốc của <Table>, giữ nguyên scroll.y / components sẵn có */
  const mergeTableProps = useCallback(
    (original: any = {}) => {
      if (!enabled) return original

      const originalComponents = original.components || {}
      return {
        ...original,
        columns,
        tableLayout: "fixed",
        className: [original.className, "resizable-table"].filter(Boolean).join(" "),
        scroll: { ...(original.scroll || {}), x: scrollX },
        components: {
          ...originalComponents,
          header: {
            ...(originalComponents.header || {}),
            cell: ResizableHeader,
          },
        },
      }
    },
    [enabled, columns, scrollX]
  )

  return { columns, scrollX, mergeTableProps, resetWidths, storageKey: effectiveStorageKey }
}

export default useResizableColumns
