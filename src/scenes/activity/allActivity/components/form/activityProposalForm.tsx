import { L } from "@lib/abpUtility"
import { Col, DatePicker, Form, Row } from "antd"
import React from "react"
import TextArea from "antd/lib/input/TextArea"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { dateTimeFormat } from "@lib/appconst"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"

interface Props {}

const ActivityProposalForm: React.FC<Props> = inject(Stores.ActivityStore)(
  observer(({}) => {
    return (
      <Row gutter={[16, 8]}>
        <Col sm={{ span: 24 }}>
          <Form.Item
            rules={[{ required: true }]}
            label={L("ACTIVITY_PROPOSAL_CREATETION_TIME")}
            name="creationAt"
          >
            <DatePicker showTime className="w-100" format={dateTimeFormat} />
          </Form.Item>
        </Col>
        <Col sm={{ span: 24 }}>
          <FormInput
            rules={[...rules.required, ...rules.normalText]}
            label={L("ACTIVITY_PROPOSAL_TILE")}
            name="title"
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <Form.Item
            rules={[...rules.required, ...rules.longText]}
            label={L("ACTIVITY_PROPOSAL_DESCRIPTION")}
            name="description"
          >
            <TextArea placeholder={L("")}></TextArea>
          </Form.Item>
        </Col>
      </Row>
    )
  })
)

export default withRouter(ActivityProposalForm)
