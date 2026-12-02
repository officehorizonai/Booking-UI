import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  FastForwardOutlined,
  SyncOutlined,
} from "@ant-design/icons"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import modalConfirm from "@components/Modal/ModalConfirm"
import ConfirmReason from "@components/Modals/ConfirmReason"
import { L, isGranted } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { StatusTag, notifyError, notifySuccess } from "@lib/helper"
import { Button, Space, Tabs } from "antd"
import React, { useEffect, useState } from "react"
import {
  useDeleteApiServicesAppCommissionRequestDelete,
  useGetApiServicesAppCommissionRequestGetById,
  usePostApiServicesAppCommissionRequestAgentApprove,
  usePostApiServicesAppCommissionRequestApprove,
  usePostApiServicesAppCommissionRequestPOCreate,
  usePostApiServicesAppCommissionRequestPOReSync,
} from "src/api/commission-request/commission-request"
import RequestDetailContractList from "./requestDetailDrawer.contractList"
import RequestDetailHistory from "./requestDetailDrawer.history"
import RequestDetailInfo from "./requestDetailDrawer.info"
import RequestDetailPaymentVoucher from "./requestDetailDrawer.paymentVoucher"
import RequestDetailPolicyInfoTab from "./requestDetailDrawer.policyInfoTab"

type Props = {
  visible: boolean
  requestId: number
  sessionId?: string
  onClose: () => void
  onUpdate?: () => void
  setRefetchDetailData?: React.Dispatch<React.SetStateAction<any>>
}

const getStatusColor = (statusType: string) => {
  switch (statusType) {
    case "Đã tạo yêu cầu":
      return "#2F80ED"
    case "Đã duyệt":
      return "#1E854A"
    case "Từ chối":
      return "#961212"
    default:
      return "#2F80ED"
  }
}

const getStatusTextColor = (statusType: string) => {
  switch (statusType) {
    case "Đã tạo yêu cầu":
      return "#E3EEFD"
    case "Đã duyệt":
      return "#E6F9EE"
    case "Từ chối":
      return "#FCE4E4"
    default:
      return "#E3EEFD"
  }
}

