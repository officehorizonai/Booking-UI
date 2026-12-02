import * as React from "react"
import { useState, useEffect } from "react"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumberFloat } from "@lib/helper"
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

const RequestPriceUnitTable: React.FC<IProps> = ({
  disabled = false,
  value,
  initData = [],
  ...props
}) => {
  const [dataTable, setDataTable] = useState<any[]>(value)
  useEffect(() => {
    if (!_.isEqual(value, dataTable)) {
      setDataTable(value)
    }
  }, [value])

  useEffect(() => {
    if (!_.isEqual(initData, dataTable)) {
      setDataTable(initData)
    }
  }, [initData])
  useEffect(() => {
    props.onChange && props.onChange(dataTable)
  }, [dataTable])

  const saveData = async (value) => {
    setDataTable(value)
  }
  const saveRecord = (value) => {
    const newData = {
      ...value,
      gfaPricePerSquareMeter: value.price / value.constructionSize,
      nfaPricePerSquareMeter: value.price / value.usableSize,
    }

    return newData
  }

  const columns = [
    {
      title: L("REQUEST_PRICE_UNIT_CODE"),
      dataIndex: "unitCode",
      key: "unitCode",
      width: 150,
      fixed: "left",
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("REQUEST_PRICE_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      width: 150,
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("REQUEST_PRICE_UNIT_TYPE"),
      dataIndex: "productType",
      key: "productType",
      width: 150,
      render: (productType) => <div>{productType?.name}</div>,
    },
    {
      title: L("REQUEST_PRICE_GFA"),
      dataIndex: "constructionSize",
      key: "constructionSize",
      align: align.right,
      width: 150,
      render: (gfa) => <div>{gfa}</div>,
    },
    {
      title: L("REQUEST_PRICE_NFA"),
      dataIndex: "usableSize",
      key: "usableSize",
      align: align.right,
      width: 150,
      render: (nfa) => <div>{nfa}</div>,
    },
    {
      title: L("REQUEST_PRICE_TOTAL_AMOUNT_NOT_VAT"),
      dataIndex: "price",
      key: "price",
      align: align.right,
      ellipsis: false,
      editable: true,
      inputType: "number",
      width: 150,
      render: (text) => <div>{formatNumberFloat(text)}</div>,
    },
    {
      title: L("REQUEST_PRICE_PRICE_PER_GFA"),
      dataIndex: "gfaPricePerSquareMeter",
      key: "gfaPricePerSquareMeter",
      align: align.right,
      width: 150,
      render: (text) => <div>{formatNumberFloat(text)}</div>,
    },
    {
      title: L("REQUEST_PRICE_PRICE_PER_NFA"),
      dataIndex: "nfaPricePerSquareMeter",
      key: "nfaPricePerSquareMeter",
      align: align.right,
      ellipsis: false,
      width: 150,
      render: (text) => <div>{formatNumberFloat(text)}</div>,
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
          saveRecord={saveRecord}
          disabled={disabled}
          notAddRow={true}
          pagination={true}
        />
      </DataTable>
    </>
  )
}

export default withRouter(RequestPriceUnitTable)
