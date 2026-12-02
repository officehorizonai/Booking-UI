import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Col, Dropdown, Modal, Row, Table } from "antd"
import { renderDate, StatusTag } from "@lib/helper"
import BookingStore from "@stores/booking/bookingStore"
import DataTable from "@components/DataTable"
import AppConsts from "@lib/appconst"
import { CaretDownOutlined } from "@ant-design/icons"
import AppDataStore from "@stores/appDataStore"
const { align } = AppConsts

type Props = {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  visible: boolean
  onCancel: any
  onOk: (order) => void
  unitId: any
  cartId: any
}

const ChangePriorityBookingModal = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer(({ visible, unitId, cartId, bookingStore, ...props }: Props) => {
    const [data, setData] = useState<any>(undefined)

    useEffect(() => {
      if (visible) {
        getData()
      }
    }, [visible])

    const getData = async () => {
      const res = await bookingStore.getUnitDetail({ id: unitId, cartId })

      setData(res)
    }

    const handleSave = async (order) => {
      await props.onOk(order)
    }

    const handleClose = () => {
      props.onCancel()
    }
    const {
      appDataStore: { listBookingStatus },
    } = props
    const columns = [
      {
        title: L("UNIT_CREATE_BOOKING_INFO"),
        dataIndex: "info",
        key: "info",
        render: (_, record) => (
          <div className="flex column">
            <a>ID: {record?.id}</a>
            <div>{renderDate(record?.bookingDate)}</div>
            <div>{renderDate(record?.expiredDate)}</div>
          </div>
        ),
      },
      {
        title: L("UNIT_CREATE_BOOKING_UNIT_BOOKING"),
        dataIndex: "staff",
        key: "staff",
        render: (_, record) => (
          <div className="flex column">
            <div className="text-semi-bold">{record?.agencyMaster?.name}</div>
            <div>{record?.staff?.displayName}</div>
          </div>
        ),
      },

      {
        title: L("UNIT_CREATE_BOOKING_STATUS"),
        dataIndex: "statusId",
        key: "statusId",
        align: align.center,
        render: (_, record) => {
          const thisStatus = listBookingStatus.find(
            (item) => item.id === record?.statusId
          )

          return (
            <StatusTag
              value={thisStatus?.name}
              color={thisStatus?.color}
              backgroundColor={thisStatus?.backgroundColor}
            />
          )
        },
      },
      {
        title: L("UNIT_CREATE_BOOKING_PRIORITY"),
        dataIndex: "order",
        align: align.center,
        key: "order",
        render: (order, record) => (
          <>
            <Dropdown
              menu={{
                items: [...Array(data?.bookings?.length ?? 0)].map((_, i) => {
                  return {
                    label: `${i + 1}`,
                    key: `${i + 1}`,
                    onClick: async () => {
                      await bookingStore
                        .changePriorityBooking({
                          bookingId: record?.id,
                          order: i + 1,
                        })
                        .then(() => {
                          handleSave(i + 1)
                          getData()
                        })
                    },
                  }
                }),
              }}
              trigger={["click"]}
            >
              <span className="flex center-content center-items gap-1 cursor-pointer">
                {order ?? 0}
                <CaretDownOutlined />
              </span>
            </Dropdown>
          </>
        ),
      },
    ]

    return (
      <Modal
        open={visible}
        width={"60%"}
        confirmLoading={false}
        destroyOnClose
        title={L("CHANGE_PRIORITY_BOOKING_MODAL_TITLE")}
        cancelText={L("BTN_CANCEL")}
        okText={L("BTN_SAVE")}
        onCancel={handleClose}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex center-content gap-1">
            <CancelBtn />
          </div>
        )}
      >
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 24 }}>
            <DataTable>
              <Table
                columns={columns}
                dataSource={data?.bookings}
                pagination={false}
              />
            </DataTable>
          </Col>
        </Row>
      </Modal>
    )
  })
)

export default withRouter(ChangePriorityBookingModal)
