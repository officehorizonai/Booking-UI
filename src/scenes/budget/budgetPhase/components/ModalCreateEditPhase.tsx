import { CloseOutlined } from "@ant-design/icons"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import withRouter from "@components/Layout/Router/withRouter"
import { isGranted, L } from "@lib/abpUtility"
import { BudgetPhaseStatusEnum, PhaseTypeEnum } from "@lib/enum"
import { filterOptions } from "@lib/helper"
import {
  descriptionMax2000,
  maxLength,
  required,
} from "@scenes/budget/budgetRules"
import budgetService from "@services/budget/budgetService"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Form, Input, Modal, Radio, Select, Space, message } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import { getPhaseStatusName, getPhaseTypeName } from ".."
import "../../budget.less"
import BudgetScopeMapping from "./BudgetScopeMapping"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore: BudgetStore
  visible: boolean
  onCancel: () => void
  onSave: (values: any) => void
  townshipId?: number
  initialData?: any
}

const ModalCreateEditPhase = inject(Stores.BudgetStore)(
  observer(
    ({
      budgetStore,
      visible,
      initialData,
      onCancel,
      onSave,
      townshipId,
    }: Props) => {
      const [form] = Form.useForm()
      const activeProjectId = Form.useWatch("projectId", form)
      const activePhaseType = Form.useWatch("phaseType", form)
      const isTechnical = activePhaseType === PhaseTypeEnum.Technical

      // Normalized list of selected project ids (single value for Sales, multiple for Technical)
      const projectIdList: number[] = Array.isArray(activeProjectId)
        ? activeProjectId
        : activeProjectId != null
          ? [activeProjectId]
          : []

      // Mapping states
      const [selectedBlocks, setSelectedBlocks] = useState<any[]>([])
      const [selectedProducts, setSelectedProducts] = useState<any[]>([])
      const [projects, setProjects] = useState<any[]>([])
      const [isMappingLoading, setIsMappingLoading] = useState(false)

      // Keep track of the active township ID
      const [localTownshipId, setLocalTownshipId] = useState<
        number | undefined
      >(undefined)
      const [submitting, setSubmitting] = useState(false)
      const activeTownshipId = townshipId || localTownshipId

      useEffect(() => {
        const loadProjects = async () => {
          if (activeTownshipId && budgetStore) {
            const res = await budgetStore.getProjectByTownship({
              townshipId: activeTownshipId,
            })
            setProjects(res)
          } else {
            setProjects([])
          }
        }
        loadProjects()
      }, [activeTownshipId, budgetStore])

      useEffect(() => {
        if (visible) {
          getDetailData()
        } else {
          setSelectedBlocks([])
          setSelectedProducts([])
          form.resetFields()
        }
      }, [visible, townshipId, initialData])

      const getDetailData = async () => {
        if (initialData?.id) {
          await budgetStore.getPhaseDetail({ phaseId: initialData.id })
          const phase = budgetStore.phaseDetail
          const isTech = phase.phaseType === PhaseTypeEnum.Technical

          // Technical phases keep an array of projectIds, Sales phases a single projectId
          const projectIdValue = isTech
            ? phase.projectIds?.length
              ? phase.projectIds
              : phase.projectId != null
                ? [phase.projectId]
                : []
            : phase.projectId ?? phase.projectIds?.[0]

          // The set of project ids to load blocks/units for
          const projectIdsForLoad: number[] = isTech
            ? Array.isArray(projectIdValue)
              ? projectIdValue
              : []
            : projectIdValue != null
              ? [projectIdValue]
              : []

          setLocalTownshipId(phase.townshipId)

          if (phase.townshipId) {
            const res = await budgetStore.getProjectByTownship({
              townshipId: phase.townshipId,
            })
            setProjects(res)
          }

          form.setFieldsValue({
            townshipId: phase.townshipId,
            projectId: projectIdValue,
            phaseName: phase.phaseName,
            phaseType: phase.phaseType,
            description: phase.description,
            status: phase.status,
            defaultBudget: phase.phaseBudget,
          })

          if (projectIdsForLoad.length > 0 && phase.unitMappings && phase.unitMappings.length > 0) {
            setIsMappingLoading(true)
            try {
              const projectBlocks = await budgetService.getBlockByProject({
                projectIds: projectIdsForLoad,
              })
              const blockIds = projectBlocks.map((b: any) => b.id)
              const allUnitsOfProject =
                blockIds.length > 0
                  ? await budgetService.getUnitByBlock({ blockIds })
                  : []

              const mappedBlockIds = new Set(
                phase.unitMappings.map((m: any) => m.blockId)
              )
              const mappedUnitIds = new Set(
                phase.unitMappings.map((m: any) => m.unitId)
              )

              const selBlocks = projectBlocks.filter((b: any) =>
                mappedBlockIds.has(b.id)
              )
              const selProducts = allUnitsOfProject
                .filter((u: any) => mappedUnitIds.has(u.id))
                .map((u: any) => {
                  const block = projectBlocks.find(
                    (b: any) => b.id === u.blockId
                  )
                  return {
                    ...u,
                    blockName: u.blockName || block?.description || block?.name || "",
                  }
                })

              setSelectedBlocks(selBlocks)
              setSelectedProducts(selProducts)
            } catch (err) {
              console.error("Error populating mapping data: ", err)
            } finally {
              setIsMappingLoading(false)
            }
          } else {
            setSelectedBlocks([])
            setSelectedProducts([])
          }
        } else {
          setLocalTownshipId(townshipId)
          form.setFieldsValue({
            townshipId: townshipId,
            phaseType: PhaseTypeEnum.Sales,
            defaultBudget: 0,
            status: BudgetPhaseStatusEnum.Active,
          })
          setSelectedBlocks([])
          setSelectedProducts([])
        }
      }

      const handleTownshipChange = (value: number) => {
        setLocalTownshipId(value)
        form.setFieldsValue({ projectId: undefined })
        setSelectedBlocks([])
        setSelectedProducts([])
      }

      // NOTE: adding/removing a project no longer clears the whole mapping.
      // BudgetScopeMapping reacts to the projectIds change and only clears the
      // blocks/units that belong to the removed project(s).

      const handlePhaseTypeChange = (e: any) => {
        const newType = e.target.value
        const current = form.getFieldValue("projectId")
        if (newType === PhaseTypeEnum.Technical) {
          // switch to multiple: normalize scalar -> array
          form.setFieldsValue({
            projectId:
              current == null ? [] : Array.isArray(current) ? current : [current],
          })
        } else {
          // switch to single: keep the first selected project
          form.setFieldsValue({
            projectId: Array.isArray(current) ? current[0] : current,
          })
        }
      }

      const handleMappingChange = (blocks: any[], products: any[]) => {
        setSelectedBlocks(blocks)
        setSelectedProducts(products)
      }

      const handleOk = async () => {
        setSubmitting(true)
        try {
          const values = await form.validateFields()

          // projectId is an array for Technical phases, a scalar for Sales phases
          const projectIdArray: number[] = Array.isArray(values.projectId)
            ? values.projectId
            : values.projectId != null
              ? [values.projectId]
              : []

          let finalProducts: any[] = []

          if (selectedBlocks.length === 0) {
            if (selectedProducts.length > 0) {
              // Khi không chọn Block, chọn unit => lưu tất cả unit được chọn
              finalProducts = [...selectedProducts]
            } else {
              // Khi không chọn Block, không chọn unit => lưu tất cả unit của tất cả block của dự án
              const projectBlocks = await budgetService.getBlockByProject({
                projectIds: projectIdArray,
              })
              const blockIds = (projectBlocks || []).map((b: any) => b.id)
              if (blockIds.length > 0) {
                const units = await budgetService.getUnitByBlock({
                  blockIds: blockIds,
                })
                finalProducts = units || []
              }
            }
          } else {
            // Khi chọn Block (ví dụ Block 1, Block 2, ...)
            const blocksWithSelectedUnits = new Set<number>()
            selectedProducts.forEach((p: any) => {
              if (p.blockId) {
                blocksWithSelectedUnits.add(p.blockId)
              }
            })

            // Những block đã chọn nhưng chưa chọn unit nào -> sẽ lấy toàn bộ unit của block đó
            const blocksWithoutSelectedUnits = selectedBlocks.filter(
              (b: any) => !blocksWithSelectedUnits.has(b.id)
            )

            // Lấy các unit đã được chọn thuộc các block nằm trong selectedBlocks
            const selectedUnitsForSelectedBlocks = selectedProducts.filter(
              (p: any) => selectedBlocks.some((b: any) => b.id === p.blockId)
            )

            let unitsForBlocksWithoutSelection: any[] = []
            if (blocksWithoutSelectedUnits.length > 0) {
              const blockIdsToFetch = blocksWithoutSelectedUnits.map(
                (b: any) => b.id
              )
              unitsForBlocksWithoutSelection =
                (await budgetService.getUnitByBlock({
                  blockIds: blockIdsToFetch,
                })) || []
            }

            finalProducts = [
              ...selectedUnitsForSelectedBlocks,
              ...unitsForBlocksWithoutSelection,
            ]
          }

          // Deduplicate by unit ID
          const uniqueProductsMap = new Map<number, any>()
          finalProducts.forEach((p) => {
            if (p && p.id != null) {
              uniqueProductsMap.set(p.id, p)
            }
          })
          const uniqueProducts = Array.from(uniqueProductsMap.values())

          // Map products and match block names back to block IDs for unitMappings
          const unitMappings = uniqueProducts.map((p) => {
            return {
              unitId: p.id,
              blockId: p.blockId,
            }
          })

          // Bắt buộc phải có ít nhất 1 sản phẩm được phân bổ trước khi lưu
          if (unitMappings.length === 0) {
            message.error(L("PHASE_MODAL_NO_PRODUCT_MAPPING"))
            return
          }

          const payload = {
            id: initialData?.id,
            townshipId: values.townshipId,
            projectId: Array.isArray(values.projectId)
              ? values.projectId[0] ?? null
              : values.projectId,
            projectIds: projectIdArray,
            phaseName: values.phaseName,
            phaseType: values.phaseType,
            description: values.description,
            unitMappings,
            status: values.status,
          }

          onSave(payload)
        } catch (error) {
          console.error("Failed to save phase:", error)
          message.error(L("ERROR_OCCURRED"))
        } finally {
          setSubmitting(false)
        }
      }
      const isDeactivate = budgetStore.phaseDetail?.status === BudgetPhaseStatusEnum.Inactive
      return (
        <Modal
          width={1050}
          open={visible}
          onCancel={onCancel}
          className="budget-detail-modal"
          maskClosable={false}
          title={
            initialData?.id
              ? L("PHASE_MODAL_UPDATE_TITLE")
              : L("PHASE_MODAL_CREATE_TITLE")
          }
          closeIcon={<CloseOutlined />}
          footer={null}
          destroyOnClose
          loading={budgetStore.isLoadingDetail}
          style={{ top: 20 }}
        >
          <Form form={form} layout="vertical" onFinish={handleOk} >
            <Form.Item
              label={L("PHASE_MODAL_TOWNSHIP")}
              name="townshipId"
              rules={[required(L("PHASE_MODAL_TOWNSHIP_REQUIRED"))]}
            >
              <Select
                placeholder={L("PHASE_MODAL_TOWNSHIP_PLACEHOLDER")}
                onChange={handleTownshipChange}
                disabled={!!townshipId || initialData?.id || isDeactivate}
              >
                {(budgetStore?.listTownship ?? []).map((t) => (
                  <Select.Option key={t.id} value={t.id}>
                    {t.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={L("PHASE_MODAL_PROJECT")}
              name="projectId"
              rules={
                isTechnical
                  ? [
                    required(L("PHASE_MODAL_PROJECT_REQUIRED")),
                    {
                      type: "array",
                      min: 1,
                      message: L("PHASE_MODAL_PROJECT_REQUIRED"),
                    },
                  ]
                  : [required(L("PHASE_MODAL_PROJECT_REQUIRED"))]
              }
            >
              <Select
                mode={isTechnical ? "multiple" : undefined}
                placeholder={L("PHASE_MODAL_PROJECT_PLACEHOLDER")}
                allowClear
                showSearch
                filterOption={filterOptions}
                // disabled={!activeTownshipId || !!initialData?.id}
                disabled={isDeactivate}
              >
                {projects.map((p) => (
                  <Select.Option key={p.id} value={p.id}>
                    {p.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={L("PHASE_MODAL_NAME")}
              name="phaseName"
              rules={[required(L("PHASE_MODAL_NAME_REQUIRED")), maxLength(250)]}
            >
              <Input disabled={isDeactivate} placeholder={L("PHASE_MODAL_NAME_PLACEHOLDER")} />
            </Form.Item>

            <Form.Item label={L("PHASE_MODAL_TYPE")} name="phaseType">
              <Radio.Group disabled={!!initialData?.id} onChange={handlePhaseTypeChange}>
                <Space direction="vertical">
                  <Radio value={PhaseTypeEnum.Sales}>
                    {getPhaseTypeName(PhaseTypeEnum.Sales)}
                  </Radio>
                  <Radio value={PhaseTypeEnum.Technical}>
                    {getPhaseTypeName(PhaseTypeEnum.Technical)}
                  </Radio>
                </Space>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              label={L("PHASE_MODAL_DEFAULT_BUDGET")}
              name="defaultBudget"
              extra={
                <div className="budget-hint">
                  {L("PHASE_MODAL_BUDGET_HINT")}
                </div>
              }
            >
              <BudgetInputNumber disabled />
            </Form.Item>

            <Form.Item
              label={L("PROJECT_DETAIL_DESCRIPTION")}
              name="description"
              rules={[descriptionMax2000()]}
            >
              <Input.TextArea
                rows={3}
                placeholder={L("DESCRIPTION_PHASE_PLACEHOLDER")}
                disabled={isDeactivate}
              />
            </Form.Item>
            {!!initialData?.id && (
              <Form.Item label={L("CART_LIST_STATUS")} name="status">
                <Radio.Group>
                  <Space direction="vertical">
                    <Radio value={BudgetPhaseStatusEnum.Active}>
                      {getPhaseStatusName(BudgetPhaseStatusEnum.Active)}
                    </Radio>
                    <Radio value={BudgetPhaseStatusEnum.Inactive}>
                      {getPhaseStatusName(BudgetPhaseStatusEnum.Inactive)}
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>
            )}
            <div className="budget-mapping-divider">
              {L("PHASE_MODAL_MAPPING_DIVIDER")}
            </div>

            <BudgetScopeMapping
              projectIds={projectIdList}
              selectedBlocks={selectedBlocks}
              selectedProducts={selectedProducts}
              onChange={handleMappingChange}
              loading={isMappingLoading}
              isDetail={isDeactivate}
            />

            <div className="budget-footer-actions">
              <Button className="btn-budget-secondary" onClick={onCancel}>
                {L("BTN_CANCEL")}
              </Button>
              {isGranted(initialData?.id ? appPermissions.budgetPhase.update : appPermissions.budgetPhase.create) &&
                <Button
                  className="btn-budget-primary"
                  loading={submitting || budgetStore.isLoading}
                  disabled={submitting || budgetStore.isLoading}
                  htmlType="submit"
                >
                  {L(
                    initialData?.id
                      ? "PHASE_MODAL_BTN_UPDATE"
                      : "PHASE_MODAL_BTN_CREATE"
                  )}
                </Button>}
            </div>
          </Form>
        </Modal>
      )
    }
  )
)

export default withRouter(ModalCreateEditPhase)
