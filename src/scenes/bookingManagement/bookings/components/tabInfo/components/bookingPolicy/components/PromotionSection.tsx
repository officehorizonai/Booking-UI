import { FileTextOutlined, HolderOutlined, InfoCircleOutlined } from "@ant-design/icons"
import type { DragEndEvent } from "@dnd-kit/core"
import { DndContext } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { L } from "@lib/abpUtility"
import { PromotionCalculationTypeEnum } from "@lib/enum"
import { formatNumber } from "@lib/helper"
import { Button, Checkbox, Form, message, notification, Radio, Table, Tag, Tooltip } from "antd"
import { useWatch } from "antd/es/form/Form"
import type { ColumnsType } from "antd/es/table"
import React, { MutableRefObject, useContext, useEffect, useMemo, useRef, useState } from "react"
import VoucherCheckModal from "./voucherCheckModal"
import AppConsts from "@lib/appconst"
import {
  getPromotionAmount as getAmount,
  renderClosedBudgetWarning,
} from "../../../../closedPromotionWarning"

interface Props {
  promotions: any[]
  disabled: boolean
  form: any
  calcResult?: any
  loading?: boolean
  /** đánh dấu user đã chủ động thay đổi → bật để BookingPolicy tính lại */
  userEditedRef?: MutableRefObject<boolean>
  onOpenQuote?: () => void
}

// ---------- RowContext ----------
interface RowContextProps {
  setActivatorNodeRef?: (element: HTMLElement | null) => void
  listeners?: SyntheticListenerMap
}

const RowContext = React.createContext<RowContextProps>({})

// Cờ disabled cho phần drag, truyền xuống SortableRow & DragHandle
const SortableDisabledContext = React.createContext<boolean>(false)

const DragHandle: React.FC = () => {
  const { setActivatorNodeRef, listeners } = useContext(RowContext)
  const disabled = useContext(SortableDisabledContext)
  return (
    <Button
      type="text"
      size="small"
      icon={<HolderOutlined style={{ fontSize: 20 }} />}
      style={{ cursor: disabled ? "not-allowed" : "row-resize" }}
      ref={setActivatorNodeRef}
      disabled={disabled}
      {...(disabled ? {} : listeners)}
    />
  )
}

// ---------- Sortable Row ----------
interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  "data-row-key": string
}

const SortableRow: React.FC<RowProps> = (props) => {
  const sortableDisabled = useContext(SortableDisabledContext)
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props["data-row-key"], disabled: sortableDisabled })

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: "relative", zIndex: 9999 } : {}),
  }

  const contextValue = useMemo<RowContextProps>(
    () => ({ setActivatorNodeRef, listeners }),
    [setActivatorNodeRef, listeners]
  )

  return (
    <RowContext.Provider value={contextValue}>
      <tr {...props} ref={setNodeRef} style={style} {...attributes} />
    </RowContext.Provider>
  )
}

/** Đánh sortOrder (1-based) theo vị trí trong mảng */
const withSortOrder = (list: any[]) =>
  list.map((item, index) => ({ ...item, sortOrder: index + 1 }))

/**
 * Promotion đã lưu trên booking (getDetail) nhưng KHÔNG còn trong danh sách
 * GetApplicablePromotions (CTKM đã đóng) → vẫn hiển thị trong bảng, vẫn cho
 * tick/untick/kéo thả. Khi cột Số tiền của CTKM này thay đổi (tick lại với giá
 * trị > 0, hoặc đổi vị trí làm số tiền đổi) → cảnh báo dùng ngân sách phát sinh.
 */
const toClosedRow = (sp: any) => ({
  ...sp,
  _rowKey: sp.id ?? `closed-${sp.sortOrder}`,
  _closed: true,
})

