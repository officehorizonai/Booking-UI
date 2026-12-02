import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import { notifySuccess } from "@lib/helper"
import { validateMessages } from "@lib/validation"
import { Collapse, Form } from "antd"
import dayjs from "dayjs"
import React, { useEffect, useRef, useState } from "react"
import {
  getApiServicesAppCommissionRequestGetAllContracts,
  getApiServicesAppCommissionRequestGetById,
  postApiServicesAppCommissionRequestLoadContractsForAdd,
  usePostApiServicesAppCommissionRequestCreate,
  usePutApiServicesAppCommissionRequestUpdate,
} from "src/api/commission-request/commission-request"
import {
  getApiServicesAppCommissionGetAgents,
  useGetApiServicesAppCommissionGetAgents,
} from "src/api/commission/commission"
import {
  SDJCRMApplicationCommissionCommissionResponseDto,
  SDJCRMApplicationCommissionRequestFindContractResponseDto,
} from "src/api/model"
import CreateRequestModalContractList from "./createRequestModal.contractList"
import CreateRequestModalInfo from "./createRequestModal.info"

type Props = {
  requestId?: number
  visible: boolean
  initPolicy?: SDJCRMApplicationCommissionCommissionResponseDto
  onCancel: () => void
  onOk: () => void
  initAgentId?: number
  initContractIds?: number[]
}

const panelKeys = {
  info: "REQUEST_INFO",
  contractList: "REQUEST_CONTRACT_LIST",
}

