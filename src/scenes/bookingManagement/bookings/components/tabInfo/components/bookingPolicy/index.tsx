import React, { MutableRefObject, useEffect, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import { Modal } from "antd"
import { useWatch } from "antd/es/form/Form"
import dayjs from "dayjs"
import { sanitizeHtml } from "@lib/helper"

import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import QuotationStore from "@stores/quotation/quotationStore"
import Stores from "@stores/storeIdentifier"
import quotationService from "@services/quotation/quotationService"
import budgetService from "@services/budget/budgetService"

import SalePolicySection from "./components/SalePolicySection"
import PromotionSection from "./components/PromotionSection"
import PaymentScheduleSection from "./components/PaymentScheduleSection"
import "./components/style.less"
interface IProps {
  appDataStore?: AppDataStore
  bookingStore?: BookingStore
  quotationStore?: QuotationStore
  disabled: boolean
  form: any
  detailData: any
  /** true khi người dùng đã chủ động thay đổi giá trị form (không tính setFieldsValue) */
  userEditedRef?: MutableRefObject<boolean>
  onOpenQuote?: () => void
  onQuoteDataChange?: (data: {
    calcResult: any
    paymentSchedules: any[]
    /** Response GetApplicablePromotions — dùng khi save để nhận diện CTKM đã đóng */
    applicablePromotions: any[]
  }) => void
}

const BookingPolicy = inject(Stores.AppDataStore, Stores.BookingStore, Stores.QuotationStore)(
  observer(({ disabled, detailData, ...props }: IProps) => {
    const [promotions, setPromotions] = useState<any[]>([])
    const [paymentSchedules, setPaymentSchedules] = useState<any[]>([])
    const [bankSupports, setBankSupports] = useState<any[]>([])
    const [paymentCases, setPaymentCases] = useState<any[]>([])
    const [calcResult, setCalcResult] = useState<any>(null)
    const [loadingPromotion, setLoadingPromotion] = useState(false)
    const [loadingApplicable, setLoadingApplicable] = useState(false)
    const [loadingSchedule, setLoadingSchedule] = useState(false)

    const [descModal, setDescModal] = useState<{ title: string; content: string } | null>(null)

    // ─── Guard chống gọi API khi init từ detailData ───────────────────────────
    // Khi getDetail: chỉ dùng dữ liệu bidding (snapshot) từ response, KHÔNG gọi
    // calculate. Chỉ khi user chủ động thay đổi giá trị form mới bắt đầu tính lại.
    //
    // Trước đây dùng counter "skip 1 lần" nhưng không đáng tin: setFieldsValue làm
    // useWatch cập nhật qua nhiều render khác nhau → effect chạy nhiều lần, guard
    // chỉ chặn được lần đầu nên vẫn lọt calculate. Thay bằng cờ userEdited (bật qua
    // onValuesChange của Form — antd chỉ gọi khi user tương tác, không gọi khi
    // setFieldsValue) → gate ổn định, không phụ thuộc số lần render.
    const localUserEditedRef = useRef(false)
    const userEditedRef = props.userEditedRef ?? localUserEditedRef
    const calcResultRef = useRef<any>(null)

    const cartId = useWatch("cartId", props.form)
    const salesPolicyId = useWatch("salesPolicyId", props.form)
    const maSAP = useWatch(["unit", "maSAP"], props.form)
    const bookingDate = useWatch("bookingDate", props.form)
    const unitPrice = useWatch(["unit", "price"], props.form)
    const promotionOptionId = useWatch(["promotionOptionId"], props.form)
    const selectedPromotions: any[] = useWatch("promotions", props.form) || []
    const paymentCaseId = useWatch("paymentCaseId", props.form)
    const isRound = useWatch("promotionRounding", props.form)
    const promotionOther = useWatch("promotionOther", props.form)

    // Track detailData.id để biết khi nào là lần init mới
    const prevDetailIdRef = useRef<any>(undefined)
    // Đánh số request CalculatePromotions → bỏ qua response cũ về muộn
    // (kéo thả liên tiếp: response cũ ghi đè thứ tự / kết quả mới)
    const calcPromotionSeqRef = useRef(0)

    // useLayoutEffect chạy TRƯỚC khi browser paint và TRƯỚC useEffect thông thường
    // → đảm bảo guard được set trước khi các effect tính toán đọc useWatch values mới
    React.useLayoutEffect(() => {
      if (detailData?.id && detailData.id !== prevDetailIdRef.current) {
        prevDetailIdRef.current = detailData.id
        // Load detail mới → reset cờ user-edited, các effect sẽ không calculate
        userEditedRef.current = false
        // Khởi tạo từ dữ liệu bidding (snapshot) của response
        const snap = detailData.promotionCalculation ?? null
        calcResultRef.current = snap
        setCalcResult(snap)
        setPaymentSchedules(detailData.paymentScheduleCalculation?.schedules ?? [])
      } else if (!detailData?.id && prevDetailIdRef.current !== 0) {
        // Chuyển sang tạo mới → reset trạng thái
        prevDetailIdRef.current = 0
        userEditedRef.current = false
        calcResultRef.current = null
      }
    }, [detailData?.id])

    // Call CalculatePromotions khi selectedPromotions / maSAP / bookingDate / promotionOptionId thay đổi
    useEffect(() => {
      if (!maSAP) {
        // Chỉ xoá kết quả khi user chủ động clear; init từ detailData thì giữ snapshot
        if (userEditedRef.current) {
          calcResultRef.current = null
          setCalcResult(null)
        }
        return
      }
      // Init từ detailData (chưa có thao tác của user) → dùng snapshot, không calculate
      if (!userEditedRef.current) {
        return
      }
      const promotions = selectedPromotions.map((pro, index) => ({
        ...pro,
        isUsed: true,
        sortOrder: index + 1,
        cashAmount: !!pro.discountRate ? 0 : pro.cashAmount,
      }))
      const seq = ++calcPromotionSeqRef.current
      setLoadingPromotion(true)
      quotationService
        .calculatePromotions({
          bookingId: detailData?.id ?? undefined,
          bookingDate: dayjs(bookingDate ?? dayjs()).toJSON(),
          promotionOptionId,
          promotions,
          codeSAP: maSAP,
        })
        .then((res) => {
          if (seq !== calcPromotionSeqRef.current) return
          calcResultRef.current = res
          setCalcResult(res)
          if (res?.promotions?.length) {
            const merged = selectedPromotions.map((p: any, index) => {
              const updated = res.promotions.find((r: any) => r.id === p.id)
              // calc result KHÔNG trả voucherCode/isVerify → giữ lại từ item gốc,
              // tránh làm mất mã voucher & trạng thái verify của item đã chọn trước đó.
              // sortOrder giữ theo thứ tự trên form (thứ tự kéo thả)
              return updated
                ? {
                  ...p,
                  ...updated,
                  voucherCode: p.voucherCode,
                  isVerify: p.isVerify,
                  sortOrder: index + 1,
                }
                : { ...p, sortOrder: index + 1 }
            })
            props.form.setFieldsValue({ promotions: merged })
          }
        })
        .catch(() => {
          if (seq !== calcPromotionSeqRef.current) return
          calcResultRef.current = null
          setCalcResult(null)
        })
        .finally(() => {
          if (seq === calcPromotionSeqRef.current) setLoadingPromotion(false)
        })
    }, [
      JSON.stringify(selectedPromotions.map((p: any) => p.id)),
      maSAP,
      bookingDate,
      promotionOptionId,
    ])

    // Call CalculateSchedules khi paymentCaseId / isRound / promotionOther / bookingDate / maSAP thay đổi
    useEffect(() => {
      if (!paymentCaseId || !maSAP) {
        // Chỉ xoá schedule khi user chủ động clear; init từ detailData thì giữ snapshot
        if (userEditedRef.current) {
          setPaymentSchedules([])
        }
        return
      }
      // Init từ detailData (chưa có thao tác của user) → dùng snapshot, không calculate
      if (!userEditedRef.current) {
        return
      }
      setLoadingSchedule(true)
      quotationService
        .calculateSchedules({
          ...(calcResultRef.current ?? {}),
          bookingId: detailData?.id ?? 0,
          bookingDate: dayjs(bookingDate ?? dayjs()).toJSON(),
          paymentCaseId,
          isRound: isRound ?? true,
          promotionOther: promotionOther ?? 0,
          codeSAP: maSAP,
        })
        .then((res) => {
          setPaymentSchedules(res?.schedules ?? res ?? [])
        })
        .catch(() => setPaymentSchedules([]))
        .finally(() => setLoadingSchedule(false))
      // calcResult trong deps: khi promotion tính lại (calcResult đổi) thì schedule
      // cũng tính lại theo tổng chiết khấu mới
    }, [paymentCaseId, isRound, promotionOther, bookingDate, maSAP, calcResult])

    // Load bank supports & payment cases khi maSAP thay đổi
    useEffect(() => {
      if (!maSAP) {
        setBankSupports([])
        setPaymentCases([])
        return
      }
      quotationService.getBankSupports({ CodeSAP: maSAP, bookingDate: dayjs(bookingDate ?? dayjs()).toJSON() }).then(setBankSupports).catch(() => setBankSupports([]))
      quotationService.getPaymentCases({ CodeSAP: maSAP, bookingDate: dayjs(bookingDate ?? dayjs()).toJSON() }).then(setPaymentCases).catch(() => setPaymentCases([]))
    }, [maSAP])

    // Load applicable promotions khi unitCode thay đổi
    // - Tạo mới (chưa có id): dùng bookingDate trên form, nếu chưa có thì lấy ngày hiện tại
    // - Xem chi tiết / chỉnh sửa (đã có id): dùng CreationTime của booking để
    //   lấy đúng danh sách khuyến mãi áp dụng tại thời điểm booking được tạo
    useEffect(() => {
      if (!maSAP) {
        setPromotions([])
        return
      }
      const applicableDate =
        (detailData?.id ? detailData?.creationTime : undefined) ??
        bookingDate ??
        dayjs()
      setLoadingApplicable(true)
      budgetService
        .getApplicablePromotions({
          UnitCode: maSAP,
          BookingDate: dayjs(applicableDate).toJSON(),
        })
        .then(setPromotions)
        .catch(() => setPromotions([]))
        .finally(() => setLoadingApplicable(false))
    }, [maSAP, detailData?.id])

    // Reset khi cart bị xoá — chỉ khi user chủ động clear, tránh xoá snapshot lúc load detail
    useEffect(() => {
      if (!cartId && userEditedRef.current) {
        setPromotions([])
        setPaymentSchedules([])
      }
    }, [cartId])

    // Reset khi policy bị xoá — chỉ khi user chủ động clear, tránh xoá snapshot lúc load detail
    useEffect(() => {
      if (!salesPolicyId && userEditedRef.current) {
        setPaymentSchedules([])
      }
    }, [salesPolicyId])

    // Notify parent khi quote data thay đổi
    useEffect(() => {
      props.onQuoteDataChange?.({ calcResult, paymentSchedules, applicablePromotions: promotions })
    }, [calcResult, paymentSchedules, promotions])



    return (
      <>
        {/* Block 1: Chính Sách Bán Hàng */}
        <SalePolicySection
          bankSupports={bankSupports}
          paymentCases={paymentCases}
          disabled={disabled}
          form={props.form}
          unitPrice={unitPrice}
        />

        {/* Block 2: Chương Trình Khuyến Mãi & Bảng Báo Giá */}
        <PromotionSection
          promotions={promotions}
          disabled={disabled}
          form={props.form}
          calcResult={calcResult}
          loading={loadingPromotion || loadingApplicable}
          userEditedRef={userEditedRef}
          onOpenQuote={props.onOpenQuote}
        />

        {/* Block 3: Tiến Độ Thanh Toán */}
        <PaymentScheduleSection
          paymentSchedules={paymentSchedules}
          loading={loadingSchedule}
          disabled={disabled}
        />

        {/* Description detail modal */}
        <Modal
          open={!!descModal}
          title={descModal?.title}
          onCancel={() => setDescModal(null)}
          footer={null}
          style={{ top: 20 }}
          width={600}
          className="modal-content"
        >
          <div
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(descModal?.content),
            }}
          />
        </Modal>
      </>
    )
  })
)

export default withRouter(BookingPolicy)
