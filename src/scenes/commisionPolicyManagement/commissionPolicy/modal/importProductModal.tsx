import {
  CloseCircleOutlined,
  CloseOutlined,
  DownloadOutlined,
  InboxOutlined,
  LeftOutlined,
  SaveOutlined,
} from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Alert, Button, Card, Modal, Table, Tag, Upload, message } from "antd"
import React, { useMemo, useState } from "react"
import * as XLSX from "xlsx-js-style"
import { getApiServicesAppCommissionGetProducts } from "src/api/commission/commission"
import { buildGetProductsParams } from "../utils/productParams"
import "./style.less"

const { Dragger } = Upload

/** Same shape as the rows produced by AddProductModal (dsCan item). */
export interface CommissionProductRow {
  Ma: string
  tower: string
  MaSAP: string
  Ten: string
}

type Props = {
  maDA: number | undefined
  /** Selected towers (dsKhu items: { Ma, Ten, MaSAP }). Empty = whole project. */
  selectedTowers?: any[]
  visible: boolean
  onClose: () => void
  /** Same contract as AddProductModal.onSave: returns the full set of rows to keep. */
  onSave: (selectedItems: CommissionProductRow[]) => void
}

/** Row parsed directly from the uploaded Excel file, before validation. */
interface ParsedRow {
  codeSAP: string
}

/** Row rendered in the review table (parsed row + validation result). */
interface ReviewRow {
  key: string
  codeSAP: string
  name: string
  tower: string
  isValid: boolean
  errorMessage?: string
  matched?: CommissionProductRow
}

const TEMPLATE_HEADER_SAP = "Mã SAP"
const REVIEW_PAGE_SIZE = 10
/** Matches the app's primary brand color (@primary-color in styles/variable.less). */
const PRIMARY_COLOR_HEX = "961212"

