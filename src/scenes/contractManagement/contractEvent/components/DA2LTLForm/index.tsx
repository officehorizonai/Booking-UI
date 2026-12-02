import React from "react"
import { Card, Col, Form, Row } from "antd"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import ContractInfoForm from "../formComponent/contractInfoForm"
import InfoEventForm from "../formComponent/infoEventForm"
import LTLForm from "../formComponent/LTLForm"
import { L } from "@lib/abpUtility"
import TextArea from "antd/es/input/TextArea"
type Props = {
  beforeUploadFile?: (files) => void
  parentId: any
  contractDetail?: any
  disabled?: boolean
}

const DA2LTLForm = ({
  contractDetail,
  parentId,
  beforeUploadFile,
  disabled,
  ...props
}: Props) => {
  return (
    <>
      <Row gutter={[16, 8]}>
        <Col sm={{ span: 24 }}>
          <ContractInfoForm contractDetail={contractDetail} />
        </Col>
        <Col sm={{ span: 24 }}>
          <InfoEventForm disabled={disabled} extraForm={<LTLForm />} />
        </Col>
        <Col sm={{ span: 24 }}>
          <Card>
            <Form.Item
              label={L("CONTRACT_EVENT_TRANSFER_DESCRIPTION")}
              name="description"
            >
              <TextArea rows={3} disabled={disabled} />
            </Form.Item>
          </Card>
        </Col>
        <Col sm={{ span: 24 }}>
          <Card>
            <UploadMultipleDocument
              maxFile={5}
              disabled={disabled}
              maxSize={5}
              totalSize={50}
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

export default withRouter(DA2LTLForm)
