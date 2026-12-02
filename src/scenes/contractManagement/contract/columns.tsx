import { HomeOutlined } from "@ant-design/icons"
import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { getOptionsFromEnum, RequestStatusEnum } from "@lib/enum"
import { formatNumber, renderDate, StatusTag } from "@lib/helper"

const { align } = AppConsts
const reqestStatusEnum = getOptionsFromEnum(RequestStatusEnum, "REQUEST_STATUS")

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("CONTRACT_LIST_PRODUCT"),
      dataIndex: "unit",
      key: "unit",
      width: 140,
      render: (unit, item) => (
        <div className="flex column">
          <strong className="small">{item?.unit?.project?.projectName}</strong>
          <span className="small">
            <HomeOutlined /> {item?.unit?.unitName}
          </span>
        </div>
      ),
    },
    {
      title: L("CONTRACT_LIST_CONTRACT_TYPE"),
      dataIndex: "contractType",
      key: "contractType",
      align: align.center,
      width: 100,
      ellipsis: true,
      render: (contractType) => contractType?.name,
    },
    {
      title: L("CONTRACT_LIST_CUSTOMER"),
      dataIndex: "customer",
      key: "customer",
      align: align.left,
      width: 200,
      ellipsis: true,
      render: (customer, item) =>
        CustomerViewMoreRender(item?.booking?.customers),
    },
    {
      title: L("CONTRACT_LIST_SIGNED_DATE"),
      dataIndex: "fromDate",
      key: "fromDate",
      align: align.left,
      width: 150,
      ellipsis: true,
      render: (fromDate, recod) => (
        <div className="small">
          {renderDate(fromDate)}
          <br />
          {renderDate(recod?.endDate)}
        </div>
      ),
    },
    {
      title: L("CONTRACT_LIST_DURATION_DATE"),
      dataIndex: "signedDate",
      key: "signedDate",
      align: align.left,
      width: 140,
      ellipsis: true,
      render: (signedDate) => (
        <div className="small">{renderDate(signedDate)}</div>
      ),
    },
    {
      title: L("CONTRACT_LIST_VALUE_VND"),
      dataIndex: "amount",
      key: "amount",
      align: align.left,
      ellipsis: true,
      width: 149,
      render: (value) => <div className="small">{formatNumber(value)}</div>,
    },
    {
      title: L("CONTRACT_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: true,
      width: 140,
      render: (_, record) => {
        const thisStatus = reqestStatusEnum.find(
          (item) => item.value === record.requestDetail?.requestStatus
        )

        return <StatusTag value={thisStatus?.label} />
      },
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
