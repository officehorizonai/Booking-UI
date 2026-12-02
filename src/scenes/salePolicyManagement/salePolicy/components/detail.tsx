import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import AppConsts, { appPermissions, dateTimeFormat } from "@lib/appconst"
import { Col, Collapse, Form, Row } from "antd"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import FormSelect from "@components/FormItem/FormSelect"
import TextArea from "antd/es/input/TextArea"
import SalePolicyStore from "@stores/salePolicy/salePolicyStore"
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"
import PaymentScheduleStore from "@stores/paymentSchedule/paymentScheduleStore"
import { IconCustom } from "@components/Icon"
import { formatNumber, mergeArraysById } from "@lib/helper"

import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { ReactComponent as Percent } from "@assets/icons/Percent.svg"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import AppDataStore from "@stores/appDataStore"
import LoanProgramStore from "@stores/loanProgram/loanProgramStore"
const panelKeys = {
  info: "SALE_POLICY_DETAIL_PANEL_SALE_POLICY",
  promotionProgram: "SALE_POLICY_DETAIL_PANEL_PROMOTION_PROGRAM",
  paymentSchedule: "SALE_POLICY_DETAIL_PANEL_PAYMENT_SCHEDULE",
  loanPrograms: "SALE_POLICY_DETAIL_PANEL_LOAN_PROGRAMS",
}
const { formHorizontalLayout24, formHorizontalLayout } = AppConsts
const { Panel } = Collapse
type Props = {
  id: any
  isClone: boolean
  visible: boolean
  onCancel: any
  onOk: any
  salePolicyStore: SalePolicyStore
  promotionProgramStore: PromotionProgramStore
  paymentScheduleStore: PaymentScheduleStore
  appDataStore: AppDataStore
  loanProgramStore: LoanProgramStore
}

