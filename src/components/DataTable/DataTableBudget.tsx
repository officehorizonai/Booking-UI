
import { Pagination } from "antd"
import React from "react"
import "./DataTableBudget.less"
import { L } from "@lib/abpUtility"
import useResizableColumns, { UseResizableColumnsOptions } from "./useResizableColumns"

export interface IDataTableProps {
  pagination?: any
  children?: any
  tableLineStyle?: any
  /** Title shown in the card header (left side) */
  title?: React.ReactNode
  /** Summary/stats text shown in the card header (right side) */
  headerRight?: React.ReactNode
  style?: React.CSSProperties
  /** Cho phép kéo giãn độ rộng cột. Mặc định BẬT. Truyền false để tắt cho bảng cụ thể. */
  resizable?: boolean
  /**
   * Key lưu độ rộng cột vào localStorage.
   * Bỏ trống => tự sinh từ danh sách column key (mỗi bảng một key riêng).
   * Nên đặt tay cho các bảng chính để độ rộng không bị reset khi thêm/bớt cột.
   */
  resizableKey?: string
  /**
   * Tuỳ chọn nâng cao: minWidth / maxWidth / defaultWidth / excludeKeys /
   * initialWidths (width khởi tạo theo cột, dùng khi chưa có giá trị lưu sẵn)
   */
  resizableOptions?: Omit<UseResizableColumnsOptions, "storageKey" | "enabled">
}

const DataTableBudget: React.FunctionComponent<IDataTableProps> = ({
  pagination,
  tableLineStyle,
  title,
  headerRight,
  style,
  resizable = true,
  resizableKey,
  resizableOptions,
  ...props
}) => {

  const handleOnChange = (page, pageSize) => {
    if (pagination?.onChange) {
      pagination.onChange({ current: page, pageSize: pageSize })
    }
  }

  // Tìm <Table> con để gắn chức năng kéo giãn cột mà không phải sửa từng scene
  const childArray = React.Children.toArray(props.children)
  const tableIndex = childArray.findIndex(
    (child: any) =>
      React.isValidElement(child) && Array.isArray(((child.props as any) || {}).columns)
  )
  const tableElement =
    tableIndex >= 0 ? (childArray[tableIndex] as React.ReactElement<any>) : null

  // Ref tới vùng chứa <Table> để hook đo được bề rộng nội dung cột auto-fit
  const tableLineRef = React.useRef<HTMLDivElement>(null)

  // Chữ ký dữ liệu: chuỗi primitive ổn định giữa các lần render (dataSource thường
  // là mảng mới mỗi render do `store.x?.items || []`), chỉ đổi khi dữ liệu thật đổi
  const dataSource = tableElement?.props?.dataSource
  const dataVersion = Array.isArray(dataSource)
    ? `${dataSource.length}:${String((dataSource[0] as any)?.id ?? "")}-${String(
        (dataSource[dataSource.length - 1] as any)?.id ?? ""
      )}`
    : "0"

  const { mergeTableProps } = useResizableColumns(tableElement?.props?.columns, {
    ...resizableOptions,
    enabled: resizable && !!tableElement,
    storageKey: resizableKey,
    containerRef: tableLineRef,
    dataVersion,
  })

  const content = tableElement
    ? childArray.map((child, index) =>
        index === tableIndex
          ? React.cloneElement(tableElement, mergeTableProps(tableElement.props))
          : child
      )
    : props.children

  return (
    <div className="card-table-budget" style={style}>

      {/* Card header: title left + stats right */}
      {(title || headerRight) && (
        <div className="card-table-budget__header">
          {title && <div >{title}</div>}
          {headerRight && <div>{headerRight}</div>}
        </div>
      )}

      {/* Table content */}
      <div className="table-line" style={tableLineStyle} ref={tableLineRef}>
        {content}
      </div>

      {/* Pagination */}
      {pagination && pagination.total > 0 && (
        <div className="action-line">
          <Pagination
            size="small"
            showTotal={(total) => L("TOTAL_{0}_ITEMS", total)}
            {...pagination}
            onChange={handleOnChange}
            showSizeChanger
            pageSizeOptions={[10, 20, 50, 100, 500]}
          />
        </div>
      )}
    </div>
  )
}

export default DataTableBudget
