import React from "react"
import { L } from "@lib/abpUtility"
import { Table } from "antd"
import type { ColumnsType } from "antd/es/table"
import DataTable from "@components/DataTable"

interface IAgencyMaster {
  id: number
  name: string
  totalBookings: number
}

interface IDateData {
  dateFormatted: string
  agencyMasters: IAgencyMaster[]
}

interface ITableRow {
  key: number | string
  name: string
  total: number
  [key: string]: any // Để cho phép thêm các cột động theo ngày
}

interface IProps {
  data: any
  loading?: boolean
}

// Hàm để chuyển đổi dữ liệu thành format phù hợp cho bảng
const transformDataForTable = (
  allAgencyMasters: IAgencyMaster[],
  data: IDateData[]
): ITableRow[] => {
  const tableData: ITableRow[] = []
  const bookingMap = new Map<string, number>()

  // Chỉ lưu trữ dữ liệu thực tế có giá trị
  data?.forEach((dateData) => {
    const date = dateData.dateFormatted
    dateData.agencyMasters?.forEach((booking) => {
      const key = `${date}-${booking.id}`
      if (booking.totalBookings > 0) {
        bookingMap.set(key, booking.totalBookings)
      }
    })
  })

  // Tạo dữ liệu cho từng agency
  allAgencyMasters?.forEach((agency) => {
    const row: ITableRow = {
      key: agency.id,
      name: agency.name,
      total: 0,
    }

    let hasData = false
    // Thêm cột cho mỗi ngày
    data?.forEach((dateData) => {
      const key = `${dateData.dateFormatted}-${agency.id}`
      const value = bookingMap.get(key)
      if (value && value > 0) {
        row[dateData.dateFormatted] = value
        hasData = true
      }
    })

    // Tính tổng cho mỗi agency
    row.total = Object.keys(row)
      .filter((key) => key !== "key" && key !== "name" && key !== "total")
      .reduce((sum, key) => sum + (row[key] || 0), 0)

    // Chỉ thêm agency vào bảng nếu có dữ liệu
    if (hasData) {
      tableData.push(row)
    }
  })

  // Thêm hàng tổng cộng nếu có dữ liệu
  if (tableData.length > 0) {
    const totalRow: ITableRow = {
      key: "total",
      name: L("TOTAL"),
      total: 0,
    }

    data?.forEach((dateData) => {
      const total = tableData.reduce(
        (sum, row) => sum + (row[dateData.dateFormatted] || 0),
        0
      )
      if (total > 0) {
        totalRow[dateData.dateFormatted] = total
      }
    })

    totalRow.total = tableData.reduce((sum, row) => sum + row.total, 0)

    if (totalRow.total > 0) {
      tableData.push(totalRow)
    }
  }

  return tableData
}

const TableReportBooking: React.FC<IProps> = (props: IProps) => {
  const reportData = props.data || {
    allAgencyMasters: [],
    data: [],
  }

  const getColumns = (): ColumnsType<ITableRow> => {
    const columns: ColumnsType<ITableRow> = [
      {
        title: L("REPORT_AGENCY_MASTER_NAME"),
        dataIndex: "name",
        key: "name",
        fixed: "left" as const,
        width: 150,
      },
    ]
    // Thêm cột tổng
    columns.push({
      title: L("REPORT_TABLE_TOTAL"),
      dataIndex: "total",
      key: "total",
      width: 100,
      fixed: "left" as const,
      align: "center" as const,
    })
    // Thêm cột cho mỗi ngày
    reportData.data?.forEach((dateData) => {
      columns.push({
        title: dateData.dateFormatted,
        dataIndex: dateData.dateFormatted,
        key: dateData.dateFormatted,
        width: 100,
        align: "center" as const,
      })
    })
    return columns
  }

  // Lấy dữ liệu cho bảng
  const tableData = transformDataForTable(
    reportData.allAgencyMasters,
    reportData.data
  )

  return (
    <DataTable>
      <Table
        loading={props.loading}
        columns={getColumns()}
        dataSource={tableData}
        scroll={{ x: "max-content" }}
        pagination={false}
      />
    </DataTable>
  )
}

export default TableReportBooking
