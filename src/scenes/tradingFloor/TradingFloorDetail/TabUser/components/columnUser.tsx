import SystemHistoryColumn from "@components/DataTable/sysyemColumn";
import { L } from "@lib/abpUtility";
import AppConsts from "@lib/appconst";
import { getOptionsFromEnum, TradingFloorUserJobTitleEnum } from "@lib/enum";

const { align } = AppConsts;
const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("TRADINGFLOOR_USER_PHONE"),
      dataIndex: "user",
      key: "user",
      ellipsis: false,
      render: (user) => user.phoneNumber,
    },

    {
      title: L("TRADINGFLOOR_USER_EMAIL"),
      dataIndex: "user",
      key: "user",
      render: (user) => user?.emailAddress,
    },
    {
      title: L("TRADINGFLOOR_USER_LEVER"),
      dataIndex: "user",
      key: "user",
      align: align.left,
      ellipsis: true,
      render: (user) =>
        getOptionsFromEnum(TradingFloorUserJobTitleEnum).find(
          (x) => x.id === user?.jobTitle
        )?.label,
    },
    {
      title: L("TRADINGFLOOR_USER_TRADINGFLOOR"),
      dataIndex: "agencyMaster",
      key: "agencyMaster",
      align: align.left,
      ellipsis: true,
      render: (agencyMaster) => agencyMaster?.name,
    },
    SystemHistoryColumn,
  ];

  return data;
};

export default columns;
