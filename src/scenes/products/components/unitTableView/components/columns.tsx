import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("UNIT_LIST_UNIT_ID"),
      dataIndex: "id",
      key: "id",
      width: 100,
      ellipsis: false,
      render: (id) => <>{id}</>,
    },
    actionColumn,
    {
      title: L("UNIT_LIST_UNIT_CODE"),
      dataIndex: "fullUnitCode",
      key: "fullUnitCode",
      width: 120,
      ellipsis: false,
      render: (code) => <>{code}</>,
    },

    {
      title: L("UNIT_LIST_TOWNSHIP"),
      dataIndex: "township",
      key: "township",
      width: 150,
      ellipsis: false,
      render: (_, record) => <>{record?.project?.township?.name}</>,
    },

    {
      title: L("UNIT_LIST_PROJECT_NAME"),
      dataIndex: "project",
      key: "project",
      width: 180,
      ellipsis: false,
      render: (_, record) => <>{record?.project?.projectName}</>,
    },

    {
      title: L("UNIT_LIST_TOWER"),
      dataIndex: "tower",
      key: "tower",
      width: 120,
      ellipsis: false,
      render: (_, record) => <>{record?.tower?.name}</>,
    },
    {
      title: L("UNIT_LIST_FLOOR"),
      dataIndex: "unitFloor",
      key: "unitFloor",
      width: 120,
      ellipsis: false,
      render: (_, record) => (
        <>{record?.unitFloor?.map((i) => i.floorName)?.join(", ")}</>
      ),
    },
    {
      title: L("UNIT_LIST_PRODUCT_TYPE"),
      dataIndex: "productType",
      key: "productType",
      width: 120,
      ellipsis: false,
      render: (_, record) => <>{record?.productType?.name}</>,
    },
    {
      title: L("UNIT_LIST_UNIT_TYPE"),
      dataIndex: "unitType",
      key: "unitType",
      width: 120,
      ellipsis: false,
      render: (_, record) => <>{record?.unitType?.name}</>,
    },
    {
      title: L("UNIT_LIST_SUB_UNIT_TYPE"),
      dataIndex: "subUnitType",
      key: "subUnitType",
      width: 120,
      ellipsis: false,
      render: (_, record) => <>{record?.subUnitType?.name}</>,
    },

    {
      title: L("UNIT_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      width: 150,
      ellipsis: false,
      render: (status) => <>{status?.name}</>,
    },
    {
      title: L("UNIT_LIST_CARTS"),
      dataIndex: "cartNames",
      key: "cartNames",
      width: 250,
      ellipsis: false,
      render: (cartNames) => <div className="ext-truncate">{cartNames}</div>,
    },
    {
      title: L("UNIT_LIST_LAND_USE_FEE"),
      dataIndex: "landUseFee",
      key: "landUseFee",
      width: 150,
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_LAND_USABLE_SIZE"),
      dataIndex: "usableSize",
      key: "usableSize",
      width: 150,
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_LAND_DTKV"),
      dataIndex: "dienTichKV",
      key: "dienTichKV",
      width: 150,
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_ORIGIN_PRICE"),
      dataIndex: "price",
      key: "price",
      width: 150,
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_ORIGIN_THUE_VAT"),
      dataIndex: "thueVAT",
      key: "thueVAT ",
      width: 150,
      ellipsis: false,
      render: (val, record) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_TOTAL_BOOKING"),
      dataIndex: "totalBookings",
      width: 120,
      key: "totalBookings",
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_TOTAL_CONTRACT"),
      dataIndex: "totalContracts",
      key: "totalContracts",
      width: 120,
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("UNIT_LIST_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      width: 120,
      ellipsis: false,
      render: (description) => <>{description}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
