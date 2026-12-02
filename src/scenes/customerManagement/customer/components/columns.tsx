import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import {
  CustomerGroupEnum,
  CustomerTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { formatNumber } from "@lib/helper"
import { Tag } from "antd"

const { align } = AppConsts

const CustomerTypes = getOptionsFromEnum(CustomerTypeEnum)
const CustomerGroup = getOptionsFromEnum(CustomerGroupEnum)

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("CUSTOMER_LIST_PRIMARY_EMAIL"),
      dataIndex: "customerEmailAddresses",
      key: "customerEmailAddresses",
      ellipsis: false,
      render: (emails) => (
        <>{emails?.find((item) => item.isPrimary)?.emailAddress ?? ""}</>
      ),
    },
    {
      title: L("CUSTOMER_LIST_PHONE_NUMBER"),
      dataIndex: "customerPhoneNumbers",
      key: "customerPhoneNumbers",
      ellipsis: true,
      render: (phone) => (
        <>{phone?.find((item) => item.isPrimary)?.phoneNumber ?? ""}</>
      ),
    },

    {
      title: L("CUSTOMER_LIST_CODE"),
      dataIndex: "id",
      key: "id",
      ellipsis: true,
      render: (id) => <>{id}</>,
    },
    {
      title: L("CUSTOMER_LIST_AGENCY_MASTER"),
      dataIndex: "agencyMaster",
      key: "agencyMaster",
      ellipsis: true,
      render: (agencyMaster) => <>{agencyMaster?.name}</>,
    },
    {
      title: L("CUSTOMER_LIST_ENTITY"),
      dataIndex: "entity",
      key: "entity",
      ellipsis: true,
      render: (entity) => <>{entity}</>,
    },
    {
      title: L("CUSTOMER_LIST_CUSTOMER_TYPE"),
      dataIndex: "customerType",
      key: "customerType",
      ellipsis: false,
      render: (type) => (
        <>{CustomerTypes?.find((item) => item?.value === type)?.label}</>
      ),
    },

    {
      title: L("CUSTOMER_LIST_CONTRACT_NUMBER"),
      dataIndex: "totalContracts",
      key: "totalContracts",
      ellipsis: true,
      render: (totalContracts) => <>{formatNumber(totalContracts)}</>,
    },

    {
      title: L("CUSTOMER_LIST_SOURCE"),
      dataIndex: "source",
      key: "source",
      ellipsis: false,
      render: (source) => <>{source?.name}</>,
    },
    {
      title: L("CUSTOMER_LIST_CUSTOMER_GROUP"),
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
