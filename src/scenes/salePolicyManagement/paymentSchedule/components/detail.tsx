import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import AppConsts, { appPermissions } from "@lib/appconst"
import { Col, Collapse, Form, Row } from "antd"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import PaymentScheduleStore from "@stores/paymentSchedule/paymentScheduleStore"
import PaymentScheduleDetailTable from "./paymentScheduleDetailTable"
import SyncfusionRichText from "@components/Inputs/SyncfusionRichText"

const panelKeys = {
  config: "PAYMENT_SCHEDULE_DETAIL_PANEL_CONFIG",
  schedule: "PAYMENT_SCHEDULE_DETAIL_PANEL_SCHEDULE",
  description: "PAYMENT_SCHEDULE_DETAIL_PANEL_DESCRIPTION",
}
const { formHorizontalLayout, formVerticalLayout } = AppConsts
const { Panel } = Collapse
type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paymentScheduleStore: PaymentScheduleStore
}

const CustomerDetailModal = inject(Stores.PaymentScheduleStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [isEdit, setIsEdit] = useState(false)
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.config,
    ])
    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.paymentScheduleStore.newDetail()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.paymentScheduleStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.paymentScheduleStore.detailData,
        })
      }
    }

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }
    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.paymentScheduleStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.paymentScheduleStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.paymentScheduleStore.detailData,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.paymentScheduleStore

    return (
      <CustomDrawer
        title={L(detailData?.name ?? L("DETAIL_HEADER_PAYMENT_SCHEDULE"))}
        visible={visible}
        onCreate={
          props.id
            ? false
            : () =>
                isGranted(appPermissions.paymentSchedule.createUpdate)
                  ? handleSave()
                  : undefined
        }
        onClose={handleClose}
        onEdit={props.id ? () => setIsEdit(true) : false}
        onSave={() =>
          isGranted(appPermissions.paymentSchedule.createUpdate)
            ? handleSave(props.id)
            : undefined
        }
        isEdit={isEdit}
        updatePermission={isGranted(
          appPermissions.paymentSchedule.createUpdate
        )}
        isLoading={isLoading}
      >
        <div className="pd-1">
          <Form
            layout="horizontal"
            ref={formRef}
            validateMessages={validateMessages}
            {...formHorizontalLayout}
          >
            <Collapse
              bordered
              onChange={onCollapChange}
              activeKey={activeKeyCollapse}
            >
              <Panel
                forceRender
                className="collapse-panel-cusstom"
                header={<strong>{L(panelKeys.config)}</strong>}
                key={panelKeys.config}
              >
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 12 }}>
                    <FormInput
                      label={L("PAYMENT_SCHEDULE_DETAIL_NAME")}
                      rules={[...rules.required, ...rules.normalText]}
                      name="name"
                      disabled={!isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 12 }}>
                    <FormInput
                      label={L("PAYMENT_SCHEDULE_DETAIL_CODE")}
                      rules={[...rules.required, ...rules.sortText]}
                      name="code"
                      disabled={!isEdit}
                    />
                  </Col>
                </Row>
              </Panel>
              <Panel
                forceRender
                key={panelKeys.description}
                header={<strong>{L(panelKeys.description)}</strong>}
                className="collapse-panel-cusstom"
              >
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }}>
                    <Form.Item name={"description"} {...formVerticalLayout}>
                      <SyncfusionRichText disabled={!isEdit} />
                    </Form.Item>
                  </Col>
                </Row>
              </Panel>
              <Panel
                forceRender
                key={panelKeys.schedule}
                header={<strong>{L(panelKeys.schedule)}</strong>}
                className="collapse-panel-cusstom"
              >
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      name={"paymentScheduleDetails"}
                      {...formVerticalLayout}
                    >
                      <PaymentScheduleDetailTable disabled={!isEdit} />
                    </Form.Item>
                  </Col>
                </Row>
              </Panel>
            </Collapse>
          </Form>
        </div>
      </CustomDrawer>
    )
  })
)

export default withRouter(CustomerDetailModal)
