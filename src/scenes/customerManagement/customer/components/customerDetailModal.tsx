import React, { useEffect, useState } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { Form, Modal } from "antd"
import { L } from "@lib/abpUtility"
import ContactInfo from "./tabInfo"

import CustomerStore from "@stores/customer/customerStore"
import { useIsMobile } from "@lib/helper"

interface Props {
  visible: boolean
  customerStore: CustomerStore
  onClose: () => void
  onOk: (val?) => void
  id: any
}

const CustomerDetailModal: React.FC<Props> = inject(Stores.CustomerStore)(
  observer(({ visible, onClose, onOk, id, ...props }) => {
    const [formRef] = Form.useForm()
    const [files, setFiles] = useState<Array<any>>([])
    const isMobile = useIsMobile()

    useEffect(() => {
      if (visible) {
        formRef.resetFields()
        formRef.setFieldValue("nationalityId", 232) // default Vietnam
      }
    }, [visible])

    const handleSave = async () => {
      await formRef.validateFields().then(async (formValues) => {
        await props.customerStore.createOrUpdate(formValues, files)
        const dataSend = {
          ...props.customerStore.detailData,
          id: props.customerStore.detailData.id,
          key: props.customerStore.detailData.id,
          value: props.customerStore.detailData.id,
          name: props.customerStore.detailData.fullName,
          emailAddress:
            props.customerStore.detailData.customerEmailAddresses?.find(
              (item) => item.isPrimary
            )?.emailAddress,
          phoneNumber:
            props.customerStore.detailData.customerPhoneNumbers?.find(
              (item) => item.isPrimary
            )?.phoneNumber,
          isCompanyClient: false,
          isSignLongContract: false,
          isVietnamOwnerLand: false,
        }
        await onOk(dataSend)
      })

      onClose()
    }

    const changeFile = (fileList) => {
      setFiles(fileList)
    }
    return (
      <>
        <Modal
          open={visible}
          confirmLoading={props.customerStore.isLoading}
          destroyOnClose
          style={{ top: isMobile ? 8 : 20 }}
          width={isMobile ? undefined : "80%"}
          title={L("CUSTOMER_MODAL_MODAL_TITLE")}
          cancelText={L("BTN_CANCEL")}
          onCancel={onClose}
          onOk={() => handleSave()}
          styles={{ content: { padding: isMobile ? "16px 8px" : "16px 16px" } }}
        >
          <ContactInfo
            visible={visible}
            isEdit={true}
            formRef={formRef}
            changeFile={changeFile}
          />
        </Modal>
      </>
    )
  })
)

export default withRouter(CustomerDetailModal)
