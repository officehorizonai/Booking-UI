import { HomeOutlined } from "@ant-design/icons"
import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import {
  RequestStatusEnum,
  ContractEventTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { renderDate, StatusTag } from "@lib/helper"
const contractEventTypeOption = getOptionsFromEnum(
  ContractEventTypeEnum,
  "CONTRACT_EVENT_CODE"
)
const reqestStatusEnum = getOptionsFromEnum(RequestStatusEnum, "REQUEST_STATUS")

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("CONTRACT_EVENT_LIST_PRODUCT"),
      dataIndex: "unit",
      key: "unit",
      render: (unit, item) => (
        <div className="flex column">
          <strong>{item?.contract?.unit?.project?.projectName}</strong>
          <span>
            <HomeOutlined /> {item?.contract?.unit?.unitName}
          </span>
        </div>
      ),
    },
    {
      title: L("CONTRACT_EVENT_LIST_CONTRACT_TYPE"),
      dataIndex: "type",
      key: "type",
      align: align.center,
      ellipsis: true,
      render: (type) => <></>,
    },
    {
      title: L("CONTRACT_EVENT_LIST_CUSTOMER"),
      dataIndex: "customer",
      key: "customer",
      align: align.left,
      ellipsis: true,
      render: (customer, item) =>
        CustomerViewMoreRender(item?.contract?.contractCustomers),
    },
    {
      title: L("CONTRACT_EVENT_LIST_EVENT"),
      dataIndex: "type",
      key: "type",
      align: align.center,
      ellipsis: true,
      render: (type) => (
        <>
          {contractEventTypeOption?.find((item) => item?.value === type)?.label}
        </>
      ),
    },
    {
      title: L("CONTRACT_EVENT_LIST_EVENT_DATE"),
      dataIndex: "eventDate",
      key: "eventDate",
      align: align.left,
      ellipsis: true,
      render: renderDate,
    },

    {
      title: L("CONTRACT_EVENT_LIST_STATUS"),
      dataIndex: "requestDetail",
      key: "requestDetail",
      align: align.center,
      ellipsis: true,
      render: (requestDetail) => {
        const thisStatus = reqestStatusEnum.find(
          (item) => item.value === requestDetail?.requestStatus
        )

        return <StatusTag value={thisStatus?.label} />
      },
    },
    {
      title: L("CONTRACT_EVENT_LIST_NOTE"),
      dataIndex: "note",
      key: "note",
      align: align.center,
      ellipsis: true,
      render: (value) => {
        value
      },
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
