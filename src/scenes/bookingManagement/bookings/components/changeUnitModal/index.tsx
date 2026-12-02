import React, { useEffect, useState } from "react"
import { Card, Col, Form, Modal, Row } from "antd"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import FormSelect from "@components/FormItem/FormSelect"
import AppDataStore from "@stores/appDataStore"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import unitService from "@services/projects/unitService"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
const { formHorizontalLayout } = AppConsts

type Props = {
  appDataStore: AppDataStore
  visible: boolean
  oldData: any
  onCancel: () => void
  onOk: (unitId) => void
}

const BookingChangeUnitModal = inject(Stores.AppDataStore)(
  observer(({ visible, onCancel, onOk, oldData, ...props }: Props) => {
    const [formOld] = Form.useForm()
    const [formNew] = Form.useForm()
    const [listUnit, setListUnit] = useState<any>([])

    const handleClose = () => {
      onCancel()
    }
    const handleOk = () => {
      formNew.validateFields().then(async (values: any) => {
        onOk(values?.unitId)

        onCancel()
      })
    }

    useEffect(() => {
      if (visible) {
        formOld.setFieldsValue(oldData)
        formNew.setFieldsValue({ cartId: oldData?.cartId })
      } else {
        formOld.resetFields()
        formNew.resetFields()
      }
    }, [visible])
    useEffect(() => {
      if (oldData?.cartId) {
        getUnits()
      }
    }, [oldData?.id])
    const getUnits = async () => {
      const res = await unitService.getListUnitForBooking({
        cartId: oldData?.cartId,
      })
      const lsitUnit = [...res]?.map((i) => {
        return { ...i, id: i.id, name: i.unitName }
      })
      setListUnit(lsitUnit)
    }

    const onSelectUnit = async (val) => {
      const unit = await unitService.get(val)
      console.log("unit", unit)
      formNew?.setFieldsValue({ unit })
    }
    const {
      appDataStore: { carts, towers },
    } = props
    return (
      <Modal
        title={<div>{L("MODAL_CHANGE_UNIT_BOOKING_MODAL")}</div>}
        width={"60%"}
        open={visible}
        onCancel={handleClose}
        onOk={handleOk}
        closeIcon={false}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex right-content gap-1">
            <CancelBtn />

            <OkBtn />
          </div>
        )}
      >
        <div className="flex column gap-2">
          <Card>
            <Form
              layout="horizontal"
              form={formOld}
              validateMessages={validateMessages}
              {...formHorizontalLayout}
            >
              <Row gutter={[8, 0]}>
                <Col span={24} className="mb-2">
                  <strong className="text-primary">
                    {L("CHANGE_UNIT_OLD_UNIT")}
                  </strong>
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("BOOKING_DETAIL_CART")}
                    name="cartId"
                    options={carts}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("CUSTOMER_DETAIL_UNIT_CODE")}
                    name="unitId"
                    options={[oldData?.unit].map((i) => ({
                      id: i?.id,
                      name: i?.fullUnitCode,
                    }))}
                    disabled
                  />
                </Col>
                <Col sm={{ span: 12 }}>
                  <FormInput
                    label={L("UNIT_DETAIL_PROJECT")}
                    name={["unit", "project", "projectName"]}
                    disabled
                  />
                </Col>

                <Col sm={{ span: 12 }}>
                  <FormSelect
                    label={L("UNIT_DETAIL_BUILDING_CODE")}
                    name={["unit", "towerId"]}
                    options={towers}
                    disabled
                  />
                </Col>
              </Row>
            </Form>
          </Card>

          <Card>
            <Form
              layout="horizontal"
              form={formNew}
              validateMessages={validateMessages}
              {...formHorizontalLayout}
            >
              <Row gutter={[8, 0]}>
                <Col span={24} className="mb-2">
                  <strong className="text-primary">
                    {L("CHANGE_UNIT_NEW_UNIT")}
                  </strong>
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("BOOKING_DETAIL_CART")}
                    name="cartId"
                    options={carts}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("CUSTOMER_DETAIL_UNIT_CODE")}
                    name="unitId"
                    onChange={(i) => onSelectUnit(i)}
                    options={listUnit}
                    rule={rules.required}
                  />
                </Col>
                <Col sm={{ span: 12 }}>
                  <FormInput
                    label={L("UNIT_DETAIL_PROJECT")}
                    name={["unit", "project", "projectName"]}
                    disabled
                  />
                </Col>

                <Col sm={{ span: 12 }}>
                  <FormSelect
                    label={L("UNIT_DETAIL_BUILDING_CODE")}
                    name={["unit", "towerId"]}
                    options={towers}
                    disabled
                  />
                </Col>
              </Row>
            </Form>
          </Card>
        </div>
      </Modal>
    )
  })
)

export default withRouter(BookingChangeUnitModal)
