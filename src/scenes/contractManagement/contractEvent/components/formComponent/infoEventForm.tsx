import React from "react"
import { Card, Col, Row } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import { ContractEventTypeEnum, getOptionsFromEnum } from "@lib/enum"
import FormSelect from "@components/FormItem/FormSelect"
type Props = {
  extraForm?: any
  disabled?: boolean
}
const contractEventTypeOption = getOptionsFromEnum(
  ContractEventTypeEnum,
  "CONTRACT_EVENT_CODE"
)
const InfoEventForm = ({ extraForm = <></>, disabled, ...props }: Props) => {
  return (
    <>
      <Card className="card-detail">
        <Row gutter={[16, 0]}>
          {/* 1 */}
          <Col sm={{ span: 8 }}>
            <FormSelect
              label={L("CONTRACT_EVENT_EVENT_TYPE")}
              name={"type"}
              options={contractEventTypeOption}
              disabled
            />
          </Col>
          <Col sm={{ span: 16 }} />
          <Col sm={{ span: 8 }}>
            <FormDatePicker
              label={L("CONTRACT_EVENT_TRANSFER_DATE")}
              name="transferDate"
              rule={rules.required}
              disabled={disabled}
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormDatePicker
              label={L("CONTRACT_EVENT_ENTRY_DATE")}
              name="eventDate"
              rule={rules.required}
              disabled={disabled}
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormInput
              label={L("CONTRACT_EVENT_LOT_NUMBER")}
              name={"lot"}
              rules={[...rules.normalText, ...rules.required]}
              disabled={disabled}
            />
          </Col>
          {extraForm}
        </Row>
      </Card>
    </>
  )
}

export default withRouter(InfoEventForm)
