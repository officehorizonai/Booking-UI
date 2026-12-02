import { L } from "@lib/abpUtility"
import { renderDateTime } from "@lib/helper"
import AppConsts from "@lib/appconst"
import { HistoryOutlined } from "@ant-design/icons"
import { Popover } from "antd"
import modalConfirm from "@components/Modal/ModalConfirm"
const { align } = AppConsts
type FixedType = "left" | "right" | boolean
const SystemHistoryColumn = {
  title: (
    <Popover content={L("SYSTEM")}>
      <HistoryOutlined style={{ fontSize: "110%" }} />
    </Popover>
  ),
  dataIndex: "creationTime",
  key: "creationTime",
  width: 50,
  align: align.center,
  readonly: true,
  fixed: "right" as FixedType,
  render: (creationTime, row) => {
    return (
      <Popover
        placement="right"
        content={
          <div className="text-muted small">
            {row.lastModifierUser ? (
              <div>
                {L("UPDATED_BY")} {row.lastModifierUser?.displayName}
                &ensp;
                {L("AT")} {renderDateTime(row.lastModificationTime)}
              </div>
            ) : (
              <div>
                {L("CREATED_BY")} {row.creatorUser?.displayName ?? "??"}
                &ensp;
                {L("AT")} {renderDateTime(creationTime)}
              </div>
            )}
          </div>
        }
      >
        <HistoryOutlined style={{ fontSize: "110%", color: "#5e5e5e" }} />
      </Popover>
    )
  },
}

export default SystemHistoryColumn

export const RenderDesc = (desc: string, title?: string) => {
  const onClick = async (ids) => {
    modalConfirm({
      title: (
        <div className="flex column center-items">
          {title ?? L("DESCRIPTION")}
        </div>
      ),
      content: desc,
      markClosable: true,
    })
  }
  return (
    <>
      <a onClick={onClick}>{title ?? L("DESCRIPTION")}</a>
    </>
  )
}
