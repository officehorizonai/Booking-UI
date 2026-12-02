import React, { useEffect } from "react"

import { Card, Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"

import AppConsts, { fileTypeGroup } from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import FormInput from "@components/FormItem/FormInput"
import TextArea from "antd/es/input/TextArea"
import ImageUpload from "@components/FileUpload/ImageUpload"
import rules from "@utils/validation"

const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
  changeFile: (files?) => void
}

const UnitDesignDetail = inject(Stores.AppDataStore)(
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
      <Card>
        <Form
          layout="horizontal"
          ref={formRef}
          validateMessages={validateMessages}
          {...formHorizontalLayout}
        >
          <Row gutter={[8, 0]}>
            <Col sm={{ span: 12 }}>
              <FormInput
                label={L("UNIT_DESIGN_DETAIL_NAME")}
                name="name"
                rules={[...rules.required, ...rules.normalText]}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormInput
                label={L("UNIT_DESIGN_DETAIL_CODE")}
                rules={[...rules.required, ...rules.sortText]}
                name="code"
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 24 }}>
              <Form.Item
                label={L("UNIT_DESIGN_DETAIL_NOTE")}
                {...formHorizontalLayout24}
                name="note"
                rules={rules.longText}
              >
                <TextArea disabled={!props.isEdit} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label={L("UNIT_DESIGN_DETAIL_IMAGE")} name="image">
                <ImageUpload
                  parentId={props.id ? props.detailData?.uniqueId : null}
                  maxFile={10}
                  disabled={!props.isEdit}
                  changeFile={props.changeFile}
                  acceptedFileTypes={fileTypeGroup.images}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>
    )
  })
)

export default withRouter(UnitDesignDetail)
