import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import { L, LError } from "@lib/abpUtility"
import rules from "@utils/validation"
import { Col, Form, Radio, Row, Switch } from "antd"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import SalePolicyStore from "@stores/salePolicy/salePolicyStore"
import { useEffect, useState } from "react"
import { convertNumberToWords, formatNumber } from "@lib/helper"
import {
  DiscountSourceTypeEnum,
  getOptionsFromEnum,
  PromotionCalculationTypeEnum,
  PromotionProgramType,
} from "@lib/enum"
import NumberInput from "@components/Inputs/NumberInput"
import FormNumber from "@components/FormItem/FormNumber"
import { PlusCircleOutlined } from "@ant-design/icons"
import ContractStore from "@stores/contract/contractStore"
import { MenuOutlined, PercentageOutlined } from "@ant-design/icons"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import ModalCreateSpecialUpdate from "./ModalCreateSpecialUpdate"

const promotionCalculationTypeOption = getOptionsFromEnum(
  PromotionCalculationTypeEnum,
  "PROMOTION_CALCULATION_TYPE"
)
const discountSourceTypeOption = getOptionsFromEnum(
  DiscountSourceTypeEnum,
  "DISCOUNT_SOURCE_TYPE"
)
type Props = {
  contractDetail?: any
  listBookingFromContract: any[]
  formRef: any
  appDataStore: AppDataStore
  salePolicyStore: SalePolicyStore
  contractStore: ContractStore
}

