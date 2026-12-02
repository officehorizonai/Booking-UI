import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification } from "@lib/abpUtility"
import { renderDate, renderDateTime } from "@lib/helper"
import BookingStore from "@stores/booking/bookingStore"
import Stores from "@stores/storeIdentifier"
import { Card, Col, Modal, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect } from "react"

type Props = {
  bookingStore: BookingStore
  visible: boolean
  isSync?: boolean
  id?: any
  onCancel: () => void
  onOk: () => void
}

const SyncBookingDetailModal = inject(Stores.BookingStore)(
  observer(
    ({ visible, onCancel, onOk, id, isSync = false, ...props }: Props) => {
      const handleClose = () => {
        onCancel()
      }

      useEffect(() => {
        if (visible) {
          getData()
        } else {
          props.bookingStore.emptylLandSoftData()
        }
      }, [visible])
      const syncData = async () => {
        modalConfirm({
          title: (
            <div className="flex column center-items">
              {LNotification("DO_YOU_WANT_TO_SYNC_THIS_ITEM")}
            </div>
          ),

          onOk: async () => {
            try {
              await props.bookingStore.startSync(landSoftData.id)
              onOk()
              handleClose()
            } catch (error) {
              // Xử lý lỗi nếu cần
              handleClose()
              console.error("Sync failed:", error)
            }
          },
        })
      }
      const getData = async () => {
        if (id) {
          await props.bookingStore.getLandSoftByBookingId(id)
        } else {
          await props.bookingStore.emptylLandSoftData()
        }
        // Fetch data logic here if needed
      }
      const { landSoftData } = props.bookingStore

      const bookingInfoData = [
        {
          key: "2",
          label: "BookingNumber",
          value: landSoftData?.bookingNumber || "-",
        },
        {
          key: "3",
          label: "BookingDate",
          value: renderDate(landSoftData?.bookingDate),
        },
        {
          key: "4",
          label: "NgayHoanTat",
          value: renderDate(landSoftData?.ngayHoanTat),
        },
        {
          key: "5",
          label: "SoTienDaTT",
          value: landSoftData?.soTienDaTT?.toLocaleString() || "0",
        },
        {
          key: "6",
          label: "MaSPSAP",
          value: landSoftData?.maSPSAP || "-",
        },
        {
          key: "7",
          label: "GiaNiemYet",
          value: landSoftData?.giaNiemYet?.toLocaleString() || "0",
        },
        {
          key: "8",
          label: "VAT",
          value: landSoftData?.vat?.toLocaleString() || "0",
        },
        {
          key: "9",
          label: "KPBT",
          value: landSoftData?.kpbt?.toLocaleString() || "0",
        },
        {
          key: "10",
          label: "TongGiaNiemYet",
          value: landSoftData?.tongGiaNiemYet?.toLocaleString() || "0",
        },
        {
          key: "11",
          label: "TongGiaGiam",
          value: landSoftData?.tongGiaGiam?.toLocaleString() || "0",
        },
        {
          key: "12",
          label: "TongGiaMuaOnline",
          value: landSoftData?.tongGiaMuaOnline?.toLocaleString() || "0",
        },
        {
          key: "13",
          label: "HoKH",
          value: landSoftData?.hoKH || "-",
        },
        {
          key: "14",
          label: "TenKH",
          value: landSoftData?.tenKH || "-",
        },
        {
          key: "15",
          label: "Email",
          value: landSoftData?.email || "-",
        },
        {
          key: "16",
          label: "PhoneNumber",
          value: landSoftData?.phoneNumber || "-",
        },
        {
          key: "17",
          label: "DOB",
          value: renderDate(landSoftData?.dob),
        },
        {
          key: "18",
          label: "DoiTuong",
          value: landSoftData?.doiTuong || "-",
        },
        {
          key: "19",
          label: "SoCMND",
          value: landSoftData?.soCMND || "-",
        },
        {
          key: "20",
          label: "NgayCap",
          value: renderDate(landSoftData?.ngayCap),
        },
        {
          key: "21",
          label: "NoiCap",
          value: landSoftData?.noiCap || "-",
        },
        {
          key: "25",
          label: "QuocTich",
          value: landSoftData?.quocTich || "-",
        },
        {
          key: "39",
          label: "phuongXaTT",
          value: landSoftData?.phuongXaTT || "-",
        },
        {
          key: "22",
          label: "ThuongTru",
          value: landSoftData?.thuongTru || "-",
        },
        {
          key: "23",
          label: "ThanhPho",
          value: landSoftData?.thanhPho || "-",
        },
        {
          key: "24",
          label: "QuocGia",
          value: landSoftData?.quocGia || "-",
        },

        {
          key: "40",
          label: "diaChiLL",
          value: landSoftData?.diaChiLL || "-",
        },
        {
          key: "41",
          label: "PhuongXaLH",
          value: landSoftData?.phuongXaLH || "-",
        },
        {
          key: "42",
          label: "TPTinhLH",
          value: landSoftData?.tpTinhLH || "-",
        },
        {
          key: "43",
          label: "quocGiaLH ",
          value: landSoftData?.quocGiaLH || "-",
        },

        {
          key: "26",
          label: "GhiChu",
          value: landSoftData?.ghiChu || "-",
        },
        {
          key: "27",
          label: "MaNV",
          value: landSoftData?.maNV || "-",
        },
        {
          key: "28",
          label: "AgentID",
          value: landSoftData?.agentID || "-",
        },
        {
          key: "29",
          label: "Msg_Guid",
          value: landSoftData?.msg_Guid || "-",
        },
        {
          key: "30",
          label: "maTinh",
          value: landSoftData?.maTinh || "-",
        },
        {
          key: "31",
          label: "maTinh2",
          value: landSoftData?.maTinh2 || "-",
        },
        {
          key: "32",
          label: "maXa",
          value: landSoftData?.maXa || "-",
        },
        {
          key: "33",
          label: "maXa2",
          value: landSoftData?.maXa2 || "-",
        },
        {
          key: "34",
          label: "bankGuarantee",
          value: landSoftData?.bankGuarantee ? "true" : "false",
        },
        {
          key: "34",
          label: "paymentScheduleCode",
          value: landSoftData?.paymentScheduleCode || "-",
        },
        {
          key: "35",
          label: "paymentScheduleName",
          value: landSoftData?.paymentScheduleName || "-",
        },
        {
          key: "36",
          label: "fileAttaches",
          value:
            `${JSON.stringify(landSoftData?.fileAttaches, null, 2)}` || "-",
        },
        {
          key: "37",
          label: "promotions",
          value: `${JSON.stringify(landSoftData?.promotions, null, 2)}` || "-",
        },
        {
          key: "38",
          label: "thuongTru",
          value: landSoftData?.thuongTru || "-",
        },
        {
          key: "tenCongTy",
          label: "tenCongTy",
          value: landSoftData?.tenCongTy || "-",
        },
        {
          key: "maSoThueCT",
          label: "maSoThueCT",
          value: landSoftData?.maSoThueCT || "-",
        },
        {
          key: "diaChiCT",
          label: "diaChiCT",
          value: landSoftData?.diaChiCT || "-",
        },
      ]

      const columns = [
        {
          title: L("SYNC_BOOKING_FIELD_NAME"),
          dataIndex: "label",
          key: "label",
          width: "40%",
          render: (text: string) => <span className="text-muted">{text}</span>,
        },
        {
          title: L("SYNC_BOOKING_VALUE"),
          dataIndex: "value",
          key: "value",
          width: "60%",
        },
      ]

      return (
        <Modal
          width={900}
          open={visible}
          onCancel={handleClose}
          style={{ top: 10 }}
          className="sync-booking-detail-modal"
          closeIcon={false}
          okText={L("BTN_SYNC_BOOKING")}
          onOk={syncData}
          footer={(_, { OkBtn, CancelBtn }) => (
            <div className="flex right-content gap-1">
              {isSync && <OkBtn />}
            </div>
          )}
        >
          <div className="flex column gap-2">
            <Card>
              <Row gutter={[16, 16]}>
                <Col span={12} className="d-flex flex-column">
                  <span className="text-muted text-size-16 mb-1">
                    {L("BOOKING_SYNC_DETAIL_SYNC_USER")}
                  </span>
                  <span>{landSoftData?.syncUser?.displayName || "-"}</span>
                </Col>
                <Col span={12} className="d-flex flex-column">
                  <span className="text-muted text-size-16 mb-1">
                    {L("BOOKING_SYNC_DETAIL_SYNC_TIME")}
                  </span>
                  <span>{renderDateTime(landSoftData?.syncDate)}</span>
                </Col>
              </Row>
            </Card>
            <span className="text-primary text-size-16 text-semi-bold ">
              {L("BOOKING_SYNC_DETAIL_BOOKING_INFO")}
            </span>
            <Table
              columns={columns}
              dataSource={bookingInfoData}
              pagination={false}
              size="small"
              bordered
            />

            <div className="text-error">
              {landSoftData?.exception && landSoftData?.exception}
            </div>
          </div>
        </Modal>
      )
    }
  )
)

export default withRouter(SyncBookingDetailModal)
