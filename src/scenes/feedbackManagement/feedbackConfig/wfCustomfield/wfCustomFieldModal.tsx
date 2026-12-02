import React, { useEffect, useRef, useState } from "react"
import { Checkbox, Modal, Form, Row, Col } from "antd"
import { L } from "../../../../lib/abpUtility"
import AppConst from "../../../../lib/appconst"
import MultiLanguageInput from "../../../../components/Inputs/MultiLanguageInput"
import { validateMessages } from "../../../../lib/validation"
import rules from "@utils/validation"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import WfCustomFieldStore from "@stores/workflow/wfCustomFieldStore"
import FormSelect from "@components/FormItem/FormSelect"
import FormInput from "@components/FormItem/FormInput"
import { getOptionsFromEnum, WfFieldTypesEnum } from "@lib/enum"

const { formVerticalLayout } = AppConst
const wfFieldTypesOption = getOptionsFromEnum(WfFieldTypesEnum)

interface IProps {
  wfCustomFieldStore: WfCustomFieldStore
  moduleId?: number
  visible: boolean
  onCancel: () => void
  onOk: () => void
  id?: number
}

const WfCustomFieldDetailModal: React.FC<IProps> = inject(
  Stores.WfCustomFieldStore
)(
  observer(({ wfCustomFieldStore, visible, onCancel, onOk, id, moduleId }) => {
    const formRef = useRef<any>(null)

    useEffect(() => {
      if (visible) getDetailData()
    }, [visible])

    const getDetailData = async () => {
      if (!id) {
        await wfCustomFieldStore.createWfCustomField()
      } else {
        await wfCustomFieldStore.get(id)
      }
      formRef.current.setFieldsValue({
        ...wfCustomFieldStore.detailData,
      })
    }

    const [fieldTypeId, setFieldTypeId] = useState<any>(undefined)

    const changeFieldType = async (val) => {
      setFieldTypeId(val)
    }

    const handleOk = async () => {
      await formRef.current?.validateFields().then(async (values: any) => {
        if (moduleId) {
          values.moduleIds = [moduleId]
        }
        if (!id) {
          await wfCustomFieldStore.create(values)
        } else {
          await wfCustomFieldStore.update({
            ...wfCustomFieldStore.detailData,
            ...values,
          })
        }
        onCancel()
        onOk()
      })
    }

    const { isLoading } = wfCustomFieldStore
    return (
      <Modal
        open={visible}
        cancelText={L("BTN_CANCEL")}
        okText={L("BTN_SAVE")}
        onCancel={onCancel}
        width={"40%"}
        onOk={handleOk}
        title={L(wfCustomFieldStore.detailData?.name ?? "WF_DETAIL_CREATE")}
        confirmLoading={isLoading}
      >
        <Form
          ref={formRef}
          layout={"vertical"}
          validateMessages={validateMessages}
          size="middle"
          {...formVerticalLayout}
        >
          <Row gutter={[16, 0]}>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("WF_CUSTOM_FIELD_NAME")}
                {...formVerticalLayout}
                name="names"
                rules={rules.multilanguageRequired}
              >
                <MultiLanguageInput />
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                name="fieldType"
                label={L("WF_CUSTOM_FIELD_TYPE")}
                rule={rules.required}
                onChange={changeFieldType}
                options={wfFieldTypesOption}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                name="position"
                rules={rules.unRequired}
                label={L("WF_CUSTOM_FIELD_POSITION")}
              />
            </Col>
            {fieldTypeId !== WfFieldTypesEnum?.LIST &&
              fieldTypeId !== WfFieldTypesEnum.DATETIME && (
                <Col sm={{ span: 12, offset: 0 }}>
                  <FormInput
                    rules={rules.unRequired}
                    name="minLength"
                    label={L("WF_CUSTOM_FIELD_MIN_LENGTH")}
                  />
                </Col>
              )}
            {fieldTypeId !== WfFieldTypesEnum?.LIST &&
              fieldTypeId !== WfFieldTypesEnum.DATETIME && (
                <Col sm={{ span: 12, offset: 0 }}>
                  <FormInput
                    name="maxLength"
                    rules={rules.unRequired}
                    label={L("WF_CUSTOM_FIELD_MAX_LENGTH")}
                  />
                </Col>
              )}
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput name="regexp" label={L("WF_CUSTOM_FIELD_REGEXP")} />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                name="defaultValue"
                rules={rules.unRequired}
                label={L("WF_CUSTOM_FIELD_DEFAULT_VALUE")}
              />
            </Col>
            {fieldTypeId === WfFieldTypesEnum.LIST && (
              <Col sm={{ span: 12, offset: 0 }}>
                <FormInput
                  name="possibleValues"
                  label={L("WF_CUSTOM_FIELD_POSSIBLE_VALUE")}
                  rules={rules.required}
                />
              </Col>
            )}
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                label={""}
                {...formVerticalLayout}
                name="isRequired"
                valuePropName="checked"
              >
                <Checkbox>{L("WF_CUSTOM_FIELD_IS_REQUIRED")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                {...formVerticalLayout}
                name="isActive"
                valuePropName="checked"
              >
                <Checkbox>{L("WF_DETAIL_ACTIVE_STATUS")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("WF_CUSTOM_FIELD_DESCRIPTION")}
                {...formVerticalLayout}
                name="descriptions"
              >
                <MultiLanguageInput />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)
export default withRouter(WfCustomFieldDetailModal)
