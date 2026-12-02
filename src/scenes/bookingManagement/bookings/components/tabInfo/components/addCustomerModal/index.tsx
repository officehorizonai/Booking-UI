import React, { useEffect } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Form, Modal } from "antd"
import BookingStore from "@stores/booking/bookingStore"
import AppDataStore from "@stores/appDataStore"
import PanelCustomerCreate from "../panelCustomerCreate"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import { useWatch } from "antd/es/form/Form"
import { CustomerModel } from "@models/customer/customerModel"
import { useIsMobile } from "@lib/helper"
const { formHorizontalLayout } = AppConsts

type Props = {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  visible: boolean
  onCancel: any
  onOk: (newCus) => void
  bookingId?: any
  listCurrentCustomers?: any
}

const AddCustomerModal = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer(
    ({
      visible,
      bookingStore,
      bookingId,
      listCurrentCustomers = [],
      ...props
    }: Props) => {
      const [formRef] = Form.useForm()
      const listNewCustomers = useWatch("createCustomers", formRef)
      const isMobile = useIsMobile()

      useEffect(() => {}, [listNewCustomers])

      const handleSave = async () => {
        await formRef.validateFields().then(async (formValues) => {
          await props.onOk(
            formValues?.createCustomers.map((val: any) => {
              return { ...val, customer: CustomerModel.assign(val?.customer) }
            }) ?? []
          )
          props.onCancel()
        })
      }

      const handleClose = () => {
        props.onCancel()
      }
      const {} = props

      return (
        <Modal
          open={visible}
          width={isMobile ? undefined : "75%"}
          confirmLoading={false}
          destroyOnClose
          title={L("ADD_CUSTOMER_TO_BOOKING_TITLE")}
          cancelText={L("BTN_CANCEL")}
          okText={L("BTN_ADD_CUSTOMER")}
          onCancel={handleClose}
          onOk={handleSave}
        >
          <Form
            layout="horizontal"
            form={formRef}
            validateMessages={validateMessages}
            {...formHorizontalLayout}
          >
            <PanelCustomerCreate listCurrentCustomers={listCurrentCustomers} />
          </Form>
        </Modal>
      )
    }
  )
)

export default withRouter(AddCustomerModal)
