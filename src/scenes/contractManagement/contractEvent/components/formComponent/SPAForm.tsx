import React from "react"
import { Col } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormDatePicker from "@components/FormItem/FormDatePicker"
type Props = {}

const SPAForm = ({ ...props }: Props) => {
  return (
    <>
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
  )
}

export default withRouter(SPAForm)
