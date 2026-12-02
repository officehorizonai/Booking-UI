import { isGranted, L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import { useEffect, useRef } from "react"

import withRouter from "@components/Layout/Router/withRouter"

import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import { appPermissions } from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import CommissionWBSStore from "@stores/commissionWBS/commissionWBSStore"
import Stores from "@stores/storeIdentifier"
import { Col, Form, message, Modal, Row } from "antd"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any

  commissionWBSStore: CommissionWBSStore
}

const CommissionWBSDetailModal = inject(Stores.CommissionWBSStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.commissionWBSStore.newDetail()
        formRef.current?.resetFields()
      } else {
        await props.commissionWBSStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.commissionWBSStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      if (
        (!isGranted(appPermissions.commissionWBS.update) && id) ||
        (!isGranted(appPermissions.commissionWBS.create) && !id)
      ) {
        message.error(L("USE_NOT_HAVE_PERMISSION"))
        return
      }
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.commissionWBSStore.createOrUpdate(res)
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.commissionWBSStore

    return (
      <Modal
        title={detailData?.wbsCode ?? L("DETAIL_HEADER_COMMISSION_WBS")}
        open={visible}
        okText={L("BTN_SAVE")}
        cancelText={L("BTN_CANCEL")}
        onCancel={handleClose}
        onOk={() => handleSave(props.id)}
        confirmLoading={isLoading}
      >
        <div className="p-1">
          <Form
            layout="vertical"
            ref={formRef}
            validateMessages={validateMessages}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }}>
                <FormInput
                  label={L("COMMISSION_WBS_CODE")}
                  name="wbsCode"
                  rules={[{ required: true, max: 50 }]}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormInput
                  label={L("COMMISSION_WBS_PROJECT_CODE")}
                  name="projectCode"
                  rules={[{ required: true, max: 50 }]}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormDatePicker
                  rule={[{ required: true }]}
                  label={L("COMMISSION_WBS_EFFECTIVE_DATE")}
                  name="effectiveDate"
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormCheckbox
                  formProps={{ initialValue: true }}
                  label={L("COMMISSION_WBS_IS_ACTIVE")}
                  name="isActive"
                />
              </Col>
            </Row>
          </Form>
        </div>
      </Modal>
    )
  })
)

export default withRouter(CommissionWBSDetailModal)
