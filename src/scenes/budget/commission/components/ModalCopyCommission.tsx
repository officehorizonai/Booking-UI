import { InfoCircleOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import BudgetStore from "@stores/budget/budgetStore"
import {
  Button,
  Checkbox,
  Col,
  Divider,
  Form,
  Input,
  Modal,
  Row,
} from "antd"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import React, { useEffect } from "react"
import { required, budgetAmountRules } from "@scenes/budget/budgetRules"

type Props = {
  budgetStore: BudgetStore
  visible: boolean
  originalRecord: any
  onCancel: () => void
  confirmLoading?: boolean
  onConfirm: (payload: any) => void
}

const ModalCopyCommission: React.FC<Props> = inject(Stores.BudgetStore)(
  observer(({
    budgetStore,
    visible,
    originalRecord,
    onCancel,
    confirmLoading,
    onConfirm,
  }) => {
    const [form] = Form.useForm()
    const [isSubmitting, setIsSubmitting] = React.useState(false)

    const currentTotalBudget = Form.useWatch("totalBudget", form)
    const originalBudget = originalRecord?.totalBudget || 0
    const isBudgetChanged = currentTotalBudget !== undefined && currentTotalBudget !== null && currentTotalBudget !== originalBudget

    useEffect(() => {
      const fetchDetailAndPopulate = async () => {
        if (visible && originalRecord) {
          form.resetFields()
          try {
            const detail = await budgetStore.getCommission(originalRecord.id)
            const displayName = detail.policyName || detail.programName || ""
            form.setFieldsValue({
              townshipName: detail.townshipName || originalRecord.townshipName || "",
              phaseName: detail.phaseName || originalRecord.phaseName || "",
              originalName: displayName,
              programName: `${displayName} (Bản sao)`,
              totalBudget: detail.totalBudget || 0,
              copyAllocation: true,
              copyWbs: true,
            })
          } catch (e) {
            console.error(e)
          }
        }
      }
      fetchDetailAndPopulate()
    }, [visible, originalRecord, budgetStore, form])

    useEffect(() => {
      if (isBudgetChanged) {
        form.setFieldsValue({
          copyAllocation: false,
          copyWbs: false,
        })
      }
    }, [isBudgetChanged, form])

    const handleOk = async () => {
      setIsSubmitting(true)
      try {
        const values = await form.validateFields()
        const detail = budgetStore.commissionDetail

        const newRecord: any = {
          townshipId: detail.townshipId,
          phaseId: detail.phaseId,
          policyName: values.programName,
          totalBudget: values.totalBudget,
          budgetAllocations: [],
          wbsList: [],
          isDraft: true,
        }

        if (values.copyAllocation) {
          const list = detail.budgetAllocations || detail.allocations || detail.Allocations || []
          newRecord.budgetAllocations = list.map((al: any) => ({
            budgetTypeCode: al.budgetTypeCode,
            amount: al.amount || Math.round((values.totalBudget || 0) * (al.percentage || 0) / 100),
          }))
        }

        if (values.copyWbs) {
          newRecord.wbsList = (detail.wbsList || []).map((w: any) => ({
            budgetTypeCode: w.budgetTypeCode || w.budgetType || w.BudgetTypeCode || w.BudgetType,
            wbsCode: w.wbsCode,
            percentage: w.percentage,
          }))
        }

        onConfirm(newRecord)
      } catch (e) {
        console.error(e)
      } finally {
        setIsSubmitting(false)
      }
    }

    return (
      <Modal
        open={visible}
        onCancel={onCancel}
        width={600}
        style={{ top: 40 }}
        destroyOnClose
        className="budget-detail-modal"
        loading={budgetStore.isLoadingDetail}
        maskClosable={false}
        title={
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1c1c1c" }}>
              {L("BUDGET_COMMISSION_COPY_TITLE")}
            </div>
            <div style={{ fontSize: "13px", color: "#8c8c8c", marginTop: "4px", fontWeight: "normal" }}>
              {L("BUDGET_COMMISSION_COPY_SUBTITLE")}
            </div>
          </div>
        }
        closeIcon={null}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
        >
          {/* Info Banner */}
          <div className="budget-modal-hint blue mb-2 padding-ms"  >
            <InfoCircleOutlined style={{ color: "#1890ff", fontSize: "22px", flexShrink: 0 }} />
            <span className="hint-content blue">
              {L("BUDGET_COMMISSION_COPY_BANNER_TEXT")}
            </span>
          </div>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={L("PROMOTIONS_COL_TOWNSHIP")}
                name="townshipName"
              >
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={L("PROMOTIONS_COL_PHASE")}
                name="phaseName"
              >
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>

          {/* Original program name */}
          <Form.Item
            label={L("BUDGET_COMMISSION_ORIGINAL_PROGRAM")}
            name="originalName"
          >
            <Input disabled />
          </Form.Item>

          {/* New program name */}
          <Form.Item
            label={L("BUDGET_COMMISSION_NEW_PROGRAM_NAME")}
            name="programName"
            rules={[required()]}
          >
            <Input placeholder={L("BUDGET_COMMISSION_NEW_PROGRAM_NAME_PLACEHOLDER")} />
          </Form.Item>

          {/* Total Budget */}
          <Form.Item
            label={L("PROMOTIONS_LABEL_TOTAL_BUDGET")}
            name="totalBudget"
            rules={budgetAmountRules()}
            extra={
              <div style={{ color: "#8c8c8c", fontSize: 11, marginTop: 4 }}>
                {L("BUDGET_COMMISSION_COPY_BUDGET_HINT")}
              </div>
            }
          >
            <BudgetInputNumber />
          </Form.Item>

          {/* Copy options divider */}
          <Divider plain style={{ fontSize: 11, fontWeight: 600, color: "#8c8c8c", marginTop: 24, marginBottom: 16 }}>
            {L("BUDGET_COMMISSION_COPY_CONTENT_DIVIDER")}
          </Divider>

          {/* Copy options checkboxes */}
          <Row gutter={0}>
            <Col span={24}>
              <Form.Item name="copyAllocation" valuePropName="checked" style={{ marginBottom: 8 }}>
                <Checkbox disabled={isBudgetChanged}>
                  {L("BUDGET_COMMISSION_COPY_ALLOCATION_CHECKBOX")}
                </Checkbox>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="copyWbs" valuePropName="checked" style={{ marginBottom: 0 }}>
                <Checkbox disabled={isBudgetChanged}>
                  {L("BUDGET_COMMISSION_COPY_WBS_CHECKBOX")}
                </Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Form>

        <div className="budget-footer-actions" style={{ marginTop: 24 }}>
          <Button className="btn-budget-secondary" onClick={onCancel}>
            {L("BTN_CANCEL")}
          </Button>
          <Button
            className="btn-budget-primary"
            onClick={handleOk}
            loading={isSubmitting || confirmLoading}
            disabled={isSubmitting || confirmLoading}
          >
            {L("BUDGET_COMMISSION_CREATE_CLONE")}
          </Button>
        </div>
      </Modal>
    )
  })
)

export default ModalCopyCommission
