import { InfoCircleOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import BudgetStore from "@stores/budget/budgetStore"
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Modal,
  Row,
} from "antd"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import dayjs from "dayjs"
import React, { useEffect } from "react"
import { required, budgetAmountRules } from "@scenes/budget/budgetRules"

type Props = {
  budgetStore?: BudgetStore
  visible: boolean
  originalRecord: any
  onCancel: () => void
  confirmLoading?: boolean
  onConfirm: (payload: any) => void
}

const ModalCopyPromotion: React.FC<Props> = inject(Stores.BudgetStore)(
  observer(({
    budgetStore,
    visible,
    originalRecord,
    onCancel,
    confirmLoading,
    onConfirm,
  }) => {
    const [form] = Form.useForm()

    const currentTotalBudget = Form.useWatch("totalBudget", form)
    const originalBudget = originalRecord?.totalBudget || 0
    const isBudgetChanged =
      currentTotalBudget !== undefined &&
      currentTotalBudget !== null &&
      currentTotalBudget !== originalBudget

    useEffect(() => {
      const fetchDetailAndPopulate = async () => {
        if (visible && originalRecord) {
          form.resetFields()
          try {
            const detail = await budgetStore!.getPromotion(originalRecord.id)
            form.setFieldsValue({
              townshipName: detail.townshipName || originalRecord.townshipName || "",
              phaseName: detail.phaseName || originalRecord.phaseName || "",
              originalName: detail.programName || originalRecord.programName || "",
              programName: `${detail.programName || originalRecord.programName || ""} (Bản sao)`,
              startDate: detail.startDate ? dayjs(detail.startDate) : null,
              endDate: detail.endDate ? dayjs(detail.endDate) : null,
              totalBudget: detail.totalBudget || 0,
              copyInfo: true,
              copyScope: true,
              copyAllocation: true,
              copyWbs: true,
            })
          } catch (e) {
            console.error(e)
          }
        }
      }
      fetchDetailAndPopulate()
    }, [visible, originalRecord])

    // Auto-uncheck allocation & wbs when budget changes
    useEffect(() => {
      if (isBudgetChanged) {
        form.setFieldsValue({
          copyAllocation: false,
          copyWbs: false,
        })
      }
    }, [isBudgetChanged, form])

    const handleOk = async () => {
      try {
        const values = await form.validateFields()
        const detail = budgetStore!.promotionDetail

        const newRecord: any = {
          townshipId: detail.townshipId,
          phaseId: detail.phaseId,
          programName: values.programName,
          startDate: values.startDate?.startOf("day").toISOString(),
          endDate: values.endDate?.endOf("day").toISOString(),
          totalBudget: values.totalBudget,
          budgetAllocations: [],
          wbsList: [],
          isDraft: true,
        }

        // Thông tin chương trình: discountRate, cashAmount, quota, giftName
        if (values.copyInfo) {
          newRecord.discountRate = detail.discountRate
          newRecord.cashAmount = detail.cashAmount
          newRecord.quota = detail.quota
          newRecord.giftName = detail.giftName
          newRecord.promotionTypeId = detail.promotionTypeId
        }

        // Phạm vi áp dụng: projectId, blocks, units
        if (values.copyScope) {
          newRecord.projectId = detail.projectId
          newRecord.scopeBlocks = detail.scopeBlocks
          newRecord.scopeUnits = detail.scopeUnits
        }

        // Phân bổ quỹ
        if (values.copyAllocation) {
          const list = detail.budgetAllocations || detail.allocations || detail.Allocations || []
          newRecord.budgetAllocations = list.map((al: any) => ({
            budgetTypeCode: al.budgetTypeCode,
            amount: al.amount || Math.round((values.totalBudget || 0) * (al.percentage || 0) / 100),
          }))
        }

        // Danh sách WBS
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
        maskClosable={false}
        loading={budgetStore!.isLoadingDetail}
        title={
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1c1c1c" }}>
              {L("BUDGET_PROMOTION_COPY_TITLE")}
            </div>
            <div style={{ fontSize: "13px", color: "#8c8c8c", marginTop: "4px", fontWeight: "normal" }}>
              {L("BUDGET_PROMOTION_COPY_SUBTITLE")}
            </div>
          </div>
        }
        closeIcon={null}
        footer={null}
      >
        <Form form={form} layout="vertical">
          {/* Info Banner */}
          <div className="budget-modal-hint blue mb-2 padding-ms" >
            <InfoCircleOutlined style={{ color: "#1890ff", fontSize: "22px", flexShrink: 0 }} />
            <span className="hint-content blue">{L("BUDGET_PROMOTION_COPY_BANNER_TEXT")}</span>
          </div>

          {/* Township & Phase (readonly) */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label={L("PROMOTIONS_COL_TOWNSHIP")} name="townshipName">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label={L("PROMOTIONS_COL_PHASE")} name="phaseName">
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>

          {/* Original program name */}
          <Form.Item
            label={L("BUDGET_PROMOTION_ORIGINAL_PROGRAM")}
            name="originalName"
          >
            <Input disabled />
          </Form.Item>

          {/* New program name */}
          <Form.Item
            label={L("BUDGET_PROMOTION_NEW_PROGRAM_NAME")}
            name="programName"
            rules={[required()]}
          >
            <Input placeholder={L("BUDGET_PROMOTION_NEW_PROGRAM_NAME_PLACEHOLDER")} />
          </Form.Item>

          {/* Date pickers */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={L("START_DATE")}
                name="startDate"
                rules={[required()]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={L("END_DATE")}
                name="endDate"
                rules={[required()]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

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
            {L("BUDGET_PROMOTION_COPY_CONTENT_DIVIDER")}
          </Divider>

          {/* Copy options checkboxes */}
          <Row gutter={0}>
            <Col span={24}>
              <Form.Item name="copyInfo" valuePropName="checked" style={{ marginBottom: 8 }}>
                <Checkbox>{L("BUDGET_PROMOTION_COPY_INFO_CHECKBOX")}</Checkbox>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="copyScope" valuePropName="checked" style={{ marginBottom: 8 }}>
                <Checkbox>{L("BUDGET_PROMOTION_COPY_SCOPE_CHECKBOX")}</Checkbox>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="copyAllocation" valuePropName="checked" style={{ marginBottom: 8 }}>
                <Checkbox disabled={isBudgetChanged}>
                  {L("BUDGET_PROMOTION_COPY_ALLOCATION_CHECKBOX")}
                </Checkbox>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="copyWbs" valuePropName="checked" style={{ marginBottom: 0 }}>
                <Checkbox disabled={isBudgetChanged}>
                  {L("BUDGET_PROMOTION_COPY_WBS_CHECKBOX")}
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
            loading={confirmLoading}
            disabled={confirmLoading}
          >
            {L("BUDGET_PROMOTION_CREATE_CLONE")}
          </Button>
        </div>
      </Modal>
    )
  })
)

export default ModalCopyPromotion
