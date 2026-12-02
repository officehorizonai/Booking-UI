import React from "react"

import { Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"

import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"

const { formHorizontalLayout } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
}

const TowerDetail = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const formRef = props.formRef

    const {
      appDataStore: { projects },
    } = props

    return (
      <Form
        layout="horizontal"
        ref={formRef}
        validateMessages={validateMessages}
        {...formHorizontalLayout}
      >
        <Row gutter={[8, 0]}>
          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("TOWER_DETAIL_CODE")}
              rules={[...rules.required, ...rules.sortText]}
              name="code"
              disabled={!props.isEdit}
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("TOWNSHIP_DETAIL_SAP_CODE")}
              name="maSAP"
              rules={[...rules.sortText]}
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("TOWER_DETAIL_NAME")}
              rules={[...rules.required, ...rules.normalText]}
              name="name"
              disabled={!props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12 }}>
            <FormNumber
              label={L("TOWER_DETAIL_SIZE")}
              name="size"
              disabled={!props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12 }}>
            <FormSelect
              label={L("UNIT_DETAIL_PROJECT")}
              name="projectId"
              rule={rules.required}
              options={projects}
              disabled={!props.isEdit}
            />
          </Col>
        </Row>
      </Form>
    )
  })
)

export default withRouter(TowerDetail)
