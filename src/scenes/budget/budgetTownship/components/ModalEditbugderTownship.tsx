import { CloseOutlined } from "@ant-design/icons"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import withRouter from "@components/Layout/Router/withRouter"
import { isGranted, L } from "@lib/abpUtility"
import {
  budgetAmountRules,
  descriptionMax2000,
  required,
} from "@scenes/budget/budgetRules"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Form, Input, Modal, Row, Select } from "antd"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import "../../budget.less"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore: BudgetStore
  visible: boolean
  onCancel: () => void
  onSave?: (values: any) => void
  editData?: any
}

const ModalEditbugderTownship = inject(Stores.BudgetStore)(
  observer(({ budgetStore, visible, onCancel, onSave, editData }: Props) => {
    const [form] = Form.useForm()
    const [saving, setSaving] = useState(false)
    const isEdit = !!editData?.id
    useEffect(() => {
      if (visible) {
        getDetailData()
      }
    }, [visible, editData])

    const getDetailData = async () => {
      if (isEdit) {
        await budgetStore.getTownshipBudget(editData.townshipId)
        form.setFieldsValue(budgetStore.townshipBudget)
      } else {
        form.resetFields()
      }
    }

    const handleOk = async () => {
      setSaving(true)
      try {
        const values = await form.validateFields()
        const payload = {
          ...values,
          effectiveDate: values.effectiveDate
            ? dayjs(values.effectiveDate).endOf("day").toISOString()
            : undefined,
          expiryDate: values.expiryDate
            ? dayjs(values.expiryDate).endOf("day").toISOString()
            : undefined,
          id: isEdit ? editData.id : undefined,
        }
        onSave?.(payload)
      } finally {
        setSaving(false)
      }
    }

    return (
      <Modal
        title={
          <span style={{ fontWeight: 700 }}>{L("BUDGET_MODAL_TITLE")}</span>
        }
        open={visible}
        onCancel={onCancel}
        className="budget-detail-modal"
        closeIcon={<CloseOutlined />}
        footer={null}
        destroyOnClose
        width={650}
        loading={budgetStore?.isLoadingDetail}
        maskClosable={false}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label={L("BUDGET_MODAL_TOWNSHIP")}
            name="townshipId"
            rules={[required(L("BUDGET_MODAL_TOWNSHIP_REQUIRED"))]}
          >
            <Select
              disabled={isEdit}
              placeholder={L("BUDGET_MODAL_TOWNSHIP_PLACEHOLDER")}
            >
              {(budgetStore.listTownship ?? []).map((item) => (
                <Select.Option key={item?.id} value={item?.id}>
                  {item?.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label={L("BUDGET_MODAL_TOTAL_BUDGET")}
            name="totalBudget"
            rules={budgetAmountRules({
              requiredMsg: L("BUDGET_MODAL_BUDGET_REQUIRED"),
              positiveMsg: L("BUDGET_MODAL_BUDGET_HINT"),
            })}
            extra={L("BUDGET_MODAL_BUDGET_HINT")}
          >
            <BudgetInputNumber disabled={isEdit} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <FormDatePicker
                label={L("BUDGET_MODAL_EFFECTIVE_DATE")}
                name="effectiveDate"
                disabled={isEdit}
                rule={[
                  {
                    required: true,
                    message: L("BUDGET_MODAL_EFFECTIVE_DATE_REQUIRED"),
                  },
                ]}
                onChange={() => form.setFieldValue("expiryDate", undefined)}
              />
            </Col>
            <Col span={12}>
              <FormDatePicker
                label={L("BUDGET_MODAL_EXPIRY_DATE")}
                name="expiryDate"
                rule={[required()]}
                disabledDate={(current) => {
                  const eff = form.getFieldValue("effectiveDate")
                  return eff && current && !current.isAfter(eff, "day")
                }}
              />
            </Col>
          </Row>

          <Form.Item
            label={L("BUDGET_MODAL_DESCRIPTION")}
            name="description"
            rules={[descriptionMax2000()]}
          >
            <Input.TextArea
              rows={2}
              placeholder={L("BUDGET_MODAL_DESCRIPTION_PLACEHOLDER")}
            />
          </Form.Item>

          <div className="budget-footer-actions">
            <Button className="btn-budget-secondary" onClick={onCancel}>
              {L("BUDGET_MODAL_CANCEL")}
            </Button>
            {isGranted(isEdit ? appPermissions.budgetTownship.update : appPermissions.budgetTownship.create) &&
              <Button
                className="btn-budget-primary"
                loading={saving || budgetStore?.isLoading}
                disabled={saving || budgetStore?.isLoading}
                onClick={handleOk}
              >
                {L("BUDGET_MODAL_SAVE")}
              </Button>}
          </div>
        </Form>
      </Modal>
    )
  })
)

export default withRouter(ModalEditbugderTownship)