// ---------- Main component ----------
const PromotionSection: React.FC<Props> = ({
  promotions,
  disabled,
  form,
  calcResult,
  loading,
  userEditedRef,
  onOpenQuote,
}) => {
  // setFieldsValue KHÔNG trigger onValuesChange của Form, nên các thao tác
  // check/uncheck, thêm/xoá voucher, kéo thả trong bảng phải tự đánh dấu
  // userEdited để BookingPolicy biết cần tính lại.
  const markUserEdited = () => {
    if (userEditedRef) userEditedRef.current = true
  }
  const [items, setItems] = useState<any[]>([])
  const [voucherModalVisible, setVoucherModalVisible] = useState(false)
  const [voucherRecord, setVoucherRecord] = useState<any>(null)
  // Số tiền đã lưu (lúc getDetail) của từng CTKM đã đóng (key = id).
  // Dùng làm mốc so sánh: số tiền mới khác mốc này → cảnh báo.
  const closedAmountRef = useRef<Map<any, number>>(new Map())
  const selectedPromotions: any[] = useWatch("promotions", form) || []
  const cartId = useWatch("cartId", form)
  const checkedIds = selectedPromotions.map((p: any) => p.id)

  // Thông tin định danh (CCCD/SĐT) của KH trên booking — dùng để kiểm tra voucher.
  // Edit: field "customers"; tạo mới: field "createCustomers".
  const editCustomers: any[] = useWatch("customers", form) || []
  const createCustomers: any[] = useWatch("createCustomers", form) || []
  // customerIdentity giữ thêm "key" (id KH) để phân biệt xoá KH vs sửa CCCD/SĐT.
  const customerIdentity = useMemo(() => {
    const list = editCustomers.length ? editCustomers : createCustomers
    return (list || []).map((item: any, idx: number) => {
      const cus = item?.customer ?? item
      const phoneNumber =
        item?.phoneNumber ??
        cus?.customerPhoneNumbers?.find((p: any) => p?.isPrimary)?.phoneNumber ??
        cus?.customerPhoneNumbers?.[0]?.phoneNumber ??
        cus?.primaryPhoneNumber ??
        null
      const customerId = cus?.id ?? cus?.fromCustomerId ?? item?.id ?? null
      return {
        key: customerId ?? `idx-${idx}`,
        customerId,
        fullName: cus?.fullName ?? item?.name ?? null,
        identityCardNumber: cus?.identifierCardNumber ?? null,
        phoneNumber,
      }
    })
  }, [editCustomers, createCustomers])
  // Danh sách khách gửi lên ValidateVoucherWithIdentityInformation.
  // Giữ đúng thứ tự trên màn hình và KHÔNG lọc khách thiếu CCCD/SĐT:
  // BE đánh số "Khách hàng {n}" theo vị trí trong mảng, thiếu thông tin cũng là một kết quả.
  const ownerCustomers = useMemo(
    () =>
      customerIdentity.map((c) => ({
        customerId: c.customerId,
        fullName: c.fullName,
        identityCardNumber: c.identityCardNumber,
        phoneNumber: c.phoneNumber,
      })),
    [customerIdentity]
  )

  // Gỡ toàn bộ voucher (bỏ voucherCode + un-check) khi user xoá KH hoặc sửa
  // CCCD/SĐT ở MH Edit — vì voucher được xác thực gắn với thông tin định danh KH.
  const clearAllVouchers = () => {
    const current: any[] = form.getFieldValue("promotions") || []
    if (!current.some((p: any) => p.voucherCode)) return
    // Un-check các promotion có voucher (form "promotions" chỉ chứa promotion đang chọn)
    markUserEdited()
    form.setFieldsValue({
      promotions: current.filter((p: any) => !p.voucherCode),
    })
    // Xoá voucherCode hiển thị trong bảng
    setItems((prev) =>
      prev.map((item) =>
        item.voucherCode ? { ...item, voucherCode: undefined } : item
      )
    )
    message.warning(L("BOOKING_DETAIL_VOUCHER_REMOVED_DUE_TO_CUSTOMER_CHANGE"))
  }

  const prevCustomerIdentityRef = useRef<
    { key: any; identityCardNumber: any; phoneNumber: any }[] | null
  >(null)

  // Dùng JSON.stringify làm deps để tránh effect bắn lại mỗi render do
  // useWatch trả về object/array reference mới dù giá trị không đổi.
  const customerIdentityKey = JSON.stringify(customerIdentity)

  useEffect(() => {
    const prev = prevCustomerIdentityRef.current
    prevCustomerIdentityRef.current = customerIdentity
    // Lần đầu (mount/load detail) → chỉ lưu baseline, không xử lý
    if (prev === null) return
    // Chỉ áp dụng ở chế độ chỉnh sửa (view mode: disabled = true)
    if (disabled) return

    const curByKey = new Map(customerIdentity.map((c) => [c.key, c]))
    // Xoá KH: có key ở baseline nhưng không còn trong danh sách hiện tại.
    // Không cần userEdited vì xoá KH dùng setFieldsValue (không bắn onValuesChange).
    const removedCustomer = prev.some((pc) => !curByKey.has(pc.key))

    // Sửa CCCD/SĐT của KH đang tồn tại → chỉ áp dụng khi userEdited=true để loại
    // trừ luồng load/unmask (getDetail viewFull) vốn cũng đổi giá trị SĐT/CCCD
    // (mask → thật) nhưng không phải thao tác của user.
    // Nếu phone cũ có dấu '*' (đang bị mask) → bỏ qua thay đổi phone đó vì đây
    // là luồng unmask chứ không phải user nhập số mới.
    const isMasked = (value: string | null | undefined) =>
      typeof value === "string" && value.includes("*")

    const editedIdentity =
      !!userEditedRef?.current &&
      prev.some((pc) => {
        const cur = curByKey.get(pc.key)
        if (!cur) return false
        const cccdChanged = cur.identityCardNumber !== pc.identityCardNumber
        const phoneChanged =
          cur.phoneNumber !== pc.phoneNumber &&
          !isMasked(pc.phoneNumber) &&
          !isMasked(cur.phoneNumber)
        return cccdChanged || phoneChanged
      })

    if (removedCustomer || editedIdentity) {
      clearAllVouchers()
    }
  }, [customerIdentityKey, disabled])

  useEffect(() => {
    // GetApplicablePromotions KHÔNG trả voucherCode → merge lại voucherCode đã có
    // trong form (đến từ getDetail / voucher modal) để không mất khi hiển thị.
    const currentSelected: any[] = form.getFieldValue("promotions") || []

    // Tạo map để lookup nhanh từ applicable list
    const applicableMap = new Map(
      (promotions || []).map((p, i) => [p.id, { ...p, _rowKey: p.id ?? `row-${i}` }])
    )

    // Các item đang được chọn (từ getDetail) → giữ đúng thứ tự lưu, đặt lên đầu.
    // Item có trong applicable list → lấy data mới từ API.
    // Item KHÔNG còn trong applicable list (CTKM đã đóng) → giữ nguyên data từ
    // getDetail, đánh dấu _closed và lưu số tiền baseline để so sánh về sau.
    const selectedItems = currentSelected.map((sp: any) => {
      const base = applicableMap.get(sp.id)
      if (!base) {
        if (!closedAmountRef.current.has(sp.id)) {
          closedAmountRef.current.set(sp.id, getAmount(sp))
        }
        return toClosedRow(sp)
      }
      return {
        ...base,
        ...(sp.voucherCode ? { voucherCode: sp.voucherCode } : {}),
        ...(sp.cashAmount ? { amount: sp.cashAmount } : {}),
      }
    })

    // Các item chưa được chọn → xếp sau, theo thứ tự trả về từ API
    const selectedIds = new Set(currentSelected.map((sp: any) => sp.id))
    const unselectedItems = (promotions || [])
      .filter((p) => !selectedIds.has(p.id))
      .map((p, i) => ({ ...p, _rowKey: p.id ?? `row-${i}` }))

    setItems([...selectedItems, ...unselectedItems])
  }, [promotions])

  // Merge thông tin tính toán từ calcResult.promotions vào items
  useEffect(() => {
    if (!calcResult) return
    // Untick hết CTKM → promotions rỗng: vẫn chạy để tự đóng warning đang hiện
    if (!calcResult.promotions?.length) {
      warnClosedPromotionAmountChanged([])
      return
    }
    setItems((prev) =>
      prev.map((item) => {
        const updated = calcResult.promotions.find((r: any) => r.id === item.id)
        // giữ lại voucherCode & isVerify hiện có (calcResult không mang các field này)
        return updated
          ? {
            ...item,
            ...updated,
            voucherCode: item.voucherCode,
            isVerify: item.isVerify,
            _rowKey: item._rowKey,
            _closed: item._closed,
          }
          : item
      })
    )
    warnClosedPromotionAmountChanged(calcResult.promotions)
  }, [calcResult])

  /**
   * So sánh số tiền mới (từ CalculatePromotions) với số tiền đã lưu lúc getDetail
   * của các CTKM đã đóng. Lệch và số tiền mới > 0 → cảnh báo dùng ngân sách phát sinh.
   * Untick (không có trong calc) hoặc số tiền về đúng số đã lưu → tự đóng warning.
   */
  const warnClosedPromotionAmountChanged = (calcPromotions: any[]) => {
    // Chỉ cảnh báo khi user chủ động thao tác (bỏ qua snapshot lúc load detail)
    if (!userEditedRef?.current) return
    const currentSelected: any[] = form.getFieldValue("promotions") || []
    const selectedIds = new Set(currentSelected.map((p: any) => p.id))
    items
      .filter((item) => item._closed)
      .forEach((item) => {
        const notiKey = `closed-promotion-${item.id}`
        const updated = selectedIds.has(item.id)
          ? calcPromotions.find((r: any) => r.id === item.id)
          : undefined
        const nextAmount = updated ? getAmount(updated) : 0
        const savedAmount = closedAmountRef.current.get(item.id)
        const deviated =
          savedAmount !== undefined && nextAmount > 0 && nextAmount !== savedAmount
        if (!deviated) {
          // Về đúng giá đã lưu hoặc đã untick → đóng warning nếu đang hiện
          notification.destroy(notiKey)
          return
        }
        notification.warning({
          key: notiKey,
          message: L("BOOKING_PROMOTION_CLOSED_BUDGET_CHANGED_TITLE"),
          description: renderClosedBudgetWarning(item.programName),
          // Giữ warning cho đến khi user sửa về đúng giá / untick (tự đóng) hoặc tự tắt
          duration: 0,
        })
      })
  }

  // Đồng bộ voucherCode từ selectedPromotions (getDetail / thêm-xoá voucher) vào items.
  // Chạy sau khi promotions hoặc selectedPromotions thay đổi để tránh mất voucherCode
  // khi GetApplicablePromotions load sau hoặc trước khi form set giá trị.
  useEffect(() => {
    setItems((prev) => {
      const selectedById = new Map(selectedPromotions.map((sp: any) => [sp.id, sp]))
      const synced = prev.map((item) => {
        const selected = selectedById.get(item.id)
        // Nếu promotion đang được chọn → voucherCode lấy theo form (nguồn sự thật)
        return selected ? { ...item, voucherCode: selected.voucherCode } : item
      })
      // Promotion đang chọn trong form nhưng chưa có trong bảng (getDetail set form
      // SAU khi GetApplicablePromotions trả về) → thêm vào dạng CTKM đã đóng, đặt lên đầu.
      const existingIds = new Set(synced.map((i) => i.id))
      const missing = selectedPromotions
        .filter((sp: any) => !existingIds.has(sp.id))
        .map((sp: any) => {
          if (!closedAmountRef.current.has(sp.id)) {
            closedAmountRef.current.set(sp.id, getAmount(sp))
          }
          return toClosedRow(sp)
        })
      return missing.length ? [...missing, ...synced] : synced
    })
  }, [
    JSON.stringify(selectedPromotions.map((p: any) => [p.id, p.voucherCode])),
  ])

  const handleCheckChange = (record: any, checked: boolean) => {
    if (checked && record.isVerify && !record.voucherCode) {
      // Mở modal xác nhận voucher thay vì thêm trực tiếp
      setVoucherRecord(record)
      setVoucherModalVisible(true)
      return
    }
    const current: any[] = form.getFieldValue("promotions") || []
    const next = sortByTableOrder(
      checked
        ? [...current, record]
        : current.filter((p: any) => p.id !== record.id)
    )
    markUserEdited()
    form.setFieldsValue({ promotions: next })
  }

  // Sắp xếp danh sách đã chọn theo thứ tự hiển thị của bảng (đã manual sort)
  // và đánh lại sortOrder để lúc lưu gửi đúng thứ tự
  const sortByTableOrder = (list: any[], tableItems: any[] = items) => {
    const order = new Map(tableItems.map((item, i) => [item.id, i]))
    return withSortOrder(
      [...list].sort(
        (a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity)
      )
    )
  }

  const handleVoucherOk = (voucherCode: string, _voucherInfo: any) => {
    if (!voucherRecord) return
    const current: any[] = form.getFieldValue("promotions") || []
    const recordWithVoucher = { ...voucherRecord, voucherCode }
    markUserEdited()
    form.setFieldsValue({
      promotions: sortByTableOrder([...current, recordWithVoucher]),
    })
    // Cập nhật voucherCode vào items để hiển thị trên bảng
    setItems((prev) =>
      prev.map((item) =>
        item.id === voucherRecord.id ? { ...item, voucherCode } : item
      )
    )
    setVoucherModalVisible(false)
    setVoucherRecord(null)
  }

  const handleVoucherCancel = () => {
    setVoucherModalVisible(false)
    setVoucherRecord(null)
  }

  const handleRemoveVoucher = (record: any) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === record.id ? { ...item, voucherCode: undefined } : item
      )
    )
    const current: any[] = form.getFieldValue("promotions") || []
    markUserEdited()
    form.setFieldsValue({
      promotions: current.map((p: any) =>
        p.id === record.id ? { ...p, voucherCode: undefined } : p
      ),
    })
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (active.id !== over?.id && over) {
      const oldIndex = items.findIndex((i) => i._rowKey === active.id)
      const newIndex = items.findIndex((i) => i._rowKey === over.id)
      if (oldIndex !== -1 && newIndex !== -1) {
        const newItems = arrayMove(items, oldIndex, newIndex)
        setItems(newItems)
        const current: any[] = form.getFieldValue("promotions") || []
        if (current.length > 0) {
          // Giữ nguyên item trong form (voucherCode, cashAmount...), chỉ đổi thứ tự
          markUserEdited()
          form.setFieldsValue({ promotions: sortByTableOrder(current, newItems) })
        }
      }
    }
  }

  const columns: ColumnsType<any> = [
    {
      key: "sort",
      width: 48,
      align: "center",
      render: () => <DragHandle />,
    },
    {
      title: L("BOOKING_COL_APPLY"),
      key: "apply",
      width: 90,
      align: "center",
      render: (_: any, record: any) => (
        <Checkbox
          checked={checkedIds.includes(record.id)}
          disabled={disabled}
          onChange={(e) => handleCheckChange(record, e.target.checked)}
        />
      ),
    },
    {
      title: L("BOOKING_COL_PROMOTION_NAME"),
      key: "name",
      render: (_: any, record: any) => {
        const isChecked = checkedIds.includes(record.id)
        return (
          <>
            <div style={{ fontWeight: 500 }}>
              {record.programName}
              {record._closed && (
                <Tooltip title={L("BOOKING_PROMOTION_CLOSED_TOOLTIP")}>
                  <InfoCircleOutlined style={{ marginLeft: 6, color: "#8c8c8c" }} />
                </Tooltip>
              )}
            </div>
            {record.isVerify && (
              <div>
                {record.voucherCode ? (

                  <div>
                    {L("PROMOTION_VOUCHER_CODE")}: {" "}
                    <Tag
                      color="blue"
                      closable={!isChecked && !disabled}
                      onClose={(e) => {
                        e.preventDefault()
                        handleRemoveVoucher(record)
                      }}
                    >
                      {record.voucherCode}
                    </Tag>
                  </div>
                ) : (
                  <span style={{ fontSize: 11, color: "#8c8c8c" }}>
                    {L("PROMOTION_STATUS_VERIFIED")}
                  </span>
                )}
              </div>
            )}
          </>
        )
      },
    },
    {
      title: L("BOOKING_COL_DISCOUNT_TYPE"),
      key: "promotionTypeName",
      dataIndex: "promotionTypeName",
      width: 100,
      render: (promotionTypeName: any) => promotionTypeName,
    },
    {
      title: L("BOOKING_COL_DISCOUNT_VALUE"),
      key: "cashAmount",
      align: "right",
      width: 130,
      render: (_: any, record: any) => (
        <span>
          {record.discountRate
            ? formatNumber(record.discountRate) + "%"
            : formatNumber(record.cashAmount)}
        </span>
      ),
    },
    {
      title: L("BOOKING_COL_DISCOUNT_AMOUNT"),
      key: "cashAmount",
      align: "right",
      width: 130,
      render: (_: any, record: any) =>
        checkedIds.includes(record.id) ? (
          <span style={{ color: "#b32424", fontWeight: 600 }}>
            {formatNumber(record.cashAmount || record?.amount)}
          </span>
        ) : (
          "–"
        ),
    },
  ]


  const getVal = (camelKey: string, pascalKey: string) => {
    if (!calcResult) return 0
    return calcResult[camelKey] ?? calcResult[pascalKey] ?? 0
  }

  const formatRate = (val: any) => {
    if (val === null || val === undefined || val === "") return "0%"
    const num = Number(val)
    if (isNaN(num)) return `${val}%`
    const percentage = num > 0 && num < 1 ? num * 100 : num
    return `${formatNumber(percentage)}%`
  }

  const totalPromotionDiscountRate = getVal("totalPromotionDiscountRate", "TotalPromotionDiscountRate")
  const totalPromotionCash = getVal("totalPromotionCash", "TotalPromotionCash")
  const totalPromotion = calcResult?.totalPromotion ?? calcResult?.TotalPromotion ?? (totalPromotionDiscountRate + totalPromotionCash)
  const totalValueAfterPromotion = getVal("totalValueAfterPromotion", "TotalValueAfterPromotion")

  const vatRate = getVal("vatRate", "VATRate")
  const vatAmount = getVal("vatAmount", "VATAmount")

  const maintainaceFeeRate = getVal("maintainaceFeeRate", "MaintainaceFeeRate")
  const maintainaceFee = getVal("maintainaceFee", "MaintainaceFee")

  // Tổng giá trị căn hộ (đã gồm VAT) = Giá trị sau CKKM + VAT
  const totalUnitValueIncludedVAT = totalValueAfterPromotion + vatAmount
  const totalValueContract = getVal("totalValueContract", "TotalValueContract")

  return (
    <div className="booking-policy-section">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div className="booking-policy-section-title" style={{ margin: 0 }}>
          {L("BOOKING_SECTION_TITLE", "Chương Trình Khuyến Mãi / Chiết Khấu Ưu Đãi")}
        </div>

        <Form.Item
          name="promotionOptionId"
          style={{ marginBottom: 0 }}
          initialValue={PromotionCalculationTypeEnum.ADDITIVE}
          {...AppConsts.formVerticalLayout}
        >
          <Radio.Group disabled={disabled}>
            <Radio value={PromotionCalculationTypeEnum.CASCADING}>
              {L("BOOKING_DETAIL_PROMOTION_CALC_CUMULATIVE", "Cộng dồn")}
            </Radio>
            <Radio value={PromotionCalculationTypeEnum.ADDITIVE}>
              {L("BOOKING_DETAIL_PROMOTION_CALC_SEQUENTIAL", "Luỹ tiến theo thứ tự CKKM")}
            </Radio>
          </Radio.Group>
        </Form.Item>
      </div>

      {/* Voucher Check Modal for isVerify promotions */}
      <VoucherCheckModal
        visible={voucherModalVisible}
        onCancel={handleVoucherCancel}
        cartId={cartId}
        onOk={handleVoucherOk}
        allPromotions={items}
        ownerCustomers={ownerCustomers}
      />

      {/* Hidden field để useWatch reactive với form store */}
      <Form.Item name="promotions" hidden>
        <input />
      </Form.Item>

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        {/* 60% — bảng promotions */}
        <div style={{ flex: "1 1 60%", minWidth: 0 }}>
          <SortableDisabledContext.Provider value={disabled}>
            <DndContext
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={disabled ? undefined : onDragEnd}
            >
              <SortableContext
                items={items.map((i) => i._rowKey)}
                strategy={verticalListSortingStrategy}
              >
                <Table
                  rowKey="_rowKey"
                  components={{ body: { row: SortableRow } }}
                  columns={columns}
                  dataSource={items}
                  size="small"
                  pagination={false}
                  loading={loading}
                  className={`w-100 ${!disabled ? "dnd-table" : ""}`}
                  rowClassName={(record) =>
                    checkedIds.includes(record.id) ? "promotion-row-checked" : ""
                  }
                  locale={{ emptyText: L("NO_DATA") }}
                />
              </SortableContext>
            </DndContext>
          </SortableDisabledContext.Provider>
        </div>

        {/* 40% — Bảng Báo Giá card */}
        <div style={{ flex: "0 0 380px", maxWidth: "42%", minWidth: 320 }}>
          <div className="quote-summary-card">
            <div className="quote-summary-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <span>{L("QUOTE_TABLE")}</span>
              {onOpenQuote && (
                <Button
                  type="default"
                  size="small"
                  icon={<FileTextOutlined />}
                  onClick={() => onOpenQuote()}
                >
                  {L("BOOKING_QUOTE_VIEW_BTN")}
                </Button>
              )}
            </div>
            <div className="quote-summary-grid">
              {/* Row 1 */}
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("BOOKING_TOTAL_DISCOUNT_RATE")}
                </span>
                <div className="quote-summary-box">
                  {formatNumber(totalPromotionDiscountRate)}
                </div>
              </div>
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("BOOKING_TOTAL_DISCOUNT_CASH")}
                </span>
                <div className="quote-summary-box">
                  {formatNumber(totalPromotionCash)}
                </div>
              </div>

              {/* Row 2 */}
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("TOTAL_DISCOUNT")}
                  <span className="label-sub-gray"> (  {L("_%_AND_CASH")})</span>
                </span>
                <div className="quote-summary-box">
                  {formatNumber(totalPromotion)}
                </div>
              </div>
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("PRICE_AFTER_CKKM")}
                  <span className="label-sub-red"> ({L("_NOT_VAT")})</span>
                </span>
                <div className="quote-summary-box highlight-red">
                  {formatNumber(totalValueAfterPromotion)}
                </div>
              </div>

              {/* Row 3 */}
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("VAT_RATE_LABEL")}
                </span>
                <div className="quote-summary-box">
                  {formatRate(vatRate)}
                </div>
              </div>
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("VAT_AMOUNT_LABEL")}
                </span>
                <div className="quote-summary-box">
                  {formatNumber(vatAmount)}
                </div>
              </div>

              {/* Row 4 */}
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("KPBT_RATE_LABEL")}
                </span>
                <div className="quote-summary-box">
                  {formatRate(maintainaceFeeRate)}
                </div>
              </div>
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("KPBT_AMOUNT_LABEL")}
                </span>
                <div className="quote-summary-box">
                  {formatNumber(maintainaceFee)}
                </div>
              </div>

              {/* Row 5 */}
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("TOTAL_UNIT_VALUE")}
                  <span className="label-sub-red"> ({L("INCLUDED_VAT")})</span>
                </span>
                <div className="quote-summary-box highlight-red">
                  {formatNumber(totalUnitValueIncludedVAT)}
                </div>
              </div>
              <div className="quote-summary-field">
                <span className="quote-summary-label">
                  {L("TOTAL_SALE_CONTRACT_VALUE")}
                  <span className="label-sub-red"> ({L("VAT_AND_MAINTAINANCE_FEE")})</span>
                </span>
                <div className="quote-summary-box highlight-red">
                  {formatNumber(totalValueContract)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PromotionSection
