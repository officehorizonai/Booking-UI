import * as React from "react"
import { useState, useEffect } from "react"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber } from "@lib/helper"
import TableEditRow from "@components/TableEditRow"
import _ from "lodash"
import DataTable from "@components/DataTable"
const { align } = AppConsts

export interface IProps {
  onChange?: (value) => void
  value: any
  disabled?: boolean
  initData: any
}

const SelectedUnitTable: React.FC<IProps> = ({
  disabled = false,
  value,
  initData = [],
  ...props
}) => {
  const [dataTable, setDataTable] = useState<any[]>(value)
  const [selectedData, setSelectedData] = useState<any[]>(value)

  useEffect(() => {
    if (!_.isEqual(initData, dataTable)) {
      setDataTable(initData)
    }
  }, [initData])
  useEffect(() => {
    props.onChange && props.onChange(selectedData)
    console.log("selectedData", selectedData)
  }, [selectedData])

  const saveData = async (value) => {
    setDataTable(value)
  }
  const selectedDataChange = async (value) => {
    setSelectedData(value)
  }

  const columns = [
    {
      title: L("SELECTED_UNIT_UNIT_CODE"),
      dataIndex: "unitCode",
      key: "unitCode",
      width: 150,

      render: (text: string) => <>{text}</>,
    },
    {
      title: L("SELECTED_UNIT_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      width: 150,

      render: (text: string) => <>{text}</>,
    },

    {
      title: L("SELECTED_UNIT_TOTAL_AMOUNT_NOT_VAT"),
      dataIndex: "price",
      key: "price",
      align: align.right,
      ellipsis: false,
      editable: true,
      width: 150,

      inputType: "number",
      render: (text) => <div>{formatNumber(text)}</div>,
    },
  ]

  const {} = props

  return (
    <>
      <DataTable>
        <TableEditRow
          data={dataTable}
          columns={columns}
          saveData={saveData}
          disabled={disabled}
          notAddRow={true}
          rowSelected={selectedDataChange}
          pagination={true}
        />
      </DataTable>
    </>
  )
}

export default withRouter(SelectedUnitTable)
