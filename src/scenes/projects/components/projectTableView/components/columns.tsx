import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { formatNumber, StatusTag } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      ellipsis: false,
      align: align.right,
      width: 60,
      fixed: "left",
      render: (text, record, index) => index + 1,
    },
    // {
    //   title: L("PROJECT_LIST_IMAGE"),
    //   dataIndex: "image",
    //   key: "image",
    //   ellipsis: false,
    //   align: align.center,
    //   width: 120,
    //   fixed: "left",
    //   render: (text, record, index) =>
    //     record?.file ? (
    //       <Image
    //         style={{ width: 40, height: 40 }}
    //         src={record?.file?.fileUrl}
    //         alt="x"
    //         preview={{
    //           mask: false,
    //         }}
    //       />
    //     ) : (
    //       "--"
    //     ),
    // },
    {
      title: L("PROJECT_LIST_PROJECT_ID"),
      dataIndex: "id",
      key: "id",
      width: 100,
      ellipsis: false,
      render: (id) => <>{id}</>,
    },

    {
      title: L("PROJECT_LIST_PROJECT_CODE"),
      dataIndex: "projectCode",
      key: "projectCode",
      width: 120,
      ellipsis: false,
      render: (code) => <>{code}</>,
    },
    {
      title: L("PROJECT_LIST_SORT_NAME"),
      dataIndex: "shortName",
      key: "shortName",
      width: 120,
      ellipsis: false,
      render: (sortName) => <>{sortName}</>,
    },
    actionColumn,
    {
      title: L("PROJECT_LIST_ADDRESS"),
      dataIndex: "addressVi",
      key: "addressVi",
      width: 250,
      ellipsis: false,
      render: (address) => <>{address}</>,
    },
    {
      title: L("PROJECT_LIST_TOWNSHIP"),
      dataIndex: "township",
      key: "township",
      width: 120,
      ellipsis: false,
      render: (township) => <>{township?.name}</>,
    },
    {
      title: L("PROJECT_LIST_HOSTLINE"),
      dataIndex: "hotline",
      key: "hotline",
      width: 120,
      ellipsis: false,
      render: (hotline) => <>{hotline}</>,
    },
    {
      title: L("PROJECT_LIST_EMAIL"),
      dataIndex: "firstEmailAddress",
      key: "firstEmailAddress",
      width: 120,
      ellipsis: false,
      render: (firstEmailAddress) => <>{firstEmailAddress}</>,
    },
    {
      title: L("PROJECT_LIST_PROJECT_TYPE"),
      dataIndex: "type",
      key: "type",
      width: 120,
      ellipsis: false,
      render: (type) => <>{type}</>,
    },
    {
      title: L("PROJECT_LIST_PROJECT_STATUS"),
      width: 120,
      dataIndex: "isOpenSales",
      key: "isOpenSales",
      ellipsis: false,
      render: (isOpenSales) => (
        <>
          {
            <StatusTag
              value={L(
                isOpenSales
                  ? "PROJECT_IS_OPEN_SALE"
                  : "PROJECT_IS_NOT_OPEN_SALE"
              )}
              color={isOpenSales ? "#1E854A" : "#961212"}
              backgroundColor={isOpenSales ? "#E6F9EE" : "#FCE4E4"}
            />
          }
        </>
      ),
    },

    {
      title: L("PROJECT_LIST_TOTAL_PRODUCT"),
      dataIndex: "totalUnits",
      width: 120,
      key: "totalUnits",
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },

    {
      title: L("PROJECT_LIST_TOTAL_BOOKING"),
      dataIndex: "totalBookings",
      width: 120,
      key: "totalBookings",
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    {
      title: L("PROJECT_LIST_TOTAL_CONTRACT"),
      dataIndex: "totalContracts",
      key: "totalContracts",
      width: 120,
      ellipsis: false,
      render: (val) => <>{formatNumber(val)}</>,
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
