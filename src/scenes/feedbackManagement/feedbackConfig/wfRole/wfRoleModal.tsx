import React, { useEffect, useRef } from "react"
import { Checkbox, Modal, Form, Row, Col } from "antd"
import { L } from "../../../../lib/abpUtility"
import AppConst from "../../../../lib/appconst"
import MultiLanguageInput from "../../../../components/Inputs/MultiLanguageInput"
import { validateMessages } from "../../../../lib/validation"
import rules from "@utils/validation"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import WfRoleStore from "@stores/workflow/wfRoleStore"

const { formVerticalLayout } = AppConst

interface IProps {
  wfRoleStore: WfRoleStore
  visible: boolean
  onCancel: () => void
  onOk: () => void
  moduleId?: number
  id?: number
}

const WfRoleDetailModal: React.FC<IProps> = inject(Stores.WfRoleStore)(
  observer(({ wfRoleStore, visible, onCancel, onOk, id, moduleId }) => {
    const formRef = useRef<any>(null)
    useEffect(() => {
      if (visible) getDetailData()
    }, [visible])

    const getDetailData = async () => {
      if (!id) {
        await wfRoleStore.createWfRole()
      } else {
        await wfRoleStore.get(id)
      }
      formRef.current.setFieldsValue({
        ...wfRoleStore.detailData,
      })
    }

    const handleOk = async () => {
      await formRef.current?.validateFields().then(async (values: any) => {
        if (moduleId) {
          values.moduleIds = [moduleId]
        }
        if (!id) {
          await wfRoleStore.create(values)
        } else {
          await wfRoleStore.update({
            ...wfRoleStore.detailData,
            ...values,
          })
        }
        onOk()
        onCancel()
      })
    }

    const { isLoading } = wfRoleStore
    return (
      <Modal
        open={visible}
        cancelText={L("BTN_CANCEL")}
        okText={L("BTN_SAVE")}
        onCancel={onCancel}
        width={"40%"}
        onOk={handleOk}
        title={L(wfRoleStore.detailData?.name ?? "WF_DETAIL_CREATE")}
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
                label={L("WF_DETAIL_ROLE_NAME")}
                name="names"
                rules={rules.multilanguageRequired}
              >
                <MultiLanguageInput />
              </Form.Item>
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isDefault" valuePropName="checked">
                <Checkbox>{L("WF_ROLE_IS_DEFAULT")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isActive" valuePropName="checked">
                <Checkbox>{L("WF_ROLE_IS_ACTIVE")} </Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)
export default withRouter(WfRoleDetailModal)
