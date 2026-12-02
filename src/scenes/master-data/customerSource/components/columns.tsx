import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"

import { renderDateTime } from "@lib/helper"

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("CUSTOMER_SOURCE_LIST_CODE"),
      dataIndex: "code",
      key: "code",
      ellipsis: false,
      render: (code) => <>{code}</>,
    },

    {
      title: L("CUSTOMER_LIST_UPDATE_INFO"),
      dataIndex: "updateBy",
      key: "updateBy",
      ellipsis: false,
      render: (updateBy, index) => (
        <>
          <span>
            {index?.lastModifierUser?.displayName}
            <br /> {renderDateTime(index?.lastModificationTime)}
          </span>
        </>
      ),
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
