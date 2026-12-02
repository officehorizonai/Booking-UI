import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts
const columns = (actionColumn?) => {
  const data = [
    actionColumn,

    {
      title: L("UNIT_MATCHING_UNIT_TYPE"),
      dataIndex: "unitType",
      align: align.center,
      key: "unitType",
      ellipsis: false,
      render: (unitType) => <>{unitType?.name ?? "--"}</>,
    },

    {
      title: L("UNIT_MATCHING_ACTUAL_SIZE"),
      dataIndex: "actualSize",
      align: align.right,
      key: "actualSize",
      ellipsis: false,
      render: (actualSize) => <>{actualSize ?? "--"}</>,
    },

    {
      title: L("UNIT_MATCHING_VIEW"),
      dataIndex: "view",
      align: align.center,
      key: "view",
      ellipsis: false,
      render: (view) => <>{view?.name ?? "--"}</>,
    },
    {
      title: L("UNIT_MATCHING_PROJECT"),
      dataIndex: "projectCode",
      align: align.left,
      key: "projectCode",
      ellipsis: false,
      render: (projectCode) => <>{projectCode ?? "--"}</>,
    },
  ]

  return data
}

export default columns
