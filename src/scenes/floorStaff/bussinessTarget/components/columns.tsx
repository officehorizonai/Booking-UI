import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import {
  CustomerGroupEnum,
  CustomerTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { Tag } from "antd"

const { align } = AppConsts

const CustomerTypes = getOptionsFromEnum(CustomerTypeEnum)
const CustomerGroup = getOptionsFromEnum(CustomerGroupEnum)

const columns = (actionColumn?, sources?) => {
  const data = [
    actionColumn,
    {
      title: L("PHONE_NUMBER"),
      dataIndex: "customerPhoneNumbers",
      key: "customerPhoneNumbers",
      ellipsis: true,
      render: (phone) => (
        <>{phone?.find((item) => item.isPrimary)?.phoneNumber ?? ""}</>
      ),
    },
    {
      title: L("EMAIL"),
      dataIndex: "emailAddress",
      key: "emailAddress",
      ellipsis: false,
      render: (email) => <>{email}</>,
    },

    {
      title: L("POSITION"),
      dataIndex: "customerType",
      key: "customerType",
      ellipsis: false,
      render: (type) => (
        <>{CustomerTypes?.find((item) => item?.value === type)?.label}</>
      ),
    },
    {
      title: L("TAB_TRADING_FLOOR"),
      dataIndex: "customerGroups",
      key: "customerGroups",
      align: align.left,
      ellipsis: false,
      render: (group) => (
        <>
          {group?.map((item, index) => (
            <Tag key={index}>
              {CustomerGroup.find((en) => en.value === item)?.label}
            </Tag>
          ))}
        </>
      ),
    },
    SystemHistoryColumn,
  ]
  return data
}

export default columns
