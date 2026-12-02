import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

import { formatNumber, renderDate } from "@lib/helper"
import { Tag } from "antd"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("PINKBOOK_LIST_ID"),
      dataIndex: "id",
      key: "id",
      fixed: "left",
      align: align.left,
      ellipsis: true,
      render: (id) => <>{id}</>,
    },
    {
      title: L("PINKBOOK_LIST_PROJECT"),
      dataIndex: "project",
      fixed: "left",
      key: "project",
      align: align.center,
      ellipsis: false,
      render: (project) => <>{project?.projectName}</>,
    },
    actionColumn,
    {
      title: L("PINKBOOK_LIST_EXPECTED_DATE"),
      dataIndex: "expectedDate",
      key: "expectedDate",
      ellipsis: false,
      render: (openingDate, item) => (
        <>
          {renderDate(item?.expectedDate)}
          <br /> {renderDate(item?.endDate)}
        </>
      ),
    },
    {
      title: L("PINKBOOK_LIST_NUMBER_PRODUCT"),
      dataIndex: "totalUnit",
      key: "totalUnit",
      align: align.left,
      ellipsis: true,
      render: (totalUnit) => <>{formatNumber(totalUnit)}</>,
    },
    {
      title: L("PINKBOOK_LIST_NUMBER_GRANTED"),
      dataIndex: "totalGranted",
      key: "totalGranted",
      align: align.left,
      ellipsis: true,
      render: (totalGranted) => <>{formatNumber(totalGranted)}</>,
    },
    {
      title: L("PINKBOOK_LIST_NUMBER_UNGRANTED"),
      dataIndex: "totalNotGranted",
      key: "totalNotGranted",
      align: align.left,
      ellipsis: true,
      render: (totalNotGranted) => <>{formatNumber(totalNotGranted)}</>,
    },
    {
      title: L("PINKBOOK_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: false,
      render: (cart) => <Tag>{cart?.name}</Tag>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
