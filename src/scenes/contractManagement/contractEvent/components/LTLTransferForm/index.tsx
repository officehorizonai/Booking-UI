import React from "react"
import { Card, Col, Form, Row } from "antd"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import ContractInfoForm from "../formComponent/contractInfoForm"
import InfoEventForm from "../formComponent/infoEventForm"
import TransferCusForm from "../formComponent/transferCusForm"
import TextArea from "antd/es/input/TextArea"
import { L } from "@lib/abpUtility"
import ChangeTypeContractForm from "../formComponent/changeTypeContractForm"
import rules from "@utils/validation"
type Props = {
  beforeUploadFile?: (files) => void
  parentId: any
  contractDetail?: any
  disabled?: boolean
  formRef?: any
}

const LTLTransferForm = ({
  contractDetail,
  parentId,
  disabled,
  beforeUploadFile,
  formRef,
  ...props
}: Props) => {
  return (
    <>
      <Row gutter={[16, 8]}>
        <Col sm={{ span: 24 }}>
          <ContractInfoForm contractDetail={contractDetail} />
        </Col>
        <Col sm={{ span: 24 }}>
          <InfoEventForm disabled={disabled} />
        </Col>
        <Col sm={{ span: 24 }}>
          <ChangeTypeContractForm formRef={formRef} disabled={disabled} />
        </Col>

        <Col sm={{ span: 24 }}>
          <TransferCusForm
            disabled={disabled}
            contractDetail={contractDetail}
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <Card>
            <Form.Item
              label={L("CONTRACT_EVENT_TRANSFER_DESCRIPTION")}
              name="description"
              rules={[...rules.longText, ...rules.required]}
            >
              <TextArea rows={3} disabled={disabled} />
            </Form.Item>
          </Card>
        </Col>
        <Col sm={{ span: 24 }}>
          <Card>
            <UploadMultipleDocument
              maxFile={5}
              maxSize={5}
              totalSize={50}
              disabled={disabled}
              moduleName={"ContractEvent"}
              parentId={parentId}
              beforeUploadFile={beforeUploadFile}
            />
          </Card>
        </Col>
      </Row>
    </>
  )
}

export default withRouter(LTLTransferForm)
