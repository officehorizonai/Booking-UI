import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?, listProject?) => {
  const data = [
    {
      title: L("FEEDBACK_LIST_ID"),
      dataIndex: "id",
      key: "id",
      align: align.left,
      ellipsis: false,
      render: (id) => <>{id}</>,
    },
    actionColumn,
    {
      title: L("FEEDBACK_LIST_EMAIL"),
      dataIndex: "email",
      key: "email",
      align: align.left,
      ellipsis: false,
      render: (email, item) => <>{item?.customer?.emailAddress ?? "--"}</>,
    },
    {
      title: L("FEEDBACK_LIST_PHONE_NUMBER"),
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      align: align.center,
      ellipsis: false,
      render: (phone, item) => (
        <>
          {item?.customer?.find((item) => item.isPrimary)?.phoneNumber ?? "--"}
        </>
      ),
    },
    {
      title: L("FEEDBACK_LIST_TYPE"),
      dataIndex: "type",
      key: "type",
      ellipsis: false,
      render: (type) => <>{type?.name}</>,
    },

    {
      title: L("FEEDBACK_LIST_CONTRACT_NUMBER"),
      dataIndex: "contract",
      key: "contract",
      ellipsis: false,
      render: (contract) => <>{contract?.name}</>,
    },

    {
      title: L("FEEDBACK_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      ellipsis: false,
      render: (status) => <>{status?.name}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
