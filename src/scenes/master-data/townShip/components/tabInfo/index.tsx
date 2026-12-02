import React, { useEffect } from "react"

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

const TownShipDetail = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const formRef = props.formRef
    useEffect(() => {
      if (props.visible) {
        initData()
      }
    }, [props.visible])

    const initData = () => {}

    const {} = props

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
              label={L("TOWNSHIP_DETAIL_CODE")}
              name="code"
              rules={[...rules.required, ...rules.sortText]}
              disabled={!props.isEdit}
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("TOWNSHIP_DETAIL_NAME")}
              name="name"
              rules={[...rules.required, ...rules.normalText]}
              disabled={!props.isEdit}
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormNumber
              label={L("TOWNSHIP_DETAIL_SIZE")}
              name="size"
              disabled={!props.isEdit}
            />
          </Col>
        </Row>
      </Form>
    )
  })
)

export default withRouter(TownShipDetail)
