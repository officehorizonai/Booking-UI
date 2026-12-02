import ImageUpload from "@components/FileUpload/ImageUpload"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import FormSwitchAddLabel from "@components/FormItem/FormSwitchAddLabel"
import withRouter from "@components/Layout/Router/withRouter"
import { L, LNotification } from "@lib/abpUtility"
import AppConsts, {
  GENDERS_STAFF,
  fileTypeGroup,
  moduleNames,
} from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import AppDataStore from "@stores/appDataStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Col, Collapse, Form, Input, Modal, Row, Select } from "antd"
import TextArea from "antd/lib/input/TextArea"
import { inject, observer } from "mobx-react"
import React, { useState } from "react"

interface IActivityProps {
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  tabActiveKey: string
  detailData: any
  appDataStore: AppDataStore
  floorStaffStore: FloorStaffStore
  onChangeFile: (files?) => void
}

const confirm = Modal.confirm
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

const TabInfo: React.FC<IActivityProps> = inject(Stores.FloorStaffStore)(
  observer((props: IActivityProps) => {
    const formRef = props.formRef
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([1])

    const onCollapseChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const checkPhone = async () => {
      const formValues = await formRef.current?.validateFields(["phoneNumber"])
      const dataTemp = formValues
      const response = await props.floorStaffStore.getExistPhone(
        formValues.phoneNumber
      )

      if (response?.items?.length > 0) {
        confirm({
          title: LNotification("ALLOW_EDIT_USER_NOTE"),
          content: LNotification("ALLOW_EDIT_USER_NOTE_CONTENT"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk() {
            formRef.current?.setFieldsValue({
              ...props.floorStaffStore.userExistsByPhone?.items[0],
            })
          },
        })
      } else {
        confirm({
          title: LNotification("ALLOW_ADD_NEW_USER_NOTE"),
          content: LNotification("ALLOW_ADD_NEW_USER_NOTE_CONTENT"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk() {
            formRef.current?.resetFields()
            formRef.current?.setFieldsValue({
              phoneNumber: dataTemp?.phoneNumber,
            })
          },
        })
      }
    }

    return (
      <Form
        layout="horizontal"
        ref={formRef}
        validateMessages={validateMessages}
        {...formHorizontalLayout}
      >
        <Collapse
          bordered
          onChange={onCollapseChange}
          activeKey={activeKeyCollapse}
        >
          <Collapse.Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L("INQUIRY_DETAIL_PANEL_STAFF_INFO")}</strong>}
            key={1}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <Form.Item
                  label={L("TRADINGFLOOR_USER_PHONE")}
                  name="phoneNumber"
                  rules={[...rules.required, ...rules.phoneNumber]}
                  // {...formHorizontalLayout24}
                >
                  <Input.Search
                    placeholder={L("TRADINGFLOOR_USER_PHONE")}
                    onSearch={() => checkPhone()}
                    disabled={!props.isEdit}
                  />
                </Form.Item>
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <Form.Item
                  label={L("STAFF_USER_NAME")}
                  name="userName"
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={L("STAFF_USER_NAME")}
                    disabled={!props.isEdit}
                  />
                </Form.Item>
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_FULL_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="displayName"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <Form.Item label={L("CUSTOMER_DETAIL_GENDER")} name={"gender"}>
                  <Select
                    placeholder={L("CUSTOMER_DETAIL_GENDER")}
                    disabled={!props.isEdit}
                    style={{ width: "100%" }}
                  >
                    {GENDERS_STAFF.map((gender: any, index) => (
                      <Select.Option key={index} value={gender.value}>
                        {L(gender.label)}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_PHONE_NUMBER")}
                  name="phoneNumber"
                  disabled={true}
                  onBlur
                  rules={[...rules.required, ...rules.phoneNumber]}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}
                  name="emailAddress"
                  disabled={!props.isEdit}
                  rules={[...rules.emailAddress, ...rules.required]}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_POSITION")}
                  name="titleName"
                  disabled={!props.isEdit}
                  rules={[...rules.sortText, ...rules.required]}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  disabled={!props.isEdit}
                  label={L("TRADINGFLOOR_USER_TRADINGFLOOR")}
                  name="agencyMasterId"
                  rule={rules.required}
                  options={props.floorStaffStore.listFloor}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_ADDRESS")}
                  name="address"
                  disabled={!props.isEdit}
                  rules={rules.required}
                  {...formHorizontalLayout24}
                />
              </Col>
              {!props.id && (
                <Col sm={{ span: 12 }}>
                  <Form.Item
                    label={L("CUSTOMER_DETAIL_PASSWORD")}
                    rules={[
                      ...rules.required,
                      ...rules.normalText,
                      ...rules.passCheck,
                    ]}
                    name="password"
                  >
                    <Input.Password />
                  </Form.Item>
                </Col>
              )}

              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("CUSTOMER_DETAIL_AVATAR")}
                  name="avatar"
                  {...formHorizontalLayout24}
                >
                  <ImageUpload
                    parentId={props.detailData?.uniqueId}
                    maxFile={1}
                    disabled={!props.isEdit}
                    changeFile={props.onChangeFile}
                    acceptedFileTypes={fileTypeGroup.images}
                    moduleName={moduleNames.customerAvatar}
                  />
                </Form.Item>
              </Col>

              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("CUSTOMER_DETAIL_NOTE")}
                  name="note"
                  rules={rules.longText}
                  {...formHorizontalLayout24}
                >
                  <TextArea disabled={!props.isEdit} />
                </Form.Item>
              </Col>
              <Col sm={{ span: 24 }}>
                <FormSwitchAddLabel
                  label={L("STAFF_DETAIL_ISDEFAULT_LIVING")}
                  name="isDefaultOnLiving"
                  disabled={!props.isEdit}
                  {...formHorizontalLayout24}
                />
              </Col>
            </Row>
          </Collapse.Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(TabInfo)