const CreateRequestModal: React.FC<Props> = ({
  requestId,
  visible,
  initPolicy,
  onCancel,
  onOk,
  initAgentId,
  initContractIds,
}) => {
  const [form] = Form.useForm()
  const formRef = useRef<any>(null)
  const [initData, setInitData] = useState<any>(null)
  const [isFormReady, setIsFormReady] = useState(false)

  const { data: agentData } = useGetApiServicesAppCommissionGetAgents({
    query: {
      select: (data) => data?.result || [],
    },
  })

  const [selectedPolicy, setSelectedPolicy] =
    useState<SDJCRMApplicationCommissionCommissionResponseDto | null>(
      initData ?? null
    )

  const [contractData, setContractData] = useState<
    SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  >([])

  const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
    panelKeys.info,
    panelKeys.contractList,
  ])

  const [agentCodeSAP, setAgentCodeSAP] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const agentId = Form.useWatch("agentId", form)
  const commissionId = Form.useWatch("commissionId", form)

  const initEditData = async () => {
    const initData = await Promise.all([
      getApiServicesAppCommissionRequestGetById({
        Id: requestId,
      }),
      getApiServicesAppCommissionGetAgents(),
      getApiServicesAppCommissionRequestGetAllContracts({
        requestId: requestId,
      }),
    ])

    const requestData = initData[0]
    const agentData = initData[1]
    const allContractsData = initData[2]

    if (requestData?.result) {
      const request = requestData.result

      const initData: any = {
        code: request.code,
        name: request.name,
        codeSAP: request.codeSAP,
        rateVAT: request.rateVAT,
        commissionId: request.commissionId,
        contractBrokerageNumber: request.contractBrokerageNumber,
        contractDateFrom: request.contractDateFrom
          ? dayjs(request.contractDateFrom)
          : null,
        contractDateTo: request.contractDateTo
          ? dayjs(request.contractDateTo)
          : null,
        wbS1: request.wbS1,
        rateWBS1: request.rateWBS1,
        wbS2: request.wbS2,
        rateWBS2: request.rateWBS2,
        wbS3: request.wbS3,
        rateWBS3: request.rateWBS3,
        description: request.description,
        agentId: undefined,
      }

      // Set agentId by finding the agent with matching agentCodeSAP
      if (request.agentCodeSAP && agentData?.result) {
        const agent = agentData.result.find(
          (a) => a.maSAP === request.agentCodeSAP
        )
        if (agent) {
          initData.agentId = agent.id
        }
      }

      setSelectedPolicy({
        id: request.commissionId || undefined,
        tenChuongTrinh: request.commissionName,
      })

      initData.tempCommissionName = request.commissionName
      setInitData(initData)
      setContractData(allContractsData?.result || [])
    }

    setIsFormReady(true)
  }

  useEffect(() => {
    if (visible && requestId) {
      initEditData()
    } else if (visible) {
      setContractData([])
      form.resetFields()

      if (initPolicy) {
        setSelectedPolicy(initPolicy)
        setInitData({
          commissionId: initPolicy.id,
          tempCommissionName: initPolicy.tenChuongTrinh,
          rateVAT: 10,
          rateWBS1: 100,
        })
      } else {
        setInitData(null)
      }

      setActiveKeyCollapse([panelKeys.info, panelKeys.contractList])
      setIsFormReady(true)
    }

    return () => {
      setIsFormReady(false)
    }
  }, [requestId])

  useEffect(() => {
    if (agentId) {
      const selectedAgent = agentData?.find((agent) => agent.id === agentId)
      setAgentCodeSAP(selectedAgent?.maSAP || null)
    } else {
      setAgentCodeSAP(null)
    }
  }, [agentId, agentData])

  useEffect(() => {
    if (initContractIds && !requestId && initAgentId && initPolicy?.id) {
      postApiServicesAppCommissionRequestLoadContractsForAdd({
        agentId: initAgentId || 0,
        commissionId: initPolicy?.id || 0,
        contractIds: initContractIds,
        requestId: 0,
      }).then((response) => {
        if (response?.result) {
          setContractData(response.result)
        }
      })
    }
  }, [initContractIds, requestId, initAgentId, initPolicy])

  const createRequestMutation = usePostApiServicesAppCommissionRequestCreate()
  const updateRequestMutation = usePutApiServicesAppCommissionRequestUpdate()

  const onCollapChange = (value) => {
    setActiveKeyCollapse(value)
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      const values = await form.validateFields()
      const response = requestId
        ? await updateRequestMutation.mutateAsync({
            data: {
              ...values,
              id: requestId!,
              agentCodeSAP: agentCodeSAP,
              contractDateFrom: values.contractDateFrom
                ? values.contractDateFrom.startOf("day").toISOString()
                : null,
              contractDateTo: values.contractDateTo
                ? values.contractDateTo.startOf("day").toISOString()
                : null,
              commissionRequestDetails: contractData,
              tempCommissionName: undefined,
            },
          })
        : await createRequestMutation.mutateAsync({
            data: {
              ...values,
              agentCodeSAP: agentCodeSAP,
              contractDateFrom: values.contractDateFrom
                ? values.contractDateFrom.startOf("day").toISOString()
                : null,
              contractDateTo: values.contractDateTo
                ? values.contractDateTo.startOf("day").toISOString()
                : null,
              commissionRequestDetails: contractData,
              tempCommissionName: undefined,
            },
          })

      notifySuccess(
        requestId ? L("EDIT_REQUEST") : L("CREATE_NEW_REQUEST"),
        response?.result
          ? response.result
          : requestId
          ? L("UPDATE_REQUEST")
          : L("CREATE_NEW_REQUEST")
      )

      await onOk()
      form.resetFields()
    } catch (error) {
      console.error("Validation failed:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    form.resetFields()
    onCancel()
  }

  return (
    <CustomDrawer
      title={requestId ? L("EDIT_REQUEST") : L("CREATE_NEW_REQUEST")}
      visible={visible}
      onCreate={() => handleSave()}
      onClose={handleClose}
      isEdit={true}
      isLoading={isSaving}
      isDrawerLoading={!isFormReady}
    >
      <div className="pd-1">
        <Form
          form={form}
          layout="vertical"
          ref={formRef}
          validateMessages={validateMessages}
          initialValues={
            requestId || initPolicy ? initData : { rateVAT: 10, rateWBS1: 100 }
          }
        >
          <Collapse
            bordered
            onChange={onCollapChange}
            activeKey={activeKeyCollapse}
          >
            <Collapse.Panel
              forceRender
              className="collapse-panel-cusstom"
              header={<strong>{L(panelKeys.info)}</strong>}
              key={panelKeys.info}
            >
              <CreateRequestModalInfo
                initPolicy={initPolicy}
                selectedPolicy={selectedPolicy}
                setSelectedPolicy={setSelectedPolicy}
                agentData={agentData || []}
                isEdit={!!requestId}
                initAgentId={initAgentId}
              />
            </Collapse.Panel>
            <Collapse.Panel
              forceRender
              className="collapse-panel-cusstom"
              header={<strong>{L(panelKeys.contractList)}</strong>}
              key={panelKeys.contractList}
            >
              <CreateRequestModalContractList
                contractData={contractData}
                setContractData={setContractData}
                agentId={agentId}
                commissionId={commissionId}
                requestId={requestId}
              />
            </Collapse.Panel>
          </Collapse>
        </Form>
      </div>
    </CustomDrawer>
  )
}

export default CreateRequestModal