const RequestDetailDrawer: React.FC<Props> = ({
  visible,
  requestId,
  sessionId,
  onClose,
  onUpdate,
  setRefetchDetailData,
}) => {
  const [activeTab, setActiveTab] = useState<string>("info")
  const [reasonModalVisible, setReasonModalVisible] = useState(false)
  const [pendingAction, setPendingAction] = useState<{
    type: "floor" | "cdt"
    statusId: boolean
  } | null>(null)
  const [deleteReasonModalVisible, setDeleteReasonModalVisible] =
    useState(false)

  const {
    data: requestData,
    refetch,
    isError,
    isLoading: isLoadingRequest,
  } = useGetApiServicesAppCommissionRequestGetById(
    {
      Id: requestId,
      SessionId: sessionId,
    } as any,
    {
      query: {
        select: (data) => {
          return data?.result
        },
      },
    }
  )

  useEffect(() => {
    if (setRefetchDetailData) {
      setRefetchDetailData(() => refetch)
    }
  }, [setRefetchDetailData, refetch])

  useEffect(() => {
    if (isError || (!isLoadingRequest && !requestData)) {
      notifyError(L("ERROR"), L("DATA_NOT_FOUND"))
      onClose()
    }
  }, [isError, isLoadingRequest, requestData, onClose])

  const { mutateAsync: agentApproveMutateAsync } =
    usePostApiServicesAppCommissionRequestAgentApprove()

  const { mutateAsync: approveMutateAsync } =
    usePostApiServicesAppCommissionRequestApprove()

  const { mutateAsync: poCreateMutateAsync } =
    usePostApiServicesAppCommissionRequestPOCreate()

  const { mutateAsync: poReSyncMutateAsync } =
    usePostApiServicesAppCommissionRequestPOReSync()

  const { mutateAsync: deleteMutateAsync } =
    useDeleteApiServicesAppCommissionRequestDelete()

  const renderField = (label: string, value: any) => (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ fontSize: "13px", color: "#64748B", marginBottom: "4px" }}>
        {label}
      </div>
      <div>{value || "-"}</div>
    </div>
  )

  const handleClose = () => {
    onClose()
  }

  // const handleEdit = () => {
  //   onUpdate?.()
  // }

  const handleFloorAction = async (statusId: boolean, description: string) => {
    const response = await agentApproveMutateAsync({
      data: { id: requestId, statusId: statusId, description },
    })
    notifySuccess(
      L("SUCCESS"),
      response?.result
        ? response?.result
        : statusId
        ? L("FLOOR_CONFIRM")
        : L("FLOOR_REJECT")
    )
    refetch()
  }

  const handleCdtAction = async (statusId: boolean, description: string) => {
    const response = await approveMutateAsync({
      data: { id: requestId, statusId: statusId, description },
    })
    notifySuccess(
      L("SUCCESS"),
      response?.result
        ? response?.result
        : statusId
        ? L("CDT_CONFIRM")
        : L("CDT_REJECT")
    )
    refetch()
  }

  const openReasonModal = (type: "floor" | "cdt", statusId: boolean) => {
    setPendingAction({ type, statusId })
    setReasonModalVisible(true)
  }

  const handleReasonConfirm = async (reason: string) => {
    if (pendingAction) {
      if (pendingAction.type === "floor") {
        await handleFloorAction(pendingAction.statusId, reason)
      } else {
        await handleCdtAction(pendingAction.statusId, reason)
      }
    }
    setReasonModalVisible(false)
    setPendingAction(null)
  }

  const handleReasonCancel = () => {
    setReasonModalVisible(false)
    setPendingAction(null)
  }

  const handlePoCreate = async () => {
    modalConfirm({
      title: L("CONFIRM_CREATE_PO"),
      onOk: async () => {
        const response = await poCreateMutateAsync({
          data: { requestId: requestId },
        })
        notifySuccess(L("SUCCESS"), response?.result ?? L("CREATE_PO"))
        refetch()
      },
    })
  }

  const handlePoReSync = async () => {
    modalConfirm({
      title: L("CONFIRM_SYNC_PO"),
      onOk: async () => {
        const response = await poReSyncMutateAsync({
          data: { requestId: requestId },
        })
        notifySuccess(L("SUCCESS"), response?.result ?? L("CREATE_PO"))
        refetch()
      },
    })
  }

  const onDeleteRequest = async () => {
    setDeleteReasonModalVisible(true)
  }

  const handleDeleteConfirm = async (reason: string) => {
    const response = await deleteMutateAsync({
      params: { id: requestId },
      body: { description: reason },
    })

    notifySuccess(L("SUCCESS"), response?.result ?? L("DELETE_REQUEST"))

    setDeleteReasonModalVisible(false)
    handleClose()
  }

  const handleDeleteCancel = () => {
    setDeleteReasonModalVisible(false)
  }

  const tabItems = [
    {
      key: "info",
      label: L("REQUEST_DETAIL_INFO"),
      children: <RequestDetailInfo requestData={requestData} />,
    },
    {
      key: "contractList",
      label: L("REQUEST_DETAIL_CONTRACT_LIST"),
      children: <RequestDetailContractList data={requestData || {}} />,
    },
    {
      key: "policy",
      label: L("TAB_COMMISSION_POLICY_INFO"),
      children: requestData?.commissionId ? (
        <RequestDetailPolicyInfoTab
          renderField={renderField}
          requestData={requestData!}
        />
      ) : null,
    },
    {
      key: "history",
      label: L("REQUEST_DETAIL_HISTORY"),
      children:
        activeTab === "history" ? (
          <RequestDetailHistory requestData={requestData} />
        ) : null,
    },
    {
      key: "paymentVoucher",
      label: L("TAB_PAYMENT_VOUCHER"),
      children:
        activeTab === "paymentVoucher" ? (
          <RequestDetailPaymentVoucher requestId={requestData?.id} />
        ) : null,
    },
  ]

  const floorHandle = () => {
    const isApproved = requestData?.isAgentApprove === true
    const isRejected = requestData?.isAgentApprove === false
    const showBothButtons =
      requestData?.isAgentApprove === undefined ||
      requestData?.isAgentApprove === null

    return (
      <Space size="small" wrap>
        {isGranted(appPermissions.commissionRequest.agent.reject) &&
          (isApproved || showBothButtons) &&
          requestData?.codeSAP === null && (
            <Button
              style={{ backgroundColor: "#EF4444", borderColor: "#EF4444" }}
              type="primary"
              icon={<CloseCircleOutlined />}
              onClick={() => openReasonModal("floor", false)}
            >
              {L("FLOOR_REJECT")}
            </Button>
          )}
        {isGranted(appPermissions.commissionRequest.agent.approve) &&
          (isRejected || showBothButtons) && (
            <Button
              style={{ backgroundColor: "#22C55E", borderColor: "#22C55E" }}
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => openReasonModal("floor", true)}
            >
              {L("FLOOR_CONFIRM")}
            </Button>
          )}
      </Space>
    )
  }

  const cdtHandle = () => {
    const isApproved = requestData?.isApprove === true
    const isRejected = requestData?.isApprove === false
    const showBothButtons =
      requestData?.isApprove === undefined || requestData?.isApprove === null

    return (
      <Space size="small" wrap>
        {isGranted(appPermissions.commissionRequest.cdt.reject) &&
          (isApproved || showBothButtons) &&
          requestData?.codeSAP === null && (
            <Button
              style={{ backgroundColor: "#EF4444", borderColor: "#EF4444" }}
              type="primary"
              icon={<CloseCircleOutlined />}
              onClick={() => openReasonModal("cdt", false)}
            >
              {L("CDT_REJECT")}
            </Button>
          )}
        {isGranted(appPermissions.commissionRequest.cdt.approve) &&
          (isRejected || showBothButtons) && (
            <Button
              style={{ backgroundColor: "#22C55E", borderColor: "#22C55E" }}
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => openReasonModal("cdt", true)}
            >
              {L("CDT_CONFIRM")}
            </Button>
          )}
      </Space>
    )
  }

  const extraAction = () => {
    return (
      <Space size="small" wrap>
        {isGranted(appPermissions.commissionRequest.delete) && (
          <Button
            style={{ borderColor: "#961212" }}
            type="primary"
            icon={<DeleteOutlined />}
            onClick={() => onDeleteRequest()}
          >
            {L("DELETE_REQUEST")}
          </Button>
        )}

        {(isGranted(appPermissions.commissionRequest.agent.reject) ||
          isGranted(appPermissions.commissionRequest.agent.approve)) &&
          requestData?.codeSAP === null &&
          floorHandle()}
        {(isGranted(appPermissions.commissionRequest.cdt.reject) ||
          isGranted(appPermissions.commissionRequest.cdt.approve)) &&
          requestData?.codeSAP === null &&
          cdtHandle()}
        {isGranted(appPermissions.commissionRequest.po.create) &&
          requestData?.isAgentApprove &&
          requestData?.isApprove &&
          requestData?.codeSAP === null && (
            <Button
              style={{ backgroundColor: "#6D7CFF", borderColor: "#6D7CFF" }}
              type="primary"
              icon={<FastForwardOutlined />}
              onClick={() => handlePoCreate()}
            >
              {L("CREATE_PO")}
            </Button>
          )}

        {isGranted(appPermissions.commissionRequest.po.resync) &&
          requestData?.codeSAP !== null && (
            <Button
              style={{ backgroundColor: "#961212", borderColor: "#961212" }}
              type="primary"
              icon={<SyncOutlined />}
              onClick={() => handlePoReSync()}
            >
              {L("BTN_RESYNC_PO")}
            </Button>
          )}

        {isGranted(appPermissions.commissionRequest.update) &&
          !requestData?.codeSAP && (
            <Button
              style={{ backgroundColor: "#961212", borderColor: "#961212" }}
              type="primary"
              icon={<EditOutlined />}
              onClick={() => onUpdate?.()}
            >
              {L("BTN_EDIT")}
            </Button>
          )}
      </Space>
    )
  }

  // const defaultActions = () => (
  //   <Space size="small" wrap>
  //     {isGranted(appPermissions.commissionRequest.update) &&
  //       !requestData?.codeSAP && (
  //         <Button
  //           style={{ backgroundColor: "#961212", borderColor: "#961212" }}
  //           type="primary"
  //           icon={<EditOutlined />}
  //           onClick={() => handleEdit()}
  //         >
  //           {L("BTN_EDIT")}
  //         </Button>
  //       )}
  //   </Space>
  // )

  const statusBanner = (
    <StatusTag
      color={getStatusColor(requestData?.statusName as string)}
      backgroundColor={getStatusTextColor(requestData?.statusName as string)}
      value={requestData?.statusName}
    />
  )

  return (
    <CustomDrawer
      title={
        <div className="flex flex-column">
          <span className="flex gap-2 center-items">
            {L("REQUEST_DETAIL")} {statusBanner}
          </span>
          {requestData?.code && (
            <span className="text-small text-gray">{requestData.code}</span>
          )}
        </div>
      }
      extraAction={extraAction()}
      visible={visible}
      onClose={handleClose}
      isEdit={false}
      isDrawerLoading={isLoadingRequest}
      showFooter={false}
    >
      <div>
        <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />
      </div>
      {reasonModalVisible && (
        <ConfirmReason
          confirmMessage={L("PLEASE_ENTER_REASON")}
          title={
            pendingAction?.statusId
              ? L("CONFIRM_APPROVE_TITLE")
              : L("CONFIRM_REJECT_TITLE")
          }
          visible={reasonModalVisible}
          onCancel={handleReasonCancel}
          onOk={handleReasonConfirm}
          reasonRequired={pendingAction?.statusId ? false : true} //reject reason is required
        />
      )}
      {deleteReasonModalVisible && (
        <ConfirmReason
          confirmMessage={L("PLEASE_ENTER_REASON")}
          title={L("CONFIRM_DELETE_REQUEST")}
          visible={deleteReasonModalVisible}
          onCancel={handleDeleteCancel}
          onOk={handleDeleteConfirm}
          reasonRequired={true}
        />
      )}
    </CustomDrawer>
  )
}

export default RequestDetailDrawer
