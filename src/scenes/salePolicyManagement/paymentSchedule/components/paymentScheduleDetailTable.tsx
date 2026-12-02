import * as React from "react"
import { useState, useEffect } from "react"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber } from "@lib/helper"
import TableEditRow from "@components/TableEditRow"
import _ from "lodash"
import { getOptionsFromEnum, PaymentScheduleTypeEnum } from "@lib/enum"
const { align } = AppConsts
const paymentScheduleType = getOptionsFromEnum(
  PaymentScheduleTypeEnum,
  "PAYMENT_SCHEDULE_TYPE"
)
export interface IProps {
  onChange?: (value) => void
  value: any
  disabled?: boolean
}

const PaymentScheduleDetailTable: React.FC<IProps> = ({
  disabled = false,
  value,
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

  const isTotalPercentageValid =
    dataTable?.reduce(
      (sum, item) => sum + (item?.paymentPercentage || 0),
      0
    ) === 100

  const columns = [
    {
      title: L("PAYMENT_SCHEDULE_DETAIL_BATCH_NAME"),
      dataIndex: "batch",
      key: "batch",
      ellipsis: false,
      editable: true,
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("PAYMENT_SCHEDULE_DETAIL_DISPLAY_NAME"),
      dataIndex: "name",
      key: "name",
      ellipsis: false,
      editable: true,
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("PAYMENT_SCHEDULE_DETAIL_PAYMENT_PERCENTAGE"),
      dataIndex: "paymentPercentage",
      key: "paymentPercentage",
      align: align.center,
      ellipsis: false,
      editable: true,
      inputType: "number",
      render: (text) => (
        <div className={isTotalPercentageValid ? "" : "text-danger"}>
          {formatNumber(text)}
        </div>
      ),
    },
    {
      title: L("PAYMENT_SCHEDULE_DETAIL_PAYMENT_TYPE"),
      dataIndex: "type",
      key: "type",
      align: align.center,
      ellipsis: false,
      editable: true,
      inputType: "select",
      options: paymentScheduleType,
      render: (text) => (
        <div>
          {paymentScheduleType?.find((item) => item.id === text)?.label}
        </div>
      ),
    },
    {
      title: L("PAYMENT_SCHEDULE_DETAIL_PAYMENT_TIME"),
      dataIndex: "totalDaysOrMonths",
      key: "totalDaysOrMonths",
      align: align.center,
      ellipsis: false,
      editable: true,
      inputType: "number",
      render: (text, item) => (
        <div>
          {formatNumber(text)}{" "}
          {paymentScheduleType?.find((i) => i.id === item?.type)?.label}
        </div>
      ),
    },
  ]

  return (
    <>
      <TableEditRow
        data={dataTable}
        columns={columns}
        saveData={saveData}
        disabled={disabled}
        createTitle={"PAYMENT_SCHEDULE_DETAIL_ADD_NEW_ITEM"}
      />
    </>
  )
}

export default withRouter(PaymentScheduleDetailTable)
