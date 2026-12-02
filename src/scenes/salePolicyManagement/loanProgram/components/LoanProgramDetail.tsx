import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import AppConsts, { appPermissions } from "@lib/appconst"
import { Col, Form, Row } from "antd"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import LoanProgramStore from "@stores/loanProgram/loanProgramStore"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormSwitch from "@components/FormItem/FormSwitch"
import SyncfusionRichText from "@components/Inputs/SyncfusionRichText"

const { formVerticalLayout } = AppConsts

type Props = {
  id: any
  visible: boolean
  onCancel: any
  loanProgramStore: LoanProgramStore
}

const LoanProgramDetail = inject(Stores.LoanProgramStore)(
  observer((props: Props) => {
    const [form] = Form.useForm()
    const [isEdit, setIsEdit] = useState(false)
    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        form.resetFields()
        setIsEdit(true)
        form.setFieldsValue({
          isActive: true,
          isExpired: false,
        })
      } else {
        await props.loanProgramStore.get(id)

        form.setFieldsValue({
          ...props.loanProgramStore.detailData,
        })
      }
    }

    const onSave = () => {
      form.validateFields().then(async (values) => {
        if (props.id) {
          await props.loanProgramStore.createOrUpdate({
            ...props.loanProgramStore.detailData,
            ...values,
          })
        } else {
          await props.loanProgramStore.createOrUpdate({
            ...values,
          })
        }

        props.onCancel()
        setIsEdit(false)
      })
    }

    const handleClose = () => {
      form.resetFields()
      props.onCancel()
      setIsEdit(false)
    }

    const { visible } = props
    const { isLoading, detailData } = props.loanProgramStore

    return (
      <CustomDrawer
        title={
          props.id ? L(detailData?.name) : L("DETAIL_HEADER_LOAN_PROGRAMS")
        }
        visible={visible}
        width={800}
        onClose={handleClose}
        isLoading={isLoading}
        onCreate={
          props.id
            ? false
            : () =>
                isGranted(appPermissions.loanProgram.createUpdate)
                  ? onSave()
                  : undefined
        }
        onSave={() =>
          isGranted(appPermissions.loanProgram.createUpdate)
            ? onSave()
            : undefined
        }
        isEdit={isEdit}
        onEdit={props.id ? () => setIsEdit(true) : false}
      >
        <div className=" p-2">
          <Form
            layout="horizontal"
            form={form}
            validateMessages={validateMessages}
            {...formVerticalLayout}
          >
            <Row gutter={[8, 0]} className="bg-white p-2 box">
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("LOAN_PROGRAM_DETAIL_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="name"
                  disabled={!isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("LOAN_PROGRAM_DETAIL_CODE")}
                  rules={[...rules.required, ...rules.sortText]}
                  name="code"
                  disabled={!isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("LOAN_PROGRAM_DETAIL_START_DATE")}
                  name="startDate"
                  disabled={!isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("LOAN_PROGRAM_DETAIL_END_DATE")}
                  name="endDate"
                  disabled={!isEdit}
                />
              </Col>
              <Col span={12}>
                <FormCheckbox
                  name="isActive"
                  label={L("LOAN_PROGRAM_DETAIL_IS_ACTIVE")}
                  disabled={!isEdit}
                />
              </Col>
              <Col span={12}>
                <FormSwitch
                  allowMargin={false}
                  name="isExpired"
                  label={L("LOAN_PROGRAM_DETAIL_IS_EXPIRED")}
                  disabled={!isEdit}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("LOAN_PROGRAM_DETAIL_DESCRIPTION")}
                  name="description"
                  className="full-width"
                  rules={rules.required}
                >
                  <SyncfusionRichText disabled={!isEdit} />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>

        {/* <div
          className="w-100 d-flex justify-content-end"
          style={{
            marginTop: 20,
            paddingBottom: 20,
          }}
        >
          <Button className="mr-1 bg-close text-white" onClick={handleClose}>
            {L("BTN_CLOSE")}
          </Button>
          <Button className="mr-1" type="primary" onClick={onSave}>
            {L("BTN_SAVE")}
          </Button>
        </div> */}
      </CustomDrawer>
    )
  })
)

export default withRouter(LoanProgramDetail)
