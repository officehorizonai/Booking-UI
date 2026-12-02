import React, { useEffect, useState } from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import {
  BookingApprovalHistoryActionTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { StatusTag, renderDateTime } from "@lib/helper"
import BookingStore from "@stores/booking/bookingStore"
import Stores from "@stores/storeIdentifier"
import { Col, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
const { align } = AppConsts

const actionOptions = getOptionsFromEnum(
  BookingApprovalHistoryActionTypeEnum,
  "ACTION_TYPE"
)

interface IProps {
  bookingStore: BookingStore
  listBookingStatus: any[]
  id: any

  tabKey?: any
  tabSelected?: any
}

const BookingApprovalHistory: React.FC<IProps> = inject(Stores.BookingStore)(
  observer(({ id, listBookingStatus, ...props }) => {
    const [data, setData] = useState<any>(false)

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getData(id)
      }
    }, [id, props.tabSelected])

    const getData = async (id: any) => {
      const result = await props.bookingStore.getListBookingHistories(id)

      setData(result)
    }
    const columns: any = [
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
      {
        title: L("APPROVAL_HISTORY_ACTION_NAME"),
        dataIndex: "actionType",
        key: "actionType",
        render: (actionType) => (
          <div>
            {actionOptions?.find((item) => item?.value === actionType)?.label}
          </div>
        ),
      },
      {
        title: L("APPROVAL_HISTORY_CREATOR_USER"),
        dataIndex: "creatorUser",
        key: "creatorUser",
        render: (creatorUser) => <div>{creatorUser?.displayName}</div>,
      },
      {
        title: L("APPROVAL_HISTORY_CREATION_TIME"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 150,
        render: renderDateTime,
      },
      {
        title: L("APPROVAL_HISTORY_BOOKING_STATUS"),
        dataIndex: "statusId",
        key: "statusId",
        render: (statusId) => {
          const currentStatus = listBookingStatus?.find(
            (item) => item?.id === statusId
          )
          return (
            <StatusTag
              value={currentStatus?.name}
              color={currentStatus?.color}
              backgroundColor={currentStatus?.backgroundColor}
            />
          )
        },
      },
      {
        title: L("APPROVAL_HISTORY_HANDLER_USER"),
        dataIndex: "handlerUser",
        key: "handlerUser",
        render: (handlerUser) => <div>{handlerUser?.displayName}</div>,
      },
      {
        title: L("BOOKING_LIST_NOTE"),
        dataIndex: "note",
        key: "note",
        ellipsis: false,
        render: (note) => (
          <>
            <span style={{ maxWidth: 200 }} className="text-truncate-3">
              {note ? L(note) : ""}
            </span>
          </>
        ),
      },
    ]

    return (
      <Row>
        <Col sm={{ span: 24, offset: 0 }}>
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            pagination={false}
            dataSource={data ?? []}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </Col>
      </Row>
    )
  })
)

export default withRouter(BookingApprovalHistory)
