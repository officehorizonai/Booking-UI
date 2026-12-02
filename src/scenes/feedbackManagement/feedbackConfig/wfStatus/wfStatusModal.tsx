import React, { useEffect, useRef } from "react"
import { Checkbox, Input, Modal, Form, Row, Col } from "antd"
import { L } from "../../../../lib/abpUtility"
import AppConst from "../../../../lib/appconst"
import MultiLanguageInput from "../../../../components/Inputs/MultiLanguageInput"
import { validateMessages } from "../../../../lib/validation"
import rules from "@utils/validation"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import WfStatusStore from "@stores/workflow/wfStatusStore"
import withRouter from "@components/Layout/Router/withRouter"

const { formVerticalLayout } = AppConst

interface IProps {
  wfStatusStore: WfStatusStore
  moduleId?: number

  visible: boolean
  onCancel: () => void
  onOk: () => void
  id?: number
}

const WfStatusDetailModal: React.FC<IProps> = inject(Stores.WfStatusStore)(
  observer(({ wfStatusStore, visible, onCancel, onOk, id, moduleId }) => {
    const formRef = useRef<any>(null)
    useEffect(() => {
      if (visible) getDetailData()
    }, [visible])

    const getDetailData = async () => {
      if (!id) {
        await wfStatusStore.createWfStatus()
      } else {
        await wfStatusStore.get(id)
      }
      formRef.current.setFieldsValue({
        ...wfStatusStore.detailData,
      })
    }

    const handleOk = async () => {
      await formRef.current?.validateFields().then(async (values: any) => {
        if (moduleId) {
          values.moduleIds = [moduleId]
        }
        if (!id) {
          await wfStatusStore.create(values)
        } else {
          await wfStatusStore.update({
            ...wfStatusStore.detailData,
            ...values,
          })
        }
        onCancel()
        onOk()
      })
    }

    const { isLoading } = wfStatusStore
    return (
      <Modal
        open={visible}
        cancelText={L("BTN_CANCEL")}
        okText={L("BTN_SAVE")}
        onCancel={onCancel}
        width={"40%"}
        onOk={handleOk}
        title={L(wfStatusStore.detailData?.name ?? "WF_DETAIL_CREATE")}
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
                label={L("WF_DETAIL_STATUS_NAME")}
                name="names"
                rules={rules.multilanguageRequired}
              >
                <MultiLanguageInput />
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                label={L("WF_DETAIL_STATUS_COLOR_CODE")}
                name="colorCode"
                rules={rules.required}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                label={L("WF_DETAIL_STATUS_BORDER_COLOR_CODE")}
                name="borderColorCode"
                rules={rules.required}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isDefault" valuePropName="checked">
                <Checkbox>{L("WF_DETAIL_STATUS_IS_DEFAULT")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isIssueClosed" valuePropName="checked">
                <Checkbox>{L("WF_DETAIL_STATUS_IS_CLOSED_ISSUE")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isActive" valuePropName="checked">
                <Checkbox>{L("WF_DETAIL_ACTIVE_STATUS")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isFirstResponse" valuePropName="checked">
                <Checkbox>{L("WF_DETAIL_1_ST_RESPONSE")} </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                name="isSkipEscalationNotification"
                valuePropName="checked"
              >
                <Checkbox>
                  {L("WF_DETAIL_SKIP_ESCALATION_NOTIFICATION")}{" "}
                </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                name="isAdjustEscalationCompleteTime"
                valuePropName="checked"
              >
                <Checkbox>
                  {L("WF_DETAIL_ADJUST_SLA_COMPLETION_TIME")}{" "}
                </Checkbox>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item name="isReOpened" valuePropName="checked">
                <Checkbox>{L("WF_DETAIL_STATUS_IS_REOPEN")} </Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)
export default withRouter(WfStatusDetailModal)
