import SystemHistoryColumn from "@components/DataTable/sysyemColumn";
import { L } from "@lib/abpUtility";
import AppConsts from "@lib/appconst";
import { renderDotActiveWithText } from "@lib/helper";
const { align } = AppConsts;
const columns = (actionColumn?) => {
  const data = [
    {
      title: L("TRADINGFLOOR_LOGO"),
      dataIndex: "file",
      key: "file",
      width: "102px",
      render: (file) =>
        file ? (
          <div style={{ borderRadius: 5, width: "102px", height: "102px" }}>
            <img
              style={{ borderRadius: 5, width: "102px", height: "102px" }}
              src={file?.fileUrl}
              alt={"logo"}
            />
          </div>
        ) : (
          <div
            style={{ borderRadius: 5, width: "102px", height: "102px" }}
          ></div>
        ),
    },
    actionColumn,
    {
      title: L("TRADINGFLOOR_MST"),
      dataIndex: "taxCode",
      key: "taxCode",
      ellipsis: false,
      render: (taxCode) => taxCode,
    },
    {
      title: L("TRADINGFLOOR_REPRESENTATIVE"),
      dataIndex: "businessOwner",
      key: "businessOwner",
      render: (businessOwner) => businessOwner?.displayName,
    },
    {
      title: L("NUMBER_EMPLOYEE"),
      dataIndex: "numEmployee",
      key: "numEmployee",
      render: (numEmployee) => numEmployee,
    },
    {
      title: L("TRADINGFLOOR_STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      align: align.left,
      ellipsis: true,
      render: (isActive) => renderDotActiveWithText(isActive),
    },
    SystemHistoryColumn,
  ];

  return data;
};

export default columns;
