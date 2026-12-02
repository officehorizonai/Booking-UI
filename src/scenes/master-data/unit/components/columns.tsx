import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("TOWNSHIP_SAP_CODE"),
      dataIndex: "maSAP",
      key: "maSAP",
      ellipsis: false,
      render: (maSAP) => <>{maSAP}</>,
    },
    {
      title: L("UNIT_LIST_PROJECT_CODE"),
      dataIndex: "projectCode",
      key: "projectCode",
      ellipsis: false,
      render: (_, record) => <>{record?.project?.projectCode}</>,
    },

    {
      title: L("UNIT_LIST_BUILDING_CODE"),
      dataIndex: "tower",
      key: "tower",
      ellipsis: false,
      align: align.left,
      render: (tower) => <>{tower?.name}</>,
    },

    {
      title: L("UNIT_LIST_PRODUCT_TYPE"),
      dataIndex: "productType",
      key: "productType",
      ellipsis: false,
      align: align.left,
      render: (productType) => <>{productType?.name}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
