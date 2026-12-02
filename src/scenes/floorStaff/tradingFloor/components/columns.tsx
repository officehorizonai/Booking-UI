import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("TRADINGFLOOR_AGENT_ID"),
      dataIndex: "agentId",
      key: "agentId",
      ellipsis: false,
      width: 100,
      render: (agentId) => agentId,
    },
    actionColumn,
    {
      title: L("TRADINGFLOOR_MST"),
      dataIndex: "taxCode",
      key: "taxCode",
      width: 150,
      ellipsis: false,
      render: (taxCode) => taxCode,
    },
    {
      title: L("TRADINGFLOOR_REPRESENTATIVE"),
      dataIndex: "businessOwner",
      width: 150,
      key: "businessOwner",
      render: (businessOwner) => businessOwner,
    },
    {
      title: L("NUMBER_EMPLOYEE"),
      dataIndex: "numEmployee",
      width: 90,
      align: "right" as const,
      key: "numEmployee",
      render: (numEmployee) => numEmployee,
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
