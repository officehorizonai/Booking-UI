import CustomDrawer from "@components/Drawer/CustomDrawer"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L } from "@lib/abpUtility"
import { notifyError, notifySuccess, StatusTag } from "@lib/helper"
import { OptionModel } from "@models/global"
import { Tabs } from "antd"
import React, { useEffect, useState } from "react"
import {
  useDeleteApiServicesAppCommissionDeleteCommission,
  useGetApiServicesAppCommissionGetCommissionById,
  useGetApiServicesAppCommissionGetLoaiHoaHongAll,
  useGetApiServicesAppCommissionGetPhuongThucTinhToanAll,
  usePostApiServicesAppCommissionApproveCommission,
  usePostApiServicesAppCommissionCommitActionContract,
  usePostApiServicesAppCommissionIsEndCommission,
  useSendApprovalApiServicesAppCommissionDeleteCommission,
} from "src/api/commission/commission"
import { useCommissionPolicyContext } from "../CommissionPolicyContext"
import RatedCommission from "../createForm/ratedCommission"
import ScheduleCommission from "../createForm/scheduleCommission"
import { mapDetailToCreateModel } from "../utils/commissionMapper"
import ActionButtons from "./ActionButtons"
import ChangeHistoryTab from "./ChangeHistoryTab"
import ContractSchedules from "./contractSchedules"
import DocumentsTab from "./DocumentsTab"
import ListContract from "./listContract"
import PolicyInfoTab from "./PolicyInfoTab"
import RequestHistory from "./requestHistory"

type Props = {
  id: any
  sessionId?: string
  visible: boolean
  onCancel: () => void
  onEdit?: () => void
  onDuplicate: () => void
  refetchList?: () => Promise<any>
  setRefetchDetailData?: React.Dispatch<React.SetStateAction<any>>
}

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