const CustomerDetailModal = inject(
  Stores.SalePolicyStore,
  Stores.PromotionProgramStore,
  Stores.PaymentScheduleStore,
  Stores.AppDataStore,
  Stores.LoanProgramStore
)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [isEdit, setIsEdit] = useState(false)
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.info,
      panelKeys.promotionProgram,
      panelKeys.paymentSchedule,
      panelKeys.loanPrograms,
    ])
    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id && props.isClone === false ? false : true)
        setActiveKeyCollapse([
          panelKeys.info,
          panelKeys.promotionProgram,
          panelKeys.paymentSchedule,
          panelKeys.loanPrograms,
        ])
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.salePolicyStore.newDetail()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.salePolicyStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.salePolicyStore.detailData,
        })
      }
    }

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }
    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues

      // isClone == true thì bỏ id đi để tạo mới
      if (props.isClone) {
        res = { ...res }
      } else {
        if (id) {
          res = { ...res, id: id }
        }
      }

      await props.salePolicyStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.salePolicyStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.salePolicyStore.detailData,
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
    const {
      salePolicyStore: { isLoading, detailData },
      promotionProgramStore: { listPromotion },
      paymentScheduleStore: { listPaymentSchedule },
      appDataStore: { projects },
      loanProgramStore: { listProgramsForAdmin },
    } = props

    const paymentScheduleOption = mergeArraysById(
      detailData?.paymentSchedules ?? [],
      listPaymentSchedule ?? []
    )
    return (
      <CustomDrawer
        title={L(detailData?.name ?? L("DETAIL_HEADER_SALE_POLICY"))}
        visible={visible}
        onCreate={
          props.id && props.isClone == false
            ? false
            : isGranted(appPermissions.salesPolicy.create)
            ? () => handleSave()
            : undefined
        }
        onClose={handleClose}
        onEdit={props.id ? () => setIsEdit(true) : false}
        onSave={() =>
          isGranted(appPermissions.salesPolicy.update)
            ? handleSave(props.id)
            : undefined
        }
        updatePermission={isGranted(appPermissions.salesPolicy.update)}
        isEdit={isEdit}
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
                header={<strong>{L(panelKeys.info)}</strong>}
                key={panelKeys.info}
              >
                <Row gutter={[8, 8]}>
                  <Col sm={{ span: 24, offset: 0 }}>
                    <FormInput
                      label={L("SALE_POLICY_DETAIL_NAME")}
                      rules={[...rules.required, ...rules.normalText]}
                      name="name"
                      disabled={!isEdit}
                      {...formHorizontalLayout24}
                    />
                  </Col>

                  <Col sm={{ span: 24, offset: 0 }}>
                    <Form.Item
                      label={L("SALE_POLICY_DETAIL_NOTE")}
                      name="description"
                      rules={rules.longText}
                      {...formHorizontalLayout24}
                    >
                      <TextArea rows={3} disabled={!isEdit} />
                    </Form.Item>
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      rule={rules.required}
                      options={projects}
                      disabled={!isEdit}
                      label={L("SALE_POLICY_DETAIL_PROJECT")}
                      name="projectId"
                      {...formHorizontalLayout24}
                    />
                  </Col>
                  <Col sm={{ span: 12, offset: 0 }}>
                    <FormDatePicker
                      label={L("LOAN_PROGRAM_DETAIL_START_DATE")}
                      name="fromDate"
                      showTime
                      dateTimeFormat={dateTimeFormat}
                      disabled={!isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 12, offset: 0 }}>
                    <FormDatePicker
                      label={L("LOAN_PROGRAM_DETAIL_END_DATE")}
                      name="toDate"
                      showTime
                      dateTimeFormat={dateTimeFormat}
                      disabled={!isEdit}
                    />
                  </Col>
                </Row>
              </Panel>

              <Panel
                forceRender
                key={panelKeys.promotionProgram}
                header={<strong>{L(panelKeys.promotionProgram)}</strong>}
                className="collapse-panel-cusstom"
              >
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      // rule={rules.required}
                      options={listPromotion?.map((item) => ({
                        label: (
                          <>
                            {item?.amount ? (
                              <span className="flex gap-1 ">
                                {item?.name} -
                                {IconCustom({
                                  iconPath: Dolar,
                                  title: L("PROMOTION_METHOD_AMOUT"),
                                  style: { fontSize: 18 },
                                })}
                                {formatNumber(item?.amount)}
                              </span>
                            ) : (
                              <span className="flex gap-1">
                                {item?.name} -
                                {IconCustom({
                                  iconPath: Percent,
                                  title: L("PROMOTION_METHOD_PERCENT"),
                                  style: { fontSize: 12 },
                                })}
                                {formatNumber(item?.percentage)}
                              </span>
                            )}
                          </>
                        ),
                        value: item.id,
                      }))}
                      disabled={!isEdit}
                      selectProps={{
                        mode: "multiple",
                      }}
                      label={L("SALE_POLICY_DETAIL_PROMOTION_PROGRAM")}
                      name={"promotionIds"}
                      {...formHorizontalLayout24}
                    />
                  </Col>
                </Row>
              </Panel>
              <Panel
                forceRender
                key={panelKeys.paymentSchedule}
                header={<strong>{L(panelKeys.paymentSchedule)}</strong>}
                className="collapse-panel-cusstom"
              >
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      // rule={rules.required}
                      options={paymentScheduleOption}
                      disabled={!isEdit}
                      selectProps={{
                        mode: "multiple",
                      }}
                      label={L("SALE_POLICY_DETAIL_PAYMENT_SCHEDULE")}
                      name={"paymentScheduleIds"}
                      {...formHorizontalLayout24}
                    />
                  </Col>
                </Row>
              </Panel>
              <Panel
                forceRender
                key={panelKeys.loanPrograms}
                header={<strong>{L(panelKeys.loanPrograms)}</strong>}
                className="collapse-panel-cusstom"
              >
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      // rule={rules.required}
                      options={listProgramsForAdmin}
                      disabled={!isEdit}
                      selectProps={{
                        mode: "multiple",
                      }}
                      label={L("SALE_POLICY_DETAIL_LOAN_PROGRAMS")}
                      name="loanProgramIds"
                      {...formHorizontalLayout24}
                    />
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
