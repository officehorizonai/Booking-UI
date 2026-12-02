import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"

import { RequestStatusEnum, ContractEventTypeEnum } from "@lib/enum"
import { Form, Modal } from "antd"
import { L } from "@lib/abpUtility"
import { LeftCircleOutlined } from "@ant-design/icons"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import ApprocalFlowButton from "@components/ApprovalFlow"
import CancelForm from "./cancelForm"
import DATransferForm from "./DATransferForm"
import DA2SPAForm from "./DA2SPAForm"
import DA2LTLForm from "./DA2LTLForm"
import SPATransferForm from "./SPATransferForm"
import LTLTransferForm from "./LTLTransferForm"
import ContractEventStore from "@stores/contract/contractEventStore"
const { formVerticalLayout } = AppConsts

type Props = {
  contractEventStore: ContractEventStore
  id: any
  contractDetail: any
  visible: boolean
  onCancel: () => void
  onOk: any
  type: ContractEventTypeEnum
}

const ContractEventModal = inject(Stores.ContractEventStore)(
  observer(({ type, visible, contractEventStore, ...props }: Props) => {
    const [formRef] = Form.useForm()
    const [files, setFiles] = useState<any>([])
    const [contractData, setContractData] = useState<any>({})
    const [formRender, setFormRender] = useState<any>(undefined)
    const [headerTitle, setHeadtitle] = useState<any>("")
    useEffect(() => {
      if (visible) {
        getDetail(props.id)
      } else {
        contractEventStore.initData()
      }
    }, [visible, props.id])

    const getDetail = async (id) => {
      if (id) {
        await contractEventStore.get(props.id)
        setContractData(contractEventStore.detailData?.contract)
      } else {
        setContractData(props.contractDetail)
      }
      const disabled = props.id ? true : false
      switch (type) {
        // DA
        case ContractEventTypeEnum.DACancel:
          setFormRender(
            <CancelForm
              disabled={disabled}
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_CANCEL_DA")
          break
        case ContractEventTypeEnum.DA2SPA:
          setFormRender(
            <DA2SPAForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_DA_TO_SPA")
          break
        case ContractEventTypeEnum.DA2LTL:
          setFormRender(
            <DA2LTLForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_DA_TO_LTL")
          break
        case ContractEventTypeEnum.DATransfer:
          setFormRender(
            <DATransferForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_DA_TRANSFER")
          break
        //  SPA
        case ContractEventTypeEnum.SPACancel:
          setFormRender(
            <CancelForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_CANCEL_SPA")
          break
        case ContractEventTypeEnum.SPATransfer:
          setFormRender(
            <SPATransferForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_SPA_TRANSFER")
          break
        //  LTL
        case ContractEventTypeEnum.LTLCancel:
          setFormRender(
            <CancelForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_CANCEL_LTL")
          break
        case ContractEventTypeEnum.LTLTransfer:
        case ContractEventTypeEnum.LTL2SPA:
          setFormRender(
            <LTLTransferForm
              beforeUploadFile={beforeUploadFile}
              contractDetail={contractData}
              disabled={disabled}
              formRef={formRef}
              parentId={contractEventStore.detailData.uniqueId}
            />
          )
          setHeadtitle("CONTRACT_EVENT_TITLE_LTL_TRANSFER")
          break

        default:
          setFormRender(<></>)
          setHeadtitle("NONE")
          break
      }

      if (id) {
        formRef.setFieldsValue(contractEventStore.detailData)
      } else {
        formRef.setFieldsValue({
          contract: props.contractDetail,
          type: type,
        })
      }
    }

    const handleSave = async (isDraft?) => {
      await formRef.validateFields().then(async (values: any) => {
        const body = {
          ...values,
          contractId:
            props.contractDetail?.id ??
            contractEventStore.detailData?.contractId,
          id: props.id,
          requestId: contractEventStore.detailData?.requestDetail?.requestId,
          isDraft: isDraft ?? false,
          type: type,
        }
        await contractEventStore.createOrUpdate(body, files)
        props.onOk()
        handleClose()
      })
    }

    const handleClose = () => {
      formRef.resetFields()
      setFiles([])
      props.onCancel()
    }
    const beforeUploadFile = (file) => {
      setFiles([...files, file])
    }

    return (
      <>
        <Modal
          wrapClassName="modal-color-header"
          title={L(headerTitle)}
          width={"95%"}
          style={{ top: 20 }}
          open={visible}
          onOk={() => handleSave()}
          onCancel={handleClose}
          okText={L("CONTRACT_EVENT_SEND_REQUEST")}
          cancelText={<LeftCircleOutlined />}
          footer={(_, { OkBtn, CancelBtn }) => (
            <div className="flex right-content gap-1">
              <CancelBtn />
              {(!props.id ||
                contractEventStore.detailData?.requestDetail?.requestStatus ===
                  RequestStatusEnum.DRAF) && (
                <>
                  <OkBtn />
                </>
              )}

              <ApprocalFlowButton
                requestDetail={contractEventStore.detailData?.requestDetail}
                notShowRequestBtn={true}
                onConfirmRequest={(isCloseModal) => {
                  props.onOk()
                  if (isCloseModal) {
                    handleClose()
                  } else {
                    getDetail(props.id)
                  }
                }}
              />
            </div>
          )}
        >
          <Form
            form={formRef}
            layout="vertical"
            validateMessages={validateMessages}
            {...formVerticalLayout}
          >
            {formRender}
          </Form>
        </Modal>
      </>
    )
  })
)

export default withRouter(ContractEventModal)