const FormPaymentSchedule = inject(
  Stores.AppDataStore,
  Stores.SalePolicyStore,
  Stores.ContractStore
)(
  observer((props: Props) => {
    const [listPaymentSchedule, setListPaymentSchedule] = useState<any[]>([])
    const [listPromotion, setListPromotion] = useState<any[]>([])

    // state calculation = tiếng việt để dễ handle
    const [amounChiecKhauTheoPhanTram, setAmounChiecKhauTheoPhanTram] =
      useState<number>(0)
    const [amounChiecKhauTrucTiep, setAmounChiecKhauTrucTiep] =
      useState<number>(0)
    const [amounChiecKhauSpecial, setAmounChiecKhauSpecial] =
      useState<number>(0)
    const [giaTriSanPhamSauChiecKhau, setGiaTriSanPhamSauChiecKhau] =
      useState<number>(0)
    const [tienThueVAT, setTienThueVAT] = useState<number>(0)
    const [amountGiamLUFVAT, setAmountGiamLUFVAT] = useState<number>(0)
    const [amountBaoTri, setAmountBaoTri] = useState<number>(0)
    const [finalTienThanhToan, setFinalTienThanhToan] = useState<number>(0)
    //End State calculation

    const [openCreatePromotionSpecial, setOpenCreatePromotionSpecial] =
      useState<boolean>(false)

    useEffect(() => {
      getPaymentSchedule(props.contractDetail?.salesPolicyId)
    }, [props.contractDetail])

    useEffect(() => {
      onCalculatePrice()
    }, [listPromotion])

    const getPaymentSchedule = (value: any) => {
      if (value) {
        const data = props.salePolicyStore.tableData.items.find(
          (item) => item.id === value
        )

        setListPaymentSchedule(data?.paymentSchedules)

        const listPromotionPrograms =
          data?.promotions.map((item) => ({
            ...item,
            promotionProgramId: item?.id,
          })) || []

        const listPromotionDetail =
          props.contractDetail?.promotionPrograms || []

        const selectedIds = listPromotionDetail.map((item) =>
          String(item.promotionProgramId)
        )

        const updatedPromotions = (listPromotionPrograms || []).map((item) => {
          const isSelected = selectedIds.includes(
            String(item.promotionProgramId)
          )
          return {
            ...item,
            isSelect: isSelected,
          }
        })

        console.log("updatedPromotions", updatedPromotions)
        const listSpecialSelect = listPromotionDetail
          .filter((item) => item.type === PromotionProgramType.Special)
          .map((item) => ({
            ...item,
            isSelect: true, // Mặc định là đã chọn
          }))

        console.log("listSpecialSelect", listSpecialSelect)
        setListPromotion([...updatedPromotions, ...listSpecialSelect])
      }
    }

    const onCalculatePrice = () => {
      const calculationMethod = props.formRef.getFieldValue("calculationMethod")
      const phiBaoTri = props.formRef.getFieldValue("phiBaoTri") || 0
      const vatTax = props.formRef.getFieldValue("vatTax") || 0
      const unitPrice = props.formRef.getFieldValue("price") || 0

      let currentPrice = unitPrice
      let totalAmountDiscount = 0
      let totalPercentageDiscount = 0
      let totalSpecialDiscount = 0

      let listTotalPromition = [...listPromotion]
      const appliedDiscounts = [] as any
      switch (calculationMethod) {
        case PromotionCalculationTypeEnum.CASCADING: // Giảm giá theo thứ tự
          listTotalPromition.forEach((item) => {
            if (item.isSelect) {
              let discount = 0

              // Tính giảm theo loại
              if (item.amount != null) {
                discount = item.amount

                if (item.type !== PromotionProgramType.Special) {
                  totalAmountDiscount += discount
                }
              } else if (item.percentage != null) {
                discount = (currentPrice * item.percentage) / 100

                if (item.type !== PromotionProgramType.Special) {
                  totalPercentageDiscount += discount
                }
              }

              // Nếu là special => cộng vào tổng special
              if (item.type === PromotionProgramType.Special) {
                totalSpecialDiscount += discount
              }

              currentPrice -= discount

              appliedDiscounts.push({
                promotionProgramId: item.id,
                percentage: item.percentage,
                amount: item.amount,
                // id: item.id,
                name: item.name,
                type: item.type,
                isSpecial: item.type === PromotionProgramType.Special,
                discount,
                priceAfter: currentPrice,
              })
            }
          })

          setAmounChiecKhauTrucTiep(totalAmountDiscount)

          setAmounChiecKhauTheoPhanTram(totalPercentageDiscount)

          setAmounChiecKhauSpecial(totalSpecialDiscount)

          setGiaTriSanPhamSauChiecKhau(currentPrice)

          setTienThueVAT((unitPrice / 100) * vatTax)
          setAmountGiamLUFVAT(props.formRef.getFieldValue("landUseFee") || 0)
          setAmountBaoTri((unitPrice / 100) * phiBaoTri)
          setFinalTienThanhToan(
            currentPrice +
              (unitPrice / 100) * vatTax +
              (unitPrice / 100) * phiBaoTri -
              (props.formRef.getFieldValue("landUseFee") || 0)
          )
          break

        case PromotionCalculationTypeEnum.ADDITIVE: // Giảm giá cộng gộp
          listTotalPromition.forEach((item) => {
            if (item.isSelect) {
              let discount = 0
              let type = ""

              if (item.amount != null) {
                discount = item.amount
                type = "amount"

                if (item.type === PromotionProgramType.Special) {
                  totalSpecialDiscount += discount
                } else {
                  totalAmountDiscount += discount
                }
              } else if (item.percentage != null) {
                discount = (unitPrice * item.percentage) / 100
                type = "percentage"

                if (item.type === PromotionProgramType.Special) {
                  totalSpecialDiscount += discount
                } else {
                  totalPercentageDiscount += discount
                }
              }

              appliedDiscounts.push({
                id: item.id,
                name: item.name,
                type,
                isSpecial: item.type === PromotionProgramType.Special,
                discount,
              })
            }
          })

          const totalDiscount =
            totalAmountDiscount + totalPercentageDiscount + totalSpecialDiscount
          const finalPrice = unitPrice - totalDiscount

          setAmounChiecKhauTrucTiep(totalAmountDiscount)

          setAmounChiecKhauTheoPhanTram(totalPercentageDiscount)

          setAmounChiecKhauSpecial(totalSpecialDiscount)

          setGiaTriSanPhamSauChiecKhau(finalPrice)

          setTienThueVAT((unitPrice / 100) * vatTax)
          setAmountGiamLUFVAT(props.formRef.getFieldValue("landUseFee") || 0)
          setAmountBaoTri((unitPrice / 100) * phiBaoTri)
          setFinalTienThanhToan(
            currentPrice +
              (unitPrice / 100) * vatTax +
              (unitPrice / 100) * phiBaoTri -
              (props.formRef.getFieldValue("landUseFee") || 0)
          )
          break

        default:
          break
      }

      props.formRef.setFieldValue("phiBaoTri", phiBaoTri)
      props.formRef.setFieldValue("vatTax", vatTax)
      props.formRef.setFieldValue(
        "discountAmountPercent",
        totalPercentageDiscount
      )
      props.formRef.setFieldValue("discountAmount", totalAmountDiscount)
      props.formRef.setFieldValue(
        "totalAmount",
        unitPrice - totalAmountDiscount
      )
      props.formRef.setFieldValue(
        "amountIncludeVat",
        currentPrice +
          (unitPrice / 100) * vatTax +
          (unitPrice / 100) * phiBaoTri -
          (props.formRef.getFieldValue("landUseFee") || 0)
      )

      props.formRef.setFieldValue("maintenanceAmount", amountBaoTri)
      props.formRef.setFieldValue(
        "promotionProgramIds",
        appliedDiscounts.map((item) => item.id)
      )
    }

    const onAddPromotionProgramSpecial = () => {
      if (props.contractStore.detailData?.unitId) {
        setOpenCreatePromotionSpecial(true)
      } else {
        setOpenCreatePromotionSpecial(false)
      }
    }

    const handleToggleSelect = (itemToUpdate, checked) => {
      const updateItem = (list) =>
        list.map((item) => {
          const currentIsSelect = item.hasOwnProperty("isSelect")
            ? item.isSelect
            : false
          return item.id === itemToUpdate.id
            ? { ...item, isSelect: checked }
            : { ...item, isSelect: currentIsSelect } // gán mặc định nếu chưa có
        })

      setListPromotion(updateItem(listPromotion))
    }

    const { tableData } = props.salePolicyStore

    return (
      <>
        <Row gutter={[8, 8]}>
          <Col span={8}>
            <Row gutter={[8, 8]}>
              <Col span={24}>
                <FormSelect
                  rule={rules.required}
                  name="salesPolicyId"
                  label={L("CONTRACT_DETAIL_CHINH_SACH_BAN_HANG")}
                  options={tableData.items.map((item) => ({
                    label: item.name,
                    value: item.id,
                  }))}
                  onChange={(value) => getPaymentSchedule(value)}
                />
              </Col>
              <Col span={24} className="flex justify-content-between">
                <span
                  style={{
                    color: "#AC9D64",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {L("CONTRACT_BOOKING_CHUONG_TRINH_KHUYEN_MAI")}
                </span>
                <span
                  onClick={onAddPromotionProgramSpecial}
                  style={{
                    color: "#AC9D64",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  <PlusCircleOutlined className="mr-1" />
                  {L("CONTRACT_BOOKING_ADD_CHUONG_TRINH_KHUYEN_MAI")}
                </span>
              </Col>

              <Col span={24}>
                {[...listPromotion].map((item) => {
                  return (
                    <div className="sort-item mb-2 mr-1 d-flex">
                      <MenuOutlined
                        style={{
                          color:
                            item?.type === PromotionProgramType.Special
                              ? "#961212"
                              : "#AC9D64",
                          fontSize: "20px",
                        }}
                        className="mr-2"
                      />
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          border:
                            item?.type === PromotionProgramType.Special
                              ? "1px solid #961212"
                              : "1px solid #ccc",
                          padding: "5px 10px",
                          width: "100%",
                          borderRadius: "5px",
                        }}
                        className="d-flex align-items-center"
                      >
                        <div className="d-flex">
                          <Switch
                            size="small"
                            checked={item.isSelect}
                            onChange={(checked) =>
                              handleToggleSelect(item, checked)
                            }
                          />
                          <span className="ml-2">{item.name}</span>
                        </div>
                        <div className="d-flex align-items-center">
                          {item?.amount ? (
                            <Dolar />
                          ) : (
                            <PercentageOutlined
                              style={{
                                color:
                                  item?.type === PromotionProgramType.Special
                                    ? "#961212"
                                    : "#AC9D64",
                              }}
                            />
                          )}
                          <span
                            className="ml-2"
                            style={{
                              color:
                                item?.type === PromotionProgramType.Special
                                  ? "#961212"
                                  : "#AC9D64",
                            }}
                          >
                            {item?.amount
                              ? formatNumber(item.amount)
                              : item?.percentage}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </Col>
              <Col span={0}>
                <FormSelect
                  formItemClass="w-100"
                  name="promotionProgramIds"
                  options={[]}
                  disabled
                />
              </Col>
              <Col span={12}>
                <span
                  style={{
                    color: "#AC9D64",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {L("CONTRACT_BOOKING_THONG_TIN_DON_HANG")}
                </span>
              </Col>
              <Col span={24}>
                <Row gutter={[8, 16]}>
                  <Col span={14} className="mb-2">
                    {L("CONTRACT_BOOKING_GIA_SAN_PHAM_1")}
                  </Col>
                  <Col span={10} className="d-flex justify-content-end mb-2">
                    {props.formRef.getFieldValue("price")
                      ? formatNumber(props.formRef.getFieldValue("price"))
                      : 0}
                  </Col>
                  <Col span={14} className="d-flexalign-items-center">
                    {L("CONTRACT_BOOKING_CACH_TINH_KM_2")}
                  </Col>
                  <Col span={10} className="d-flex justify-content-end">
                    <FormSelect
                      onChange={onCalculatePrice}
                      formItemClass="w-100"
                      name="calculationMethod"
                      options={promotionCalculationTypeOption}
                      rule={[
                        {
                          required: true,
                          message: LError(
                            "REQUIRED_FIELD_{0}",
                            `${L("CONTRACT_BOOKING_CACH_TINH_KM_2")}`
                          ),
                        },
                      ]}
                    />
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_BOOKING_TINH_CHIEC_KHAU_3")}
                  </Col>
                  <Col span={10} className="d-flex justify-content-end">
                    <FormSelect
                      formItemClass="w-100"
                      name="calculationDiscount"
                      options={discountSourceTypeOption}
                      disabled
                    />
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_BOOKING_PHI_BAO_TRI_4")}
                  </Col>
                  <Col span={10} className="d-flex justify-content-end">
                    <Form.Item className="w-100" name="phiBaoTri">
                      <NumberInput min={0} onChange={onCalculatePrice} />
                    </Form.Item>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_BOOKING_THUE_VAT_5")}:
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <Form.Item className="w-100" name="vatTax">
                      <NumberInput min={0} onChange={onCalculatePrice} />
                    </Form.Item>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_LAND_USE_FEE_6")}:
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <Form.Item className="w-100" name="landUseFee">
                      <NumberInput
                        disabled
                        min={0}
                        onChange={onCalculatePrice}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_TIEN_CHIEC_KHAU_THEO_PHAN_TRAM_7")}:
                  </Col>
                  <Col span={0}>
                    <FormNumber name="discountAmountPercent" />
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#9B51E0" }}>
                      {formatNumber(amounChiecKhauTheoPhanTram) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_TIEN_CHIEC_KHAU_TRUC_TIEP_8")}:
                  </Col>
                  <Col span={0}>
                    <FormNumber name="discountAmount" />
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#9B51E0" }}>
                      {formatNumber(amounChiecKhauTrucTiep) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_TIEN_CHIEC_KHAU_SPECIAL_9")}:
                  </Col>
                  <Col span={0}>
                    <FormNumber name="totalAmount" />
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#9B51E0" }}>
                      {formatNumber(amounChiecKhauSpecial) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_GIA_TRI_SAN_PHAM_SAU_CHIEC_KHAU_10")}:
                  </Col>
                  <Col span={0}>
                    <FormNumber name="amountIncludeVat" />
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#AC9D64" }}>
                      {formatNumber(giaTriSanPhamSauChiecKhau) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_TIEN_THUE_VAT_11")}:
                  </Col>

                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#1178F5" }}>
                      {formatNumber(tienThueVAT) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_TIEN_GIAM_LUF_VAT_12")}:
                  </Col>
                  <Col span={0}>
                    <FormNumber name="landUseFee" />
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#1178F5" }}>
                      {formatNumber(amountGiamLUFVAT) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    {L("CONTRACT_TIEN_BAO_TRI_13")}:
                  </Col>
                  <Col span={0}>
                    <FormNumber name="maintenanceAmount" />
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#1178F5" }}>
                      {formatNumber(amountBaoTri) || 0} VND
                    </span>
                  </Col>
                  <Col span={14} className="d-flex align-items-center">
                    <span style={{ fontWeight: 700, color: "#F63057" }}>
                      {L("CONTRACT_BOOKING_THANH_TIEN")}:
                    </span>
                  </Col>
                  <Col span={10} className="d-flex justify-content-end ">
                    <span style={{ fontWeight: 700, color: "#F63057" }}>
                      {formatNumber(finalTienThanhToan) || 0} VND
                    </span>
                  </Col>
                  <Col span={24} className="d-flex ">
                    <span>
                      {L("CONTRACT_BOOKING_THANH_TIEN_BANG_CHU_VIET")}:{" "}
                      {convertNumberToWords(finalTienThanhToan)}
                    </span>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Col>

          <Col span={16}>
            <Row gutter={[8, 8]}>
              <Col span={24}>
                <FormInput
                  name="description"
                  rules={rules.normalText}
                  label={L("CONTRACT_BOOKING_CREATE_CHINH_SACH_MO_TA")}
                />
              </Col>
              <Col span={24}>
                <span
                  style={{
                    color: "#AC9D64",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {L("CONTRACT_BOOKING_INFO_LICH_THANH_TOAN_THEO_CHINH_SACH")}
                </span>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="paymentScheduleId"
                  rules={[
                    {
                      required: true,
                      message: LError(
                        "REQUIRED_FIELD_{0}",
                        `${L(
                          "CONTRACT_BOOKING_INFO_LICH_THANH_TOAN_THEO_CHINH_SACH"
                        )}`
                      ),
                    },
                  ]}
                >
                  <Radio.Group>
                    <Row gutter={[8, 8]}>
                      {listPaymentSchedule.map((item) => (
                        <Col span={24} key={item.id}>
                          <Radio key={item.id} value={item.id}>
                            {item.name}
                          </Radio>
                        </Col>
                      ))}
                    </Row>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>

        <ModalCreateSpecialUpdate
          dataSelect={[...listPromotion]}
          isShow={openCreatePromotionSpecial}
          onClose={() => setOpenCreatePromotionSpecial(false)}
          onOk={(list) => {
            console.log("list", list)
            setListPromotion([...list])
            setOpenCreatePromotionSpecial(false)
          }}
        />
      </>
    )
  })
)

export default withRouter(FormPaymentSchedule)
