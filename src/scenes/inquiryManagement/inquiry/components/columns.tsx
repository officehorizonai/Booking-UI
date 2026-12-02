import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?, listProject?) => {
  const data = [
    actionColumn,
    {
      title: L("INQUIRY_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: false,
      render: (status) => <>{status?.name}</>,
    },
    {
      title: L("INQUIRY_LIST_STATUS_DETAIL"),
      dataIndex: "statusDetail",
      key: "statusDetail",
      align: align.center,
      ellipsis: false,
      render: (statusDetail) => <>{statusDetail?.name}</>,
    },
    {
      title: L("INQUIRY_LIST_CUSTOMER"),
      dataIndex: "customer",
      key: "customer",
      ellipsis: false,
      render: (customer) => <>{customer?.fullName}</>,
    },

    {
      title: L("INQUIRY_LIST_PROJECT"),
      dataIndex: "projectIds",
      key: "projectIds",
      ellipsis: false,
      render: (prj) => (
        <>
          {listProject
            ?.filter((project) => prj?.includes(project?.id))
            ?.map((item) => item?.name)
            .join(", ")}
        </>
      ),
    },

    {
      title: L("INQUIRY_LIST_STAFF"),
      dataIndex: "staff",
      key: "staff",
      ellipsis: false,
      render: (staff) => <>{staff?.displayName}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