const DetailCommissionPolicyDrawer: React.FC<Props> = (props) => {
  const { setDetailData } = useCommissionPolicyContext()
  const [activeTab, setActiveTab] = useState("info")

  useEffect(() => {
    if (props.visible) setActiveTab("info")
  }, [props.visible, props.id])

  const {
    data: detailDataQueryResult,
    refetch,
    isLoading,
  } = useGetApiServicesAppCommissionGetCommissionById(
    { Id: props.id, SessionId: props.sessionId } as any,
    {
      query: {
        enabled: props.visible && !!props.id,
      },
    }
  )

  useEffect(() => {
    props.setRefetchDetailData && props.setRefetchDetailData(() => refetch)
  }, [props.setRefetchDetailData, refetch])

  const { data: phuongThucTinhData, isLoading: isLoadingPhuongThucTinh } =
    useGetApiServicesAppCommissionGetPhuongThucTinhToanAll({
      query: {
        enabled: !isLoading && !detailDataQueryResult?.result?.tenPTTT,
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenPTTT,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: hoahongData, isLoading: isLoadingHoaHong } =
    useGetApiServicesAppCommissionGetLoaiHoaHongAll({
      query: {
        enabled: !isLoading && !detailDataQueryResult?.result?.loaiHoaHong,
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.loaiHoaHong,
            })) as OptionModel[],
          }
        },
      },
    })

  const detailData = detailDataQueryResult ? detailDataQueryResult.result : {}

  const commissionApproveMutation =
    usePostApiServicesAppCommissionApproveCommission()

  const commisionDeleteMutation =
    useDeleteApiServicesAppCommissionDeleteCommission()

  const commisionSentApproalMutation =
    useSendApprovalApiServicesAppCommissionDeleteCommission()

  const endCommissionMutation = usePostApiServicesAppCommissionIsEndCommission()

  const commitActionContractMutation =
    usePostApiServicesAppCommissionCommitActionContract()

  useEffect(() => {
    if (props.visible && props.id) {
      refetch()
    }
  }, [props.visible, props.id])

  const handleClose = () => {
    props.onCancel()
  }

  const handleRefresh = () => {
    refetch()
  }

  const handleApprove = async (isDuyet: boolean, dienGiai: string) => {
    try {
      await commissionApproveMutation.mutateAsync({
        data: {
          id: props.id,
          isDuyet: isDuyet,
          dienGiai: dienGiai,
        },
      })

      if (isDuyet) {
        notifySuccess(L("BTN_APPROVE_ACCEPT"), L("SUCCESS"))
      } else {
        notifySuccess(L("BTN_APPROVE_REJECT"), L("SUCCESS"))
      }

      props.refetchList && (await props.refetchList())
      props.onCancel()
    } catch (error) {
      notifyError(L("ERROR"), L("ERROR_OCCURRED"))
    }
  }

  const handleEndCommission = async (dienGiai: string) => {
    try {
      await endCommissionMutation.mutateAsync({
        data: {
          id: props.id,
          dienGiai: dienGiai,
        },
      })

      notifySuccess(L("BTN_END_COMMISSION"), L("SUCCESS"))
      props.refetchList && (await props.refetchList())
      props.onCancel()
    } catch (error) {
      notifyError(L("ERROR"), L("ERROR_OCCURRED"))
    }
  }

  const handleCommitActionContract = () => {
    modalConfirm({
      title: L("CONFIRM_COMMIT_COMMISSION"),
      content: L("CONFIRM_COMMIT_COMMISSION_MESSAGE"),
      onOk: async () => {
        try {
          await commitActionContractMutation.mutateAsync({
            data: {
              commissionId: props.id,
            },
          })

          notifySuccess(L("BTN_CLOSE_AGREEMENT"), L("SUCCESS"))
          props.refetchList && (await props.refetchList())
          props.onCancel()
        } catch (error) {
          notifyError(L("ERROR"), L("ERROR_OCCURRED"))
        }
      },
    })
  }

  const handleDelete = () => {
    modalConfirm({
      title: L("CONFIRM_DELETE"),
      content: L("CONFIRM_DELETE_POLICY_MESSAGE"),
      onOk: async () => {
        try {
          await commisionDeleteMutation.mutateAsync({
            params: {
              id: props.id,
            },
          })

          notifySuccess(L("BTN_DELETE_POLICY"), L("SUCCESS"))
          props.refetchList && (await props.refetchList())
          props.onCancel()
        } catch (error) {
          notifyError(L("ERROR"), L("ERROR_OCCURRED"))
        }
      },
    })
  }

  const handleSendApproval = async (reason?: string) => {
    // modalConfirm({
    //   title: L("CONFIRM_SENT_APPROVAL"),
    //   content: L("CONFIRM_SENT_APPROVAL_POLICY_MESSAGE"),
    //   onOk: async () => {
    //     try {

    await commisionSentApproalMutation.mutateAsync({
      data: {
        id: props.id,
        dienGiai: reason,
      },
    })

    notifySuccess(L("BTN_SEND_APPROVAL"), L("SUCCESS"))
    props.refetchList && (await props.refetchList())
    handleRefresh()
    // } catch (error) {
    //   notifyError(L("ERROR"), L("ERROR_OCCURRED"))
    // }
    // },
    // })
  }

  const handleDuplicate = () => {
    const mappedData = mapDetailToCreateModel(detailData)
    setDetailData(mappedData)
    props.onDuplicate()
  }

  const handleEdit = () => {
    props.onEdit?.()
  }

  const renderField = (label: string, value: any) => (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ fontSize: "13px", color: "#64748B", marginBottom: "4px" }}>
        {label}
      </div>
      <div>{value || "-"}</div>
    </div>
  )

  const tabItems = [
    {
      key: "info",
      label: L("TAB_COMMISSION_POLICY_INFO"),
      children: (
        <PolicyInfoTab
          detailData={detailData}
          hoahongData={hoahongData}
          phuongThucTinhData={phuongThucTinhData}
          renderField={renderField}
        />
      ),
    },
    {
      key: "standard",
      label: L("RATED_COMMISSION_TABLE"),
      children: (
        <RatedCommission
          maLoaiChiTieu={detailData.maLoaiChiTieu || undefined}
          data={detailData.commissionDetails || []}
          isEdit={false}
          enablePagination={false}
        />
      ),
    },
    {
      key: "paymentSchedule",
      label: L("SCHEDULE_COMMISSION_TABLE"),
      children: (
        <ScheduleCommission
          data={detailData.lichThanhToans || []}
          isEdit={false}
          enablePagination={false}
        />
      ),
    },
    {
      key: "requestHistory",
      label: L("TAB_REQUEST_HISTORY"),
      children: <RequestHistory data={detailData.commissionLSCNs || []} />,
    },
    {
      key: "contracts",
      label: L("REQUEST_CONTRACT_LIST"),
      children: (
        <ListContract
          data={detailData.commissionContracts || []}
          onRefresh={handleRefresh}
        />
      ),
    },
    {
      key: "contractSchedules",
      label: L("TAB_CONTRACT_SCHEDULES"),
      children: (
        <ContractSchedules
          data={detailData?.contractSchedules || []}
          onHandleRefresh={handleRefresh}
          initPolicy={{
            id: detailData.id || undefined,
            tenChuongTrinh: detailData?.tenChuongTrinh || undefined,
            budgetCommissionId: detailData?.budgetCommissionId || undefined,
          }}
        />
      ),
    },
    {
      key: "documents",
      label: L("TAB_DOCUMENTS"),
      children: <DocumentsTab uniqueId={detailData?.uniqueId} />,
    },
    {
      key: "changeHistory",
      label: L("COMMISSION_TAB_HISTORY"),
      children: (
        <ChangeHistoryTab
          commissionId={props.id}
          active={props.visible && activeTab === "changeHistory"}
        />
      ),
    },
  ]

  const actionButtons = (
    <ActionButtons
      onEdit={handleEdit}
      onEndCommission={handleEndCommission}
      onApprove={
        !detailData || detailData.isEnd === true ? undefined : handleApprove
      }
      onCommitActionContract={
        !detailData || detailData.isEnd === true
          ? undefined
          : handleCommitActionContract
      }
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      isSendApproval={detailData?.isDuyet != true ? true : false}
      onSendApproval={handleSendApproval}
      isApprovePending={commissionApproveMutation.isPending}
      isEndCommissionPending={endCommissionMutation.isPending}
    />
  )

  const commistionStatusBanner = (
    <StatusTag
      color={
        detailData.isEnd
          ? "#961212"
          : getStatusColor(detailData.statusName as string)
      }
      backgroundColor={
        detailData.isEnd
          ? "#FCE4E4"
          : getStatusTextColor(detailData.statusName as string)
      }
      value={detailData.isEnd ? L("ENDED") : (detailData.statusName as string)}
    />
  )

  return (
    <CustomDrawer
      title={
        <div className="flex flex-column">
          <span className="flex gap-2 center-items">
            {L("COMMISSION_POLICY_DETAIL")} {commistionStatusBanner}
          </span>
          {detailData?.soThongBao && (
            <span className="text-small text-gray">
              {detailData.soThongBao}
            </span>
          )}
        </div>
      }
      visible={props.visible}
      onClose={handleClose}
      isEdit={false}
      isLoading={isLoading || isLoadingPhuongThucTinh || isLoadingHoaHong}
      isDrawerLoading={isLoading || isLoadingPhuongThucTinh || isLoadingHoaHong}
      updatePermission={true}
      extraAction={actionButtons}
    >
      <div>
        <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />
      </div>
    </CustomDrawer>
  )
}

export default DetailCommissionPolicyDrawer
