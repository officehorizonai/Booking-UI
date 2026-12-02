import React, { useState } from "react"
import { Button } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import ApprovalStore from "@stores/approval/approvalStore"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { RequestStatusEnum } from "@lib/enum"
import ApprovalModal from "./components/approvalModal"
interface Props {
  requestDetail: any
  onConfirmRequest: (closedRequest) => void
  approvalStore: ApprovalStore
  notShowApprovalBtn?: boolean
  notShowCancelBtn?: boolean
  notShowRequestBtn?: boolean
}

const ApprocalFlowButton = inject(Stores.ApprovalStore)(
  observer(
    ({
      approvalStore,
      requestDetail,
      notShowApprovalBtn = false,
      notShowCancelBtn = false,
      notShowRequestBtn = false,
      ...props
    }: Props) => {
      const [modalVisible, setModalVisible] = useState(false)

      const onSave = async (status, closedRequest?) => {
        await approvalStore
          .updateRequestStatus({
            requestId: requestDetail?.requestId,
            status: status,
          })
          .then(async () => {
            props.onConfirmRequest &&
              props.onConfirmRequest(closedRequest ? true : false)
          })
      }

      return (
        <>
          {/* Nếu request detail: canCancel và status === pending thì hiện nút hủy duyệt và lưu nháp*/}
          {!notShowCancelBtn &&
            requestDetail?.canCancel &&
            requestDetail?.requestStatus === RequestStatusEnum.PENDING && (
              <Button
                onClick={() => onSave(RequestStatusEnum.CANCELLED, true)}
                type="primary"
              >
                {L("CONTRACT_EVENT_CANCEL_REQUEST_AND_SAVE_DRAF")}
              </Button>
            )}
          {/* Nếu request detail: canSendApproval và isFinal (chưa duyệt xong hết các cấp ) thì hiện nút duyệt*/}
          {!notShowApprovalBtn &&
            requestDetail?.canSendApproval &&
            !requestDetail?.isFinal && (
              <>
                <Button onClick={() => setModalVisible(true)} type="primary">
                  {L("APPROVAL_FLOW_APPROVAL_REQUEST")}
                </Button>
              </>
            )}
          {/* Nếu request detail: canSendRequest và status === draf thì hiện nút Gửi duyệt*/}
          {!notShowRequestBtn &&
            requestDetail?.canSendRequest &&
            requestDetail?.requestStatus === RequestStatusEnum.DRAF && (
              <>
                <Button
                  onClick={() => onSave(RequestStatusEnum.PENDING, true)}
                  type="primary"
                >
                  {L("APPROVAL_FLOW_SEND_REQUEST")}
                </Button>
              </>
            )}
          <ApprovalModal
            id={requestDetail?.requestId}
            visible={modalVisible}
            onCancel={() => setModalVisible(false)}
            onOk={() => {
              props.onConfirmRequest && props.onConfirmRequest(false)
            }}
          />
        </>
      )
    }
  )
)

export default withRouter(ApprocalFlowButton)
