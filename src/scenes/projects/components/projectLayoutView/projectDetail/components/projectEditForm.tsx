import React, { useEffect } from "react"
import _ from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import { Card, Col, Form, InputNumber, Row } from "antd"
import ImageUpload from "@components/FileUpload/ImageUpload"
import AppConsts, { fileTypeGroup } from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import FormTextArea from "@components/FormItem/FormTextArea"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormSelect from "@components/FormItem/FormSelect"
import FormNumber from "@components/FormItem/FormNumber"
import AppDataStore from "@stores/appDataStore"
const { formVerticalLayout } = AppConsts
type IProps = {
  projectId: any
  projectMasterStore: ProjectMasterStore
  appDataStore: AppDataStore
  formRef?: any
  detailData?: any
  changeFile?: (files?) => void
}

const ProjectEditForm = inject(
  Stores.ProjectMasterStore,
  Stores.AppDataStore
)(
  observer(
    ({
      projectMasterStore,
      projectId,
      formRef,
      detailData,
      changeFile,
      ...props
    }: IProps) => {
      useEffect(() => {}, [])
      const {
        appDataStore: { projectFacilities, propertyTypes },
      } = props

      return (
        <div className="flex column gap-4">
          <Form
            layout="vertical"
            ref={formRef}
            validateMessages={validateMessages}
            {...formVerticalLayout}
          >
            <Card>
              <Row gutter={[8, 0]}>
                <Col span={24} style={{ marginBottom: 10 }}>
                  <ImageUpload
                    parentId={detailData?.uniqueId}
                    maxFile={5}
                    changeFile={changeFile}
                    acceptedFileTypes={fileTypeGroup.images}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_ID")}
                    name={"id"}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_TOWN_SHIP")}
                    name={"townshipId"}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_TYPE")}
                    name={"type"}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_NAME")}
                    name={"projectName"}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_CODE")}
                    name={"projectCode"}
                    rules={[...rules.required, ...rules.sortText]}
                  />
                </Col>
                <Col span={12} />
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_SORT_NAME")}
                    name={"shortName"}
                    rules={[...rules.required, ...rules.sortText]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_NAME_EN")}
                    name={"projectNameEn"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_WEBSITE")}
                    name={"website"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>

                <Col span={6}>
                  <FormInput
                    label={L("PROJECT_DETAIL_GOOGLE_MAP")}
                    name={"longitude"}
                    placeholder={""}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={6}>
                  <FormInput
                    label={"  "}
                    name={"latitude"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={24}>
                  <FormTextArea
                    label={L("PROJECT_DETAIL_DESCRIPTION")}
                    name={"description"}
                  />
                </Col>
                <Col span={24}>
                  <FormSelect
                    label={L("PROJECT_DETAIL_UNIT_TYPES")}
                    name={"projectPropertyTypeIds"}
                    selectProps={{ mode: "multiple" }}
                    options={propertyTypes}
                  />
                </Col>
                <Col span={24}>
                  <FormCheckbox
                    label={L("PROJECT_DETAIL_IS_OPEN_SALES")}
                    name={"isOpenSales"}
                  />
                </Col>
              </Row>
            </Card>
            <Card>
              <Row gutter={[8, 0]}>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_HOTLINE")}
                    name={"hotline"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_CUSTOMER_SERVICE")}
                    name={"customerService"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_FIRST_EMAIL")}
                    name={"firstEmailAddress"}
                    rules={[...rules.unRequired, ...rules.emailAddress]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_SECOND_EMAIL")}
                    name={"secondEmailAddress"}
                    rules={[...rules.unRequired, ...rules.emailAddress]}
                  />
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={L("PROJECT_DETAIL_PUBLISH_YEAR")}
                    {...formVerticalLayout}
                    name="publishYear"
                  >
                    <InputNumber className="full-width" min={0} max={9999} />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_EXPECTED_COMPLETION_DATE")}
                    name={"expectedCompletionDate"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("PROJECT_DETAIL_TOTAL_AREA")}
                    name={"totalArea"}
                    rule={[...rules.unRequired]}
                  />
                </Col>

                <Col span={12}>
                  <FormNumber
                    label={L("PROJECT_DETAIL_TOTAL_UNITS")}
                    name={"totalUnits"}
                    rule={[...rules.unRequired]}
                  />
                </Col>

                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_ADDRESS_VI")}
                    name={"addressVi"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_ADDRESS_EN")}
                    name={"addressEn"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>

                <Col span={24}>
                  <FormSelect
                    label={L("PROJECT_DETAIL_PROJECT_FACILITY")}
                    name={"projectFacilityIds"}
                    options={projectFacilities}
                    selectProps={{ mode: "multiple" }}
                  />
                </Col>
              </Row>
            </Card>{" "}
          </Form>
        </div>
      )
    }
  )
)
export default withRouter(ProjectEditForm)
