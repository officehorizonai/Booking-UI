import React from "react"
import { Col } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormDatePicker from "@components/FormItem/FormDatePicker"
type Props = {}

const LTLForm = ({ ...props }: Props) => {
  return (
    <>
      <Col sm={{ span: 8 }}>
        <FormInput
          label={L("CONTRACT_EVENT_LTL_CODE")}
          name={"lTLcode"}
          rules={rules.unRequired}
        />
      </Col>
      <Col sm={{ span: 8 }}>
        <FormDatePicker
          label={L("CONTRACT_EVENT_LTL_DATE")}
          name="lTLDate"
          rule={rules.unRequired}
        />
      </Col>
      <Col sm={{ span: 8 }}>
        <FormDatePicker
          label={L("CONTRACT_EVENT_ACTUAL_LTL_DATE")}
          name="actualLTLDate"
          rule={rules.required}
        />
      </Col>
    </>
  )
}

export default withRouter(LTLForm)
