import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { IconCustom } from "@components/Icon"
import { L } from "@lib/abpUtility"
import { ReactComponent as BathSVG } from "@assets/icons/bath.svg"
import { ReactComponent as BedSVG } from "@assets/icons/bed.svg"

const { align } = AppConsts
import { formatNumber } from "@lib/helper"
import AppConsts from "@lib/appconst"

const columns = (actionColumn?, sources?) => {
  const data = [
    actionColumn,

    {
      title: L("UNIT_LIST_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      fixed: "left",
      render: (unitName) => <>{unitName}</>,
    },
    {
      title: L("UNIT_LIST_PROJECT"),
      dataIndex: "projectName",
      key: "projectName",
      ellipsis: false,
      render: (projectName) => <>{projectName}</>,
    },
    {
      title: L("UNIT_LIST_FLOOR_BLOCK"),
      dataIndex: "buildingCode",
      key: "buildingCode",
      ellipsis: true,
      render: (buildingCode, item) => <>{buildingCode}</>,
    },
    {
      title: L("UNIT_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,

      ellipsis: false,
      render: (status) => <>{status?.name ?? ""}</>,
    },
    {
      title: L("UNIT_LIST_FACING"),
      dataIndex: "view",
      key: "view",
      ellipsis: false,
      render: (view) => <>{view?.name}</>,
    },
    {
      title: L("UNIT_LIST_KITCHEN_FACING"),
      dataIndex: "kitchenView",
      key: "kitchenView",
      ellipsis: false,
      render: (kitchenView) => <>{kitchenView?.name}</>,
    },
    {
      title: L("UNIT_LIST_ACTUAL_SIZE_USED_SIZE"),
      dataIndex: "constructionSize",
      key: "constructionSize",
      align: align.center,

      ellipsis: false,
      render: (constructionSize, item) => (
        <>
          {formatNumber(constructionSize)}/{formatNumber(item.usableSize)}
        </>
      ),
    },

    {
      title: L("UNIT_LIST_BEDROOM_BATH_ROOM"),
      dataIndex: "bedRoom",
      key: "bedRoom",
      ellipsis: false,
      align: align.center,
      render: (bedRoom, item) => (
        <>
          {bedRoom}{" "}
          {IconCustom({
            iconPath: BedSVG,
            title: L("UNIT_LIST_BEDROOM"),
            style: { fontSize: 18 },
          })}{" "}
          / {item.bathRoom}{" "}
          {IconCustom({
            iconPath: BathSVG,
            title: L("UNIT_LIST_BATHROOM"),
            style: { fontSize: 18 },
          })}
        </>
      ),
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
