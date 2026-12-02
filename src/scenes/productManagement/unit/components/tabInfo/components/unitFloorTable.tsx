import * as React from "react"
import { useState, useEffect } from "react"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber } from "@lib/helper"
import TableEditRow from "@components/TableEditRow"
import _ from "lodash"
const { align } = AppConsts

export interface IProps {
  onChange?: (value) => void
  value: any
  disabled?: boolean
  notAddRow?: boolean
}

const UnitFloorTable: React.FC<IProps> = ({
  disabled = false,
  value,
  notAddRow = false,
  ...props
}) => {
  const [dataTable, setDataTable] = useState<any[]>(value)
  useEffect(() => {
    // setDataTable(value)
    if (!_.isEqual(value, dataTable)) {
      setDataTable(value)
    }
  }, [value])

  useEffect(() => {
    props.onChange && props.onChange(dataTable)
  }, [dataTable])

  const saveData = async (value) => {
    setDataTable(value)
  }

  const columns = [
    {
      title: L("UNIT_DETAIL_UNIT_FLOOR_FLOOR_NAME"),
      dataIndex: "floorName",
      key: "floorName",
      ellipsis: false,
      editable: true,
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("UNIT_DETAIL_UNIT_FLOOR_CONSTRUCTION_SIZE"),
      dataIndex: "constructionSize",
      key: "constructionSize",
      align: align.right,
      ellipsis: false,
      inputType: "number",
      editable: true,
      render: (text) => <div>{formatNumber(text)}</div>,
    },
    {
      title: L("UNIT_DETAIL_UNIT_FLOOR_USABLE_SIZE"),
      dataIndex: "usableSize",
      key: "usableSize",
      align: align.right,
      ellipsis: false,
      editable: true,
      inputType: "number",
      render: (text) => <div>{formatNumber(text)}</div>,
    },
  ]

  const {} = props

  return (
    <>
      <TableEditRow
        data={dataTable}
        columns={columns}
        saveData={saveData}
        disabled={disabled}
        notAddRow={notAddRow}
      />
    </>
  )
}

export default withRouter(UnitFloorTable)
