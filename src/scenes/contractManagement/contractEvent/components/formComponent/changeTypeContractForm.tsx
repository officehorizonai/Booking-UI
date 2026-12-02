import React from "react"
import { Card, Checkbox, Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import { ContractTypeEnum } from "@lib/enum"
import FormSelect from "@components/FormItem/FormSelect"
type Props = {
  disabled?: boolean
  formRef?: any
}

const ChangeTypeContractEventForm = ({
  disabled,
  formRef,
  ...props
}: Props) => {
  const isConvertToSpa = Form.useWatch("isConvertToSpa", formRef)

  return (
    <>
      <Card className="card-detail">
        <Row gutter={[16, 0]}>
          <Col sm={{ span: 24 }} className="flex gap-2 center-items">
            <Form.Item name="isConvertToSpa" valuePropName="checked">
              <Checkbox disabled={disabled}>
                {" "}
                {L("CONTRACT_EVENT_CHANGE_CONTRACT_TYPE")}
              </Checkbox>
            </Form.Item>{" "}
          </Col>
          {isConvertToSpa && (
            <>
              <Col sm={{ span: 8 }}>
                <FormSelect
                  label={L("CONTRACT_EVENT_CONTRACT_TYPE")}
                  name={"contractType"}
                  defaultValue={ContractTypeEnum.SPA}
                  options={[
                    {
                      value: ContractTypeEnum.SPA,
                      label: L("CONTRACT_EVENT_SPA_TYPE"),
                    },
                    {
                      value: ContractTypeEnum.LTL,
                      label: L("CONTRACT_EVENT_LTL_TYPE"),
                    },
                  ]}
                  disabled
                />
              </Col>
              <Col sm={{ span: 16 }} />
              <Col sm={{ span: 8 }}>
                <FormInput
                  label={L("CONTRACT_EVENT_SPA_CODE")}
                  name={"sPAcode"}
                  rules={rules.unRequired}
                />
              </Col>
              <Col sm={{ span: 8 }}>
                <FormDatePicker
                  label={L("CONTRACT_EVENT_SPA_DATE")}
                  name="sPADate"
                  rule={rules.unRequired}
                />
              </Col>
              <Col sm={{ span: 8 }}>
                <FormDatePicker
                  label={L("CONTRACT_EVENT_ACTUAL_SPA_DATE")}
                  name="actualSPADate"
                  rule={rules.required}
                />
              </Col>
            </>
          )}
        </Row>
      </Card>
    </>
  )
}

export default withRouter(ChangeTypeContractEventForm)