const ImportProductModal: React.FC<Props> = ({
  maDA,
  selectedTowers = [],
  visible,
  onClose,
  onSave,
}) => {
  const [step, setStep] = useState<"upload" | "review">("upload")
  const [fileName, setFileName] = useState<string>("")
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([])
  const [uploadError, setUploadError] = useState<string>("")
  const [reviewRows, setReviewRows] = useState<ReviewRow[]>([])
  const [isLoadingReview, setIsLoadingReview] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  const resetState = () => {
    setStep("upload")
    setFileName("")
    setParsedRows([])
    setUploadError("")
    setReviewRows([])
    setCurrentPage(1)
  }

  const handleClose = () => {
    resetState()
    onClose()
  }

  // ── Step 1: download template (client-side only, no API call) ──────────
  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([{ [TEMPLATE_HEADER_SAP]: "" }])

    // Wider SAP code column so users have room to type/paste values comfortably.
    ws["!cols"] = [{ wch: 30 }]

    // Header cell styled with the app's primary (red) color, matching brand color.
    const headerCell = ws["A1"]
    if (headerCell) {
      headerCell.s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: PRIMARY_COLOR_HEX } },
        alignment: { horizontal: "center", vertical: "center" },
      }
    }

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Template")
    XLSX.writeFile(wb, "import_unit_template.xlsx")
  }

  // ── Step 1: parse uploaded file ──────────────────────────────────────
  const handleFileUpload = (file: File) => {
    setUploadError("")
    const reader = new FileReader()

    reader.onload = (e) => {
      const binaryStr = e.target?.result
      if (!binaryStr) {
        setUploadError(L("BUDGET_IMPORT_UNIT_ERROR_FILE_UNREADABLE"))
        return
      }

      try {
        const workbook = XLSX.read(binaryStr, { type: "binary" })
        const sheetName = workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json<any>(sheet, { raw: false })

        if (!rows || rows.length === 0) {
          setUploadError(L("BUDGET_IMPORT_UNIT_ERROR_EMPTY_FILE"))
          setParsedRows([])
          return
        }

        const hasExpectedColumns = Object.prototype.hasOwnProperty.call(
          rows[0],
          TEMPLATE_HEADER_SAP
        )

        if (!hasExpectedColumns) {
          setUploadError(L("BUDGET_IMPORT_UNIT_ERROR_WRONG_TEMPLATE"))
          setParsedRows([])
          return
        }

        const mapped: ParsedRow[] = rows
          .map((r: any) => ({
            codeSAP: String(r[TEMPLATE_HEADER_SAP] ?? "").trim(),
          }))
          // Skip fully blank rows
          .filter((r) => r.codeSAP !== "")

        if (mapped.length === 0) {
          setUploadError(L("BUDGET_IMPORT_UNIT_ERROR_EMPTY_FILE"))
          setParsedRows([])
          return
        }

        setFileName(file.name)
        setParsedRows(mapped)
      } catch (error) {
        console.error(error)
        setUploadError(L("BUDGET_IMPORT_UNIT_ERROR_PARSE_FAILED"))
        setParsedRows([])
      }
    }

    reader.readAsBinaryString(file)
    return false // Prevent antd's default upload behavior
  }

  // ── Step 1 -> Step 2: fetch valid products for the selected towers & validate ──
  const handleGoToReview = async () => {
    setIsLoadingReview(true)
    setStep("review")
    setCurrentPage(1)
    try {
      // Same params as AddProductModal: no towers selected => whole project.
      const res = await getApiServicesAppCommissionGetProducts(
        buildGetProductsParams(
          maDA,
          selectedTowers.map((tower) => tower.Ma).join(",") || undefined
        )
      )
      const apiProducts: CommissionProductRow[] = (res?.result || []).map(
        (product, index) => ({
          Ma: product.id?.toString() || index.toString(),
          tower: product.blockName || "",
          MaSAP: product.maSAP || "",
          Ten: product.name || "",
        })
      )

      // Index API products by normalized SAP code for O(1) lookup.
      const productsBySap = new Map<string, CommissionProductRow>()
      apiProducts.forEach((p) => {
        const key = (p.MaSAP || "").trim().toLowerCase()
        if (key) productsBySap.set(key, p)
      })

      const seenSap = new Set<string>()
      const rows: ReviewRow[] = parsedRows.map((row, index) => {
        const key = row.codeSAP.trim().toLowerCase()
        const base = { key: `row-${index}`, codeSAP: row.codeSAP, name: "", tower: "" }

        if (!row.codeSAP) {
          return {
            ...base,
            isValid: false,
            errorMessage: L("BUDGET_IMPORT_UNIT_ERROR_EMPTY_CODE"),
          }
        }

        if (seenSap.has(key)) {
          return {
            ...base,
            isValid: false,
            errorMessage: L("BUDGET_IMPORT_UNIT_ERROR_DUPLICATE"),
          }
        }
        seenSap.add(key)

        const matched = productsBySap.get(key)
        if (!matched) {
          return {
            ...base,
            isValid: false,
            errorMessage: L("BUDGET_IMPORT_UNIT_ERROR_NOT_IN_BLOCK"),
          }
        }

        return {
          ...base,
          codeSAP: matched.MaSAP,
          name: matched.Ten,
          tower: matched.tower,
          isValid: true,
          matched,
        }
      })

      // Keep the original order from the imported file (no error-first sorting).
      setReviewRows(rows)
    } catch (error) {
      console.error(error)
      message.error(L("ERROR_OCCURRED"))
      setReviewRows([])
    } finally {
      setIsLoadingReview(false)
    }
  }

  const handleBackToUpload = () => {
    setStep("upload")
    setReviewRows([])
  }

  const validRows = useMemo(() => reviewRows.filter((r) => r.isValid), [reviewRows])
  const errorCount = reviewRows.length - validRows.length

  // ── Step 2 -> Confirm: the imported list is authoritative and REPLACES ──
  // the current selection, same as AddProductModal / budget import.
  const handleConfirm = () => {
    if (validRows.length === 0) return

    // Dedupe in case the import file itself matched the same product twice.
    const importedMap = new Map<string, CommissionProductRow>()
    validRows.forEach((r) => importedMap.set(r.matched!.Ma, r.matched!))

    onSave(Array.from(importedMap.values()))
    handleClose()
  }

  const reviewColumns = [
    {
      title: L("TABLE_INDEX"),
      key: "index",
      width: 60,
      align: "center" as const,
      render: (_: any, __: any, index: number) =>
        (currentPage - 1) * REVIEW_PAGE_SIZE + index + 1,
    },
    {
      title: L("SAP_CODE"),
      dataIndex: "codeSAP",
      key: "codeSAP",
      width: 160,
    },
    {
      title: L("PRODUCT_NAME"),
      dataIndex: "name",
      key: "name",
      width: 160,
    },
    {
      title: L("TOWER_ZONE_NAME"),
      dataIndex: "tower",
      key: "tower",
      width: 150,
      render: (value: string) => value || "-",
    },
    {
      title: L("BUDGET_IMPORT_UNIT_STATUS"),
      key: "status",
      width: 110,
      align: "center" as const,
      render: (_: any, record: ReviewRow) =>
        record.isValid ? (
          <Tag color="success">{L("BUDGET_IMPORT_UNIT_STATUS_VALID")}</Tag>
        ) : (
          <Tag color="error">{L("BUDGET_IMPORT_UNIT_STATUS_ERROR")}</Tag>
        ),
    },
    {
      title: L("BUDGET_IMPORT_UNIT_ERROR_NOTE"),
      dataIndex: "errorMessage",
      key: "errorMessage",
      render: (value: string) => value || "-",
    },
  ]

  const towerTags = selectedTowers.map((t) => t.Ten || t.Ma)

  return (
    <Modal
      style={{ top: 10 }}
      width={1000}
      closable={false}
      open={visible}
      className="modal-custom"
      maskClosable={false}
      title={
        <div className="modal-title flex justify-content-between">
          {L("BUDGET_IMPORT_UNIT_MODAL_TITLE")}
          <CloseOutlined onClick={handleClose} />
        </div>
      }
      footer={
        step === "upload" ? (
          <div className="flex justify-content-end gap-1 pb-2 pr-3">
            <Button
              icon={<CloseCircleOutlined />}
              type="default"
              onClick={handleClose}
              className="mr-1 button-secondary"
            >
              {L("CLOSE")}
            </Button>
            <Button
              type="primary"
              onClick={handleGoToReview}
              disabled={parsedRows.length === 0 || !!uploadError}
              className="mr-1"
            >
              {L("BUDGET_IMPORT_UNIT_NEXT")}
            </Button>
          </div>
        ) : (
          <div className="flex justify-content-end gap-1 pb-2 pr-3">
            <Button
              icon={<LeftOutlined />}
              type="default"
              onClick={handleBackToUpload}
              className="mr-1 button-secondary"
            >
              {L("BUDGET_IMPORT_UNIT_BACK")}
            </Button>
            <Button
              type="primary"
              onClick={handleConfirm}
              icon={<SaveOutlined />}
              disabled={validRows.length === 0 || isLoadingReview}
              className="mr-1"
            >
              {L("BUDGET_IMPORT_UNIT_CONFIRM")}
            </Button>
          </div>
        )
      }
    >
      <Card>
        {step === "upload" && (
          <>
            <div className="mb-2">
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {L("BUDGET_IMPORT_UNIT_SELECTED_BLOCKS")}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {towerTags.length > 0 ? (
                  towerTags.map((name, idx) => (
                    <Tag key={idx} color="blue">
                      {name}
                    </Tag>
                  ))
                ) : (
                  <span style={{ color: "#8c8c8c" }}>
                    {L("BUDGET_IMPORT_UNIT_NO_BLOCK_SELECTED")}
                  </span>
                )}
              </div>
            </div>

            <Alert
              className="mb-2"
              type="warning"
              showIcon
              message={L("BUDGET_IMPORT_UNIT_WARNING")}
            />

            <div className="mb-2" style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
                {L("BUDGET_IMPORT_UNIT_DOWNLOAD_TEMPLATE")}
              </Button>
            </div>

            <Dragger multiple={false} fileList={[]} beforeUpload={handleFileUpload}>
              <div className="flex center-items center-content">
                <InboxOutlined
                  style={{ fontSize: "40px", color: "#6ebac4", marginRight: 10 }}
                />
                <span style={{ fontWeight: 600 }}>
                  {L("BUDGET_IMPORT_UNIT_UPLOAD_HINT")}
                </span>
              </div>
            </Dragger>

            {fileName && !uploadError && (
              <div style={{ marginTop: 8, color: "#52c41a" }}>
                {fileName} — {parsedRows.length} {L("BUDGET_IMPORT_UNIT_ROWS_PARSED")}
              </div>
            )}
            {uploadError && (
              <Alert className="mt-2" type="error" showIcon message={uploadError} />
            )}
          </>
        )}

        {step === "review" && (
          <>
            <div
              style={{
                padding: "0 8px 10px 8px",
                fontSize: "13px",
                color: "#666",
              }}
            >
              {L(
                "BUDGET_IMPORT_UNIT_SUMMARY",
                String(validRows.length),
                String(errorCount),
                String(reviewRows.length)
              )}
            </div>
            <Table
              columns={reviewColumns}
              dataSource={reviewRows}
              rowKey="key"
              size="small"
              loading={isLoadingReview}
              scroll={{ x: "max-content" }}
              rowClassName={(record: ReviewRow) =>
                record.isValid ? "" : "import-unit-error-row"
              }
              pagination={{
                pageSize: REVIEW_PAGE_SIZE,
                current: currentPage,
                onChange: (page) => setCurrentPage(page),
                showTotal: (total) =>
                  L("ITEMS_TOTAL_COUNT").replace("{total}", total.toString()),
                showSizeChanger: false,
              }}
            />
          </>
        )}
      </Card>
    </Modal>
  )
}

export default ImportProductModal
