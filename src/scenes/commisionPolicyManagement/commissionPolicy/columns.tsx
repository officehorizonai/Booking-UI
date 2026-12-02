import { DollarOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { renderDate, renderDateTime, StatusTag } from "@lib/helper"
import { Tooltip } from "antd"
import { truncateText } from "./utils/textUtils"

const getStatusColor = (statusType: string) => {
  switch (statusType) {
    case "Tạo mới":
      return "#4B5C71"
    case "Đã duyệt":
      return "#1E854A"
    case "Chờ duyệt":
      return "#2F80ED"
    case "Không duyệt":
      return "#961212"
    default:
      return "#1E854A"
  }
}

const getStatusTextColor = (statusType: string) => {
  switch (statusType) {
    case "Tạo mới":
      return "#F2F4F8"
    case "Đã duyệt":
      return "#E6F9EE"
    case "Chờ duyệt":
      return "#F2F4F8"
    case "Không duyệt":
      return "#FCE4E4"
    default:
      return "#E6F9EE"
  }
}

const columns = (gotoDetail: (id?: string) => void) => {
  const data = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "id",
      key: "id",
      ellipsis: false,
      width: 55,
    },
    {
      title: L("COMMISSION_TYPE"),
      dataIndex: "loaiHoaHong",
      key: "loaiHoaHong",
      width: 250,

      render: (text: string, record: any) => (
        <a style={{ color: "#1890ff" }}>{text}</a>
      ),
    },
    {
      title: L("POLICY_CODE"),
      dataIndex: "maChuongTrinh",
      key: "maChuongTrinh",
      width: 180,
      fixed: "left" as const,
      render: (text: string, record: any) => (
        <>
          <a
            onClick={() => {
              gotoDetail(record.id)
            }}
            style={{ color: "#1890ff" }}
          >
            {text}
          </a>
          <div className="d-flex justify-content-between">
            {record?.totalScheduleQualify > 0 ? (
              <span
                style={{
                  backgroundColor: "#961212",
                  color: "#fff",
                  padding: "1px 6px",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
              >
                {L(
                  "HAVE_{0}_TOTAL_SCHEDULE_QUALIFY",
                  record?.totalScheduleQualify
                )}
              </span>
            ) : (
              <span> </span>
            )}
            <span>{record?.hasContractQualify && <DollarOutlined />}</span>
          </div>
        </>
      ),
    },
    {
      title: L("STATUS"),
      dataIndex: "statusName",
      key: "statusName",
      width: 120,
      render: (text: string, record: any) => (
        <StatusTag
          color={record.isEnd ? "#961212" : getStatusColor(text || "")}
          backgroundColor={
            record.isEnd ? "#FCE4E4" : getStatusTextColor(text || "")
          }
          value={record.isEnd ? L("ENDED") : text ?? ""}
        />
      ),
    },
    {
      title: L("NOTIFY_NUMBER"),
      dataIndex: "soThongBao",
      key: "soThongBao",
      width: 150,
    },
    {
      title: L("POLICY_NAME"),
      dataIndex: "tenChuongTrinh",
      key: "tenChuongTrinh",
      width: 300,
    },
    {
      title: L("FROM_DATE"),
      dataIndex: "tuNgay",
      key: "tuNgay",
      width: 120,
      render: (text: string) => (text ? renderDate(text) : ""),
    },
    {
      title: L("TO_DATE"),
      dataIndex: "denNgay",
      key: "denNgay",
      width: 120,
      render: (text: string) => (text ? renderDate(text) : ""),
    },
    {
      title: L("PROJECT"),
      dataIndex: "tenDA",
      key: "tenDA",
      width: 150,
      render: (text: string) => (
        <Tooltip title={text?.length > 70 ? text : undefined}>
          {truncateText(text, 70)}
        </Tooltip>
      ),
    },
    {
      title: L("DATE_TYPE"),
      dataIndex: "loaiNgay",
      key: "loaiNgay",
      width: 150,
    },
    {
      title: L("PRICE_TYPE"),
      dataIndex: "loaiGia",
      key: "loaiGia",
      width: 300,
    },

    {
      title: L("APPLY_TYPE"),
      dataIndex: "tenLoaiChiTieu",
      key: "tenLoaiChiTieu",
      width: 150,
    },
    {
      title: L("CALCULATION_METHOD"),
      dataIndex: "tenPTTT",
      key: "tenPTTT",
      width: 180,
    },
    {
      title: L("DATE_TYPE_2"),
      dataIndex: "loaiNgay2",
      key: "loaiNgay2",
      width: 180,
    },
    {
      title: L("PLATFORM_LIST"),
      dataIndex: "dsTenSan",
      key: "dsTenSan",
      width: 300,
      render: (text: string) => (
        <Tooltip title={text?.length > 70 ? text : undefined}>
          {truncateText(text, 70)}
        </Tooltip>
      ),
    },
    {
      title: L("APPLY_ZONE"),
      dataIndex: "dsTenKhu",
      key: "dsTenKhu",
      width: 300,
      render: (text: string) => (
        <Tooltip title={text?.length > 70 ? text : undefined}>
          {truncateText(text, 70)}
        </Tooltip>
      ),
    },
    {
      title: L("APPLY_USER_UPDATE"),
      dataIndex: "hoTen1",
      key: "hoTen1",
      width: 200,
      render: (text: string) => <Tooltip title={text}>{text}</Tooltip>,
    },
    {
      title: L("APPLY_TIME_UPDATE"),
      dataIndex: "ngayCN",
      key: "ngayCN",
      width: 150,
      render: (text: string) => (
        <Tooltip title={text ? renderDateTime(text) : ""}>
          {text ? renderDateTime(text) : ""}
        </Tooltip>
      ),
    },
  ]
  return data
}

export default columns
