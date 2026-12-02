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
import WfPriorityStore from "@stores/workflow/wfPriorityStore"

const { formVerticalLayout } = AppConst

interface IProps {
  wfPriorityStore: WfPriorityStore
  visible: boolean
  onCancel: () => void
  onOk: () => void
  id?: number
}

const WfPrioryDetailModal: React.FC<IProps> = inject(Stores.WfPriorityStore)(
  observer(({ wfPriorityStore, visible, onCancel, onOk, id }) => {
    const formRef = useRef<any>(null)
    useEffect(() => {
      if (visible) getDetailData()
    }, [visible])

    const getDetailData = async () => {
      if (!id) {
        await wfPriorityStore.createWfPriority()
      } else {
        await wfPriorityStore.get(id)
      }
      formRef.current.setFieldsValue({
        ...wfPriorityStore.detailData,
      })
    }
    const handleOk = async () => {
      await formRef.current?.validateFields().then(async (values: any) => {
        if (!id) {
          await wfPriorityStore.create(values)
        } else {
          await wfPriorityStore.update({
            ...wfPriorityStore.detailData,
            ...values,
          })
        }
        onCancel()
        onOk()
      })
    }

    const { isLoading } = wfPriorityStore
    return (
      <Modal
        open={visible}
        cancelText={L("BTN_CANCEL")}
        okText={L("BTN_SAVE")}
        onCancel={onCancel}
        width={"40%"}
        onOk={handleOk}
        title={L(wfPriorityStore.detailData?.name ?? "WF_DETAIL_CREATE")}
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
                label={L("WF_DETAIL_PRIORITY_NAME")}
                name="names"
                rules={rules.multilanguageRequired}
              >
                <MultiLanguageInput />
              </Form.Item>
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isDefault" valuePropName="checked">
                <Checkbox>{L("WF_PRIORITY_IS_DEFAULT")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isActive" valuePropName="checked">
                <Checkbox>{L("WF_PRIORITY_IS_ACTIVE")} </Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)
export default withRouter(WfPrioryDetailModal)
