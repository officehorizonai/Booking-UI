import React from "react"
import { Card, Col, Form, Row } from "antd"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import ContractInfoForm from "../formComponent/contractInfoForm"
import InfoEventForm from "../formComponent/infoEventForm"
import SPAForm from "../formComponent/SPAForm"
import { L } from "@lib/abpUtility"
import TextArea from "antd/lib/input/TextArea"
type Props = {
  beforeUploadFile?: (files) => void
  parentId: any
  contractDetail?: any
  disabled?: boolean
}

const DA2SPAForm = ({
  contractDetail,
  parentId,
  disabled,
  beforeUploadFile,
  ...props
}: Props) => {
  return (
    <>
      <Row gutter={[16, 8]}>
        <Col sm={{ span: 24 }}>
          <ContractInfoForm contractDetail={contractDetail} />
        </Col>
        <Col sm={{ span: 24 }}>
          <InfoEventForm disabled={disabled} extraForm={<SPAForm />} />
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
              maxSize={5}
              disabled={disabled}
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

export default withRouter(DA2SPAForm)
