import React, { useState, useEffect, useMemo, useRef } from "react"
import { Button, Card, Table } from "antd"
import { DeleteOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import AddBudgetBlockModal, { BudgetBlockDto } from "./addBlockModal"
import AddBudgetProductModal, { BudgetProductDto } from "./addProductModal"
import ImportBudgetProductModal from "./importProductModal"
import budgetService from "@services/budget/budgetService"
import "../../budget.less"

interface BudgetScopeMappingProps {
  /** Single project (Sales phase / Promotion). Kept for backward compatibility. */
  projectId?: number
  /** Multiple projects (Technical phase). Takes precedence over projectId. */
  projectIds?: number[]
  selectedBlocks: any[]
  selectedProducts: any[]
  onChange: (blocks: any[], products: any[]) => void
  isDetail?: boolean
  loading?: boolean
}

const BudgetScopeMapping: React.FC<BudgetScopeMappingProps> = ({
  projectId,
  projectIds,
  selectedBlocks,
  selectedProducts,
  onChange,
  isDetail = false,
  loading = false,
}) => {
  // Sub-modal visibility states
  const [blockModalVisible, setBlockModalVisible] = useState(false)
  const [productModalVisible, setProductModalVisible] = useState(false)
  const [importModalVisible, setImportModalVisible] = useState(false)
  const [allBlock, setAllBlock] = useState<BudgetBlockDto[]>([])

  // A stable key describing the currently selected projects. Used to drive the
  // fetch/prune effect without re-running on every render (the projectIds array
  // identity changes each render).
  const projectIdsKey = (
    projectIds && projectIds.length
      ? projectIds
      : projectId != null
        ? [projectId]
        : []
  )
    .slice()
    .sort((a, b) => a - b)
    .join(",")

  // Stable normalized list of project ids, only changes when projectIdsKey changes.
  const projectIdList = useMemo<number[]>(
    () =>
      projectIds && projectIds.length
        ? [...projectIds]
        : projectId != null
          ? [projectId]
          : [],
    [projectIdsKey]
  )

  // Refs to always read the latest values inside the effect without adding them
  // to the dependency array (which would cause an infinite loop).
  const prevProjectIdsRef = useRef<number[]>([])
  const allBlockRef = useRef<BudgetBlockDto[]>([])
  const selectedBlocksRef = useRef<any[]>(selectedBlocks)
  const selectedProductsRef = useRef<any[]>(selectedProducts)
  const onChangeRef = useRef(onChange)
  selectedBlocksRef.current = selectedBlocks
  selectedProductsRef.current = selectedProducts
  onChangeRef.current = onChange

  useEffect(() => {
    const syncProjects = async () => {
      const newIds = projectIdList
      const prevIds = prevProjectIdsRef.current
      const newSet = new Set(newIds)
      const removedIds = prevIds.filter((id) => !newSet.has(id))

      // Only prune the blocks/units that belong to the removed project(s).
      if (removedIds.length > 0) {
        const removedSet = new Set(removedIds)

        // Block ids that belonged to the removed projects. Use the previously
        // loaded block list (still contains removed projects) plus any selected
        // blocks that carry a projectId, as a safety net.
        const removedBlockIds = new Set<number>(
          (allBlockRef.current || [])
            .filter((b) => removedSet.has(b.projectId))
            .map((b) => b.id)
        )
        selectedBlocksRef.current
          .filter((b) => removedSet.has(b.projectId))
          .forEach((b) => removedBlockIds.add(b.id))

        const prunedBlocks = selectedBlocksRef.current.filter(
          (b) => !removedSet.has(b.projectId)
        )
        const prunedProducts = selectedProductsRef.current.filter(
          (p) => !removedBlockIds.has(p.blockId)
        )

        if (
          prunedBlocks.length !== selectedBlocksRef.current.length ||
          prunedProducts.length !== selectedProductsRef.current.length
        ) {
          onChangeRef.current(prunedBlocks, prunedProducts)
        }
      }

      // Refresh the block list for the current set of projects.
      if (newIds.length > 0) {
        try {
          const res = await budgetService.getBlockByProject({
            projectIds: newIds,
          })
          allBlockRef.current = res || []
          setAllBlock(res || [])
        } catch (error) {
          console.error(error)
          allBlockRef.current = []
          setAllBlock([])
        }
      } else {
        allBlockRef.current = []
        setAllBlock([])
      }

      prevProjectIdsRef.current = newIds
    }

    syncProjects()
  }, [projectIdsKey])

  const hasProjects = projectIdList.length > 0

  const handleDeleteBlock = (blockId: number) => {
    const updatedBlocks = selectedBlocks.filter((b) => b.id !== blockId)
    let updatedProducts = selectedProducts

    if (blockId) {
      updatedProducts = selectedProducts.filter((p) => p.blockId !== blockId)
    }
    onChange(updatedBlocks, updatedProducts)
  }

  const handleDeleteProduct = (productId: string) => {
    const updatedProducts = selectedProducts.filter((p) => p.id !== productId)
    onChange(selectedBlocks, updatedProducts)
  }

  const handleSaveBlocks = (items: any[]) => {
    const deletedBlocks = selectedBlocks.filter((b) => !items.some((item) => item.id === b.id))
    let updatedProducts = selectedProducts

    deletedBlocks.forEach((deletedBlock) => {
      updatedProducts = updatedProducts.filter((p) => p.blockId !== deletedBlock.id)
    })

    onChange(items, updatedProducts)
  }

  const handleSaveProducts = (items: BudgetProductDto[]) => {
    onChange(selectedBlocks, items)
  }

  const blockColumns = [
    // {
    //   title: L("TABLE_INDEX"),
    //   key: "index",
    //   width: 60,
    //   align: "center" as const,
    //   render: (text: any, record: any, index: number) => index + 1,
    // },
    {
      title: L("PHASE_MODAL_TABLE_BLOCK_CODE"),
      dataIndex: "id",
      key: "id",
    },
    {
      title: L("PHASE_MODAL_TABLE_SAP_CODE"),
      dataIndex: "codeSAP",
      key: "codeSAP",
    },
    {
      title: L("PHASE_MODAL_TABLE_TOWER_NAME"),
      dataIndex: "description",
      key: "name",
    },
    {
      title: "",
      key: "action",
      width: 50,
      align: "center" as const,
      render: (text: any, record: any) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          disabled={isDetail}
          onClick={() => handleDeleteBlock(record.id)}
        />
      ),
    },
  ]

  const productColumns = [
    // {
    //   title: L("TABLE_INDEX"),
    //   key: "index",
    //   width: 60,
    //   align: "center" as const,
    //   render: (text: any, record: any, index: number) => index + 1,
    // },
    {
      title: L("PHASE_MODAL_TABLE_TOWER_NAME"),
      dataIndex: "blockName",
      key: "blockName",
    },
    {
      title: L("PHASE_MODAL_TABLE_SAP_CODE"),
      dataIndex: "codeSAP",
      key: "codeSAP",
    },
    {
      title: L("PHASE_MODAL_TABLE_PRODUCT_NAME"),
      dataIndex: "name",
      key: "name",
    },
    {
      title: "",
      key: "action",
      width: 50,
      align: "center" as const,
      render: (text: any, record: any) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          disabled={isDetail}
          onClick={() => handleDeleteProduct(record.id)}
        />
      ),
    },
  ]

  return (
    <>
      <div className="budget-mapping-cards-container">
        {/* Block Card */}
        <Card style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span className="card-title">{L("PHASE_MODAL_TOWERS_TITLE")}</span>
              <span className="budget-hint">{L("BUDGET_SCOPE_EMPTY_TOWER")}</span>
            </div>
            {!isDetail && (
              <Button
                className="btn-budget-primary"
                disabled={!hasProjects}
                onClick={() => setBlockModalVisible(true)}
              >
                {L("PHASE_MODAL_BTN_ADD")}
              </Button>
            )}
          </div>
          <Table
            className="budget-mapping-table"
            columns={blockColumns}
            dataSource={selectedBlocks}
            rowKey="id"
            size="small"
            scroll={{ x: true }}
            pagination={{
              pageSize: 5,
              showTotal: (total) => L("ITEMS_TOTAL_COUNT").replace("{total}", total.toString()),
              showSizeChanger: false,
            }}
            loading={loading}
          />
        </Card>

        {/* Product Card */}
        <Card style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span className="card-title">{L("PHASE_MODAL_PRODUCTS_TITLE")}</span>
              <span className="budget-hint">{L("BUDGET_SCOPE_EMPTY_PRODUCT")}</span>
            </div>
            {!isDetail && (
              <div style={{ display: "flex", gap: 8 }}>
                <Button
                  className="btn-budget-secondary"
                  disabled={!hasProjects}
                  onClick={() => setImportModalVisible(true)}
                >
                  {L("BUDGET_IMPORT_UNIT_BTN")}
                </Button>
                <Button
                  className="btn-budget-primary"
                  disabled={!hasProjects}
                  onClick={() => setProductModalVisible(true)}
                >
                  {L("PHASE_MODAL_BTN_ADD")}
                </Button>
              </div>
            )}
          </div>
          <Table
            className="budget-mapping-table"
            columns={productColumns}
            dataSource={selectedProducts}
            rowKey="id"
            size="small"
            scroll={{ x: true }}
            pagination={{
              pageSize: 5,
              showTotal: (total) => L("ITEMS_TOTAL_COUNT").replace("{total}", total.toString()),
              showSizeChanger: false,
            }}
            loading={loading}
          />
        </Card>
      </div>

      {/* Sub-modals for adding projects, blocks & products */}
      {blockModalVisible && (
        <AddBudgetBlockModal
          projectIds={projectIdList}
          visible={blockModalVisible}
          onClose={() => setBlockModalVisible(false)}
          onSave={handleSaveBlocks}
          preSelectedItems={selectedBlocks}
        />
      )}

      {productModalVisible && (
        <AddBudgetProductModal
          selectedBlocks={selectedBlocks.length > 0 ? selectedBlocks : allBlock}
          visible={productModalVisible}
          onClose={() => setProductModalVisible(false)}
          onSave={handleSaveProducts}
          preSelectedItems={selectedProducts}
        />
      )}

      {importModalVisible && (
        <ImportBudgetProductModal
          selectedBlocks={selectedBlocks.length > 0 ? selectedBlocks : allBlock}
          visible={importModalVisible}
          onClose={() => setImportModalVisible(false)}
          onSave={handleSaveProducts}
        />
      )}
    </>
  )
}

export default BudgetScopeMapping
