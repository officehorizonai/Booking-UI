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
import { AgencyUserTypeEnum, getOptionsFromEnum } from "@lib/enum"
import { validateMessages } from "@lib/validation"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Col, Form, Input, Modal, Radio, Row, Select } from "antd"
import TextArea from "antd/lib/input/TextArea"
import { inject, observer } from "mobx-react"
import { useEffect, useRef, useState } from "react"

const listAgencyUserTypeEnum = getOptionsFromEnum(
  AgencyUserTypeEnum,
  "AGENCY_USER_TYPE"
)

interface IProps {
  id: number
  open: boolean
  onClose: () => void
  userPhone: string | undefined
  onRefresh: () => void
  onChangeFile: (files?) => void
  tradingFloorStore: TradingFloorStore
}

const confirm = Modal.confirm
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

const UserDetailModal = inject(Stores.TradingFloorStore)(
  observer((props: IProps) => {
    const formRef = useRef<any>(null)
    const [blockEdit, setBlockEdit] = useState(true)

    useEffect(() => {
      if (props.open) {
        setBlockEdit(true)
        getInfoUser(props.userPhone)
        getListAgencyMaster()
      }
    }, [props.open])

    const getInfoUser = async (userPhone: string | undefined) => {
      if (userPhone) {
        await props.tradingFloorStore.getExistPhone(userPhone)
        setBlockEdit(false)
      } else {
        setBlockEdit(true)
        await props.tradingFloorStore.initUser()
        formRef.current?.resetFields()
      }
      formRef.current?.setFieldsValue({
        ...props.tradingFloorStore.userExistsByPhone,
        agencyMasterId: props.id,
      })
    }

    const handleSaveUser = async () => {
      const formValues = await formRef.current?.validateFields()
      await props.tradingFloorStore.assignUser({
        ...props.tradingFloorStore.userExistsByPhone,
        ...formValues,
        userId: props.tradingFloorStore.userExistsByPhone?.id,
        roleNames: [],
        userToOrganizationUnit: [],
        projectIds: [],
      })
      props.onClose()
      props.onRefresh()
    }

    const checkPhone = async () => {
      const formValues = await formRef.current?.validateFields(["phoneNumber"])

      await props.tradingFloorStore.getExistPhone(formValues.phoneNumber)

      if (props.tradingFloorStore.userExistsByPhone?.id !== undefined) {
        confirm({
          title: LNotification("ALLOW_EDIT_USER_NOTE"),
          content: LNotification("ALLOW_EDIT_USER_NOTE_CONTENT"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk() {
            setBlockEdit(false)
            formRef.current?.setFieldsValue({
              agencyMasterId: props.id,
              ...props.tradingFloorStore.userExistsByPhone,
            })
          },
          onCancel() {
            setBlockEdit(true)
          },
        })
      } else {
        confirm({
          title: LNotification("ALLOW_ADD_NEW_USER_NOTE"),
          content: LNotification("ALLOW_ADD_NEW_USER_NOTE_CONTENT"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk() {
            setBlockEdit(false)
          },
          onCancel() {
            setBlockEdit(true)
          },
        })
      }
    }

    const getListAgencyMaster = async () => {
      await props.tradingFloorStore.getListAgencyMaster()
    }

    return (
      <Modal
        style={{ top: 8, height: "90vh" }}
        width={"70%"}
        title={L("ASSIGN_USER")}
        open={props.open}
        onCancel={props.onClose}
        footer={[
          <Button key="back" onClick={props.onClose}>
            {L("BTN_CLOSE")}
          </Button>,
          <Button type="primary" onClick={handleSaveUser}>
            {L("OK")}
          </Button>,
        ]}
      >
        <Form
          layout="horizontal"
          ref={formRef}
          validateMessages={validateMessages}
          {...formHorizontalLayout}
        >
          <Row gutter={[8, 0]}>
            <Col sm={{ span: 12 }}>
              <Form.Item
                label={L("TRADINGFLOOR_USER_PHONE")}
                name="phoneNumber"
                rules={[...rules.required, ...rules.phoneNumber]}
              >
                <Input.Search
                  placeholder={L("TRADINGFLOOR_USER_PHONE")}
                  onSearch={() => checkPhone()}
                  disabled={
                    props.tradingFloorStore.userExistsByPhone?.id !== 0 &&
                    !blockEdit
                  }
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
                  {
                    pattern: /^[a-z0-9]+$/,
                    message: L("RULE_USER_NAME"),
                  },
                ]}
              >
                <Input
                  placeholder={L("STAFF_USER_NAME")}
                  disabled={blockEdit}
                />
              </Form.Item>
            </Col>
            <Col sm={{ span: 12 }}>
              <FormInput
                label={L("CUSTOMER_DETAIL_FULL_NAME")}
                rules={[...rules.required, ...rules.normalText]}
                name="displayName"
                disabled={blockEdit}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <Form.Item label={L("STAFF_GENDER")} name={"gender"}>
                <Select disabled={blockEdit} style={{ width: "100%" }}>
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
                rules={[...rules.required]}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormInput
                label={L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}
                name="emailAddress"
                disabled={blockEdit}
                rules={[...rules.emailAddress, ...rules.required]}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormInput
                label={L("CUSTOMER_DETAIL_POSITION")}
                name="titleName"
                disabled={blockEdit}
                rules={[...rules.sortText, ...rules.required]}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormSelect
                disabled={props.id !== 0 || blockEdit}
                label={L("TRADINGFLOOR_USER_TRADINGFLOOR")}
                name="agencyMasterId"
                rule={rules.required}
                options={props.tradingFloorStore?.listAgencyMaster}
              />
            </Col>
            <Col sm={{ span: 24 }}>
              <FormInput
                label={L("CUSTOMER_DETAIL_ADDRESS")}
                name="address"
                disabled={blockEdit}
                rules={rules.required}
                {...formHorizontalLayout24}
              />
            </Col>
            {!props.tradingFloorStore?.userExistsByPhone?.id && (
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
                  <Input.Password disabled={blockEdit} />
                </Form.Item>
              </Col>
            )}
            <Col sm={{ span: 12 }}>
              <Form.Item
                label={L("AGENTCY_USER_TYPE")}
                name="type"
                rules={rules.required}
                {...formHorizontalLayout24}
              >
                <Radio.Group
                  disabled={blockEdit}
                  buttonStyle="solid"
                  style={{ display: "flex" }}
                >
                  {listAgencyUserTypeEnum.map((i) => {
                    return (
                      <Radio key={`role-${i.id}`} value={i.id}>
                        {L(i.label)}
                      </Radio>
                    )
                  })}
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12 }}>
              <FormSwitchAddLabel
                label={L("STAFF_DETAIL_ISDEFAULT_LIVING")}
                name="isDefaultOnLiving"
                {...formHorizontalLayout24}
              />
            </Col>

            {props.userPhone && (
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("CUSTOMER_DETAIL_AVATAR")}
                  name="avatar"
                  {...formHorizontalLayout24}
                >
                  <ImageUpload
                    parentId={
                      props.tradingFloorStore.userExistsByPhone?.uniqueId
                    }
                    maxFile={1}
                    changeFile={props.onChangeFile}
                    acceptedFileTypes={fileTypeGroup.images}
                    moduleName={moduleNames.customerAvatar}
                  />
                </Form.Item>
              </Col>
            )}

            <Col sm={{ span: 24 }}>
              <Form.Item
                label={L("CUSTOMER_DETAIL_NOTE")}
                name="note"
                rules={rules.longText}
                {...formHorizontalLayout24}
              >
                <TextArea disabled={blockEdit} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)

export default withRouter(UserDetailModal)
