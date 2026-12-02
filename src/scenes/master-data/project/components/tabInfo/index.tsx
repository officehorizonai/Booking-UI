import React from "react"

import { Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"

import AppConsts, { fileTypeGroup } from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import ImageUpload from "@components/FileUpload/ImageUpload"
import rules from "@utils/validation"

const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  detailData: any
  changeFile: (files?) => void
}

const ContactDetail = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const formRef = props.formRef

    const {
      appDataStore: { townships, projectFacilities },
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
              label={L("PROJECT_DETAIL_CODE")}
              rules={[...rules.required, ...rules.sortText]}
              name="projectCode"
              disabled={!props.isEdit}
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("TOWNSHIP_DETAIL_SAP_CODE")}
              name="maSAP"
              rules={[...rules.normalText]}
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("PROJECT_DETAIL_NAME")}
              rules={[...rules.required, ...rules.normalText]}
              name="projectName"
              disabled={!props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12 }}>
            <FormSelect
              options={townships}
              disabled={!props.isEdit}
              label={L("PROJECT_DETAIL_TOWNSHIP")}
              name={"townshipId"}
            />
          </Col>
          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("PROJECT_DETAIL_SORT_NAME")}
              name="shortName"
              rules={[...rules.required, ...rules.sortText]}
              disabled={!props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("PROJECT_DETAIL_ADDRESS_VI")}
              name="addressVi"
              disabled={!props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12 }}>
            <FormInput
              label={L("PROJECT_DETAIL_ADDRESS_EN")}
              name="addressEn"
              disabled={!props.isEdit}
            />
          </Col>
          <Col sm={{ span: 24 }}>
            <FormSelect
              options={projectFacilities}
              disabled={!props.isEdit}
              selectProps={{ mode: "multiple" }}
              label={L("PROJECT_DETAIL_FACILITY")}
              name={"projectFacilityIds"}
              {...formHorizontalLayout24}
            />
          </Col>
          <Col span={12} offset={4}>
            <ImageUpload
              parentId={props.detailData?.uniqueId}
              maxFile={1}
              disabled={!props.isEdit}
              changeFile={props.changeFile}
              acceptedFileTypes={fileTypeGroup.images}
            />
          </Col>
        </Row>
      </Form>
    )
  })
)

export default withRouter(ContactDetail)
