import { DeleteOutlined, PlusCircleFilled } from "@ant-design/icons"
import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import {
  ConfigPaymentScheduleSetupExpiredDateEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { indexToRoman } from "@lib/helper"
import FeeTypeStore from "@stores/feeType/FeeTypeStore"
import PaymentMasterStore from "@stores/master-data/paymentMasterStore"
import PhaseCodeStore from "@stores/phaseCode/phaseCodeStore"
import Stores from "@stores/storeIdentifier"
import { Button, Checkbox, Col, Form, InputNumber, Row } from "antd"
import { useWatch } from "antd/es/form/Form"
import { inject, observer } from "mobx-react"
interface IProps {
  paymentMasterStore: PaymentMasterStore
  phaseCodeStore: PhaseCodeStore
  feeTypeStore: FeeTypeStore
  form: any
  setUpPayment: any
}

const ConfigPaymentScheduleSetupExpiredDateOption = getOptionsFromEnum(
  ConfigPaymentScheduleSetupExpiredDateEnum,
  "SETUP_EXPIRATION_DATE"
)

const PaymentscheduleSetup = inject(
  Stores.PaymentMasterStore,
  Stores.PhaseCodeStore,
  Stores.FeeTypeStore
)(
  observer((props: IProps) => {
    const { listDataPeriod, listDataPhase } = props.paymentMasterStore
    const { listDataGetAll, listDataChildGetAll } = props.phaseCodeStore
    const { listFeeType } = props.feeTypeStore
    const handleAddPhases = (add) => {
      add()
    }

    const handleRemovePhases = (remove, name) => {
      remove(name)
    }

    const handleAddPeriod = (addSub) => {
      addSub()
    }

    const resetChildPhaseCode = (value, name) => {
      const phases =
        props.form.getFieldValue("configurationPaymentPhases") || []

      // Kiểm tra và sao chép phase cần chỉnh sửa
      const targetPhase = phases[name]
      if (
        !targetPhase ||
        !Array.isArray(targetPhase.configurationPaymentPeriods)
      )
        return

      // Reset các trường trong từng paymentPeriod
      const newPeriods = targetPhase.configurationPaymentPeriods.map(
        (child) => ({
          ...child,
          phaseCodeId: undefined,
        })
      )

      // Cập nhật lại phases[name]
      const updatedPhases = [...phases]
      updatedPhases[name] = {
        ...targetPhase,
        configurationPaymentPeriods: newPeriods,
      }

      // Set lại vào form
      props.form.setFieldsValue({
        configurationPaymentPhases: updatedPhases,
      })
    }

    const PaymentPeriodRow = ({
      fieldIndex,
      subIndex,
      subName,
      restSubField,
      name,
      removeSub,
      listDataPeriod,
      ConfigPaymentScheduleSetupExpiredDateOption,
      form,
    }) => {
      const isVatEnabled = useWatch(
        [
          "configurationPaymentPhases",
          name,
          "configurationPaymentPeriods",
          subName,
          "isHaveVatFee",
        ],
        form
      )
      const isInputNumber =
        useWatch(
          [
            "configurationPaymentPhases",
            name,
            "configurationPaymentPeriods",
            subName,
            "type",
          ],
          form
        ) !== ConfigPaymentScheduleSetupExpiredDateEnum.FIELD

      const allPhases = useWatch("configurationPaymentPhases", form) || []

      const parentPhaseCodeId = useWatch(
        ["configurationPaymentPhases", name, "phaseCodeId"],
        form
      )

      let totalBefore = 0
      for (let i = 0; i < name; i++) {
        const phase = allPhases[i]
        if (phase?.configurationPaymentPeriods) {
          totalBefore += phase.configurationPaymentPeriods.length
        }
      }

      const stt = totalBefore + subIndex + 1

      return (
        <Row key={subIndex} gutter={[12, 2]}>
          <Col span={2} className="flex justify-content-end pr-4 mt-1">
            {stt}
          </Col>
          <Col span={5}>
            <FormSelect
              placeholder={L("PAYMENT_SCHEDULE_TEN_KY_THANH_TOAN")}
              {...restSubField}
              name={[subName, "paymentPeriodId"]}
              rule={[
                {
                  required: true,
                  message: L("PAYMENT_SCHEDULE_TEN_KY_THANH_TOAN"),
                },
              ]}
              options={listDataPeriod.map((item) => ({
                label: item.name,
                value: item.id,
              }))}
            />
          </Col>
          <Col span={2}>
            <FormSelect
              placeholder={L("PAYMENT_SCHEDULE_DOT")}
              {...restSubField}
              name={[subName, "phaseCodeId"]}
              rule={[
                {
                  required: true,
                  message: L("PAYMENT_SCHEDULE_DOT"),
                },
              ]}
              options={listDataChildGetAll
                .filter((item) => item.parentId === parentPhaseCodeId)
                .map((item) => ({
                  label: item.code,
                  value: item.id,
                }))}
            />
          </Col>
          <Col span={3}>
            <FormSelect
              options={listFeeType.map((item) => ({
                label: item.name,
                value: item.id,
              }))}
              {...restSubField}
              placeholder={L("PAYMENT_SCHEDULE_LOAI_PHI")}
              name={[subName, "feeTypeId"]}
              min={0}
              rule={[
                {
                  required: true,
                  message: L("PAYMENT_SCHEDULE_LOAI_PHI"),
                },
              ]}
            />
          </Col>
          <Col span={2}>
            <Form.Item
              {...restSubField}
              name={[subName, "percentPayment"]}
              rules={[
                {
                  required: true,
                  message: L("PAYMENT_SCHEDULE_PHAN_TRAM_GIA_TRI_CAN_HO"),
                },
              ]}
            >
              <InputNumber
                suffix="%"
                min={0}
                className="w-100"
                placeholder={L("PAYMENT_SCHEDULE_PHAN_TRAM_GIA_TRI_CAN_HO")}
              />
            </Form.Item>
          </Col>
          <Col span={2} className="d-flex">
            <Form.Item
              {...restSubField}
              name={[subName, "percentVat"]}
              rules={[
                {
                  required: isVatEnabled,
                  message: L("PAYMENT_SCHEDULE_PHAN_TRAM_GIA_TRI_CAN_HO_VAT"),
                },
              ]}
            >
              <InputNumber
                disabled={!isVatEnabled}
                suffix="%"
                min={0}
                className="w-100"
                placeholder={L("PAYMENT_SCHEDULE_PHAN_TRAM_GIA_TRI_CAN_HO_VAT")}
              />
            </Form.Item>
            <Form.Item
              style={{ marginLeft: 2 }}
              {...restSubField}
              name={[subName, "isHaveVatFee"]}
              valuePropName="checked"
            >
              <Checkbox />
            </Form.Item>
          </Col>
          <Col span={7}>
            <Row gutter={[4, 0]}>
              {isInputNumber ? (
                <Col span={11}>
                  <FormNumber
                    {...restSubField}
                    placeholder={L("PAYMENT_SCHEDULE_NGAY_DEN_HAN")}
                    name={[subName, "value"]}
                    rule={[
                      {
                        required: true,
                        message: L("PAYMENT_SCHEDULE_NGAY_DEN_HAN"),
                      },
                    ]}
                    min={0}
                  />
                </Col>
              ) : (
                <Col span={11}>
                  <FormInput
                    {...restSubField}
                    placeholder={L("PAYMENT_SCHEDULE_NGAY_DEN_HAN")}
                    name={[subName, "value"]}
                    rules={[
                      {
                        required: true,
                        message: L("PAYMENT_SCHEDULE_NGAY_DEN_HAN"),
                      },
                      {
                        pattern:
                          /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/,
                        message: L("INVALID_DATE_FORMAT"), // Thêm key này vào i18n
                      },
                    ]}
                  />
                </Col>
              )}
              <Col span={3}>
                <Form.Item
                  {...restSubField}
                  name={[subName, "extraDays"]}
                  // rules={[{ required: true, message: L("+") }]}
                >
                  <InputNumber min={0} className="w-100" placeholder={L("+")} />
                </Form.Item>
              </Col>
              <Col span={10}>
                <FormSelect
                  onChange={(val) => {
                    form.setFieldsValue({
                      configurationPaymentPhases: {
                        [name]: {
                          configurationPaymentPeriods: {
                            [subName]: {
                              isInputNumber:
                                val ===
                                ConfigPaymentScheduleSetupExpiredDateEnum.FIELD,
                            },
                          },
                        },
                      },
                    })
                  }}
                  placeholder={L("PAYMENT_SCHEDULE_DETAIL_LOAI")}
                  {...restSubField}
                  name={[subName, "type"]}
                  rule={[
                    {
                      required: true,
                      message: L("PAYMENT_SCHEDULE_DETAIL_LOAI"),
                    },
                  ]}
                  options={ConfigPaymentScheduleSetupExpiredDateOption}
                />
              </Col>
            </Row>
          </Col>
          <Col span={1} style={{ padding: 0 }}>
            <Button
              icon={<DeleteOutlined />}
              type="link"
              onClick={() => removeSub(subName)}
            />
          </Col>
        </Row>
      )
    }

    return (
      <Row>
        <Col span={24}>
          <Form.List name="configurationPaymentPhases">
            {(fields, { add, remove }) => {
              return (
                <Row gutter={[12, 8]}>
                  <Col span={24} className="d-flex justify-content-end">
                    <Form.Item>
                      <Button
                        icon={<PlusCircleFilled />}
                        type="primary"
                        size="middle"
                        onClick={() => handleAddPhases(add)}
                      >
                        {L("PAYMENT_SCHEDULE_ADD_PAYMENT_SCHEDULE")}
                      </Button>
                    </Form.Item>
                  </Col>

                  {/* Header */}
                  <>
                    <Col span={1} className="bg-header  p-1">
                      {L("PAYMENT_SCHEDULE_STT")}
                    </Col>
                    <Col
                      span={6}
                      className="bg-header flex justify-content-center p-1"
                    >
                      {L("PAYMENT_SCHEDULE_TEN_DOT_THANH_TOAN")}
                    </Col>
                    <Col
                      span={2}
                      className="bg-header flex justify-content-center p-1"
                    >
                      {L("PAYMENT_SCHEDULE_DOT")}
                    </Col>
                    <Col
                      span={3}
                      className="bg-header flex justify-content-center p-1"
                    >
                      {L("PAYMENT_SCHEDULE_LOAI_PHI")}
                    </Col>
                    <Col span={2} className="bg-header flex  p-1">
                      {L("PAYMENT_SCHEDULE_PHAN_TRAM_GIA_TRI_CAN_HO")}
                    </Col>
                    <Col span={2} className="bg-header flex p-1">
                      {L("PAYMENT_SCHEDULE_PHAN_TRAM_GIA_TRI_CAN_HO_VAT")}
                    </Col>

                    <Col span={3} className="bg-header flex p-1">
                      {L("PAYMENT_SCHEDULE_NGAY_DEN_HAN")}
                    </Col>
                    <Col
                      span={1}
                      className="bg-header flex justify-content-center p-1"
                    >
                      {L("+")}
                    </Col>
                    <Col span={4} className="bg-header flex p-1">
                      {L("PAYMENT_SCHEDULE_DETAIL_LOAI")}
                    </Col>
                  </>

                  <Col span={24}>
                    {fields.map(({ key, name, ...restField }, fieldIndex) => {
                      return (
                        <div key={key}>
                          <Row gutter={[12, 4]}>
                            <Col
                              span={1}
                              className="flex justify-content-center mt-1"
                            >
                              <span className="font-semibold">
                                {indexToRoman(fieldIndex)}
                              </span>
                            </Col>
                            <Col span={6}>
                              <FormSelect
                                {...restField}
                                name={[name, "paymentPhaseId"]}
                                placeholder={L(
                                  "PAYMENT_SCHEDULE_TEN_DOT_THANH_TOAN"
                                )}
                                options={listDataPhase.map((item) => ({
                                  label: item.name,
                                  value: item.id,
                                }))}
                                rule={[
                                  {
                                    required: true,
                                    message: L(
                                      "PAYMENT_SCHEDULE_TEN_DOT_THANH_TOAN"
                                    ),
                                  },
                                ]}
                              />
                            </Col>
                            <Col span={2}>
                              <FormSelect
                                {...restField}
                                name={[name, "phaseCodeId"]}
                                onChange={(val) =>
                                  resetChildPhaseCode(val, name)
                                }
                                placeholder={L("PAYMENT_SCHEDULE_DOT")}
                                options={listDataGetAll.map((item) => ({
                                  label: item.code,
                                  value: item.id,
                                }))}
                                rule={[
                                  {
                                    required: true,
                                    message: L("PAYMENT_SCHEDULE_DOT"),
                                  },
                                ]}
                              />
                            </Col>
                            <Col span={14}></Col>
                            <Col span={1}>
                              <Button
                                icon={<DeleteOutlined />}
                                type="link"
                                onClick={() => handleRemovePhases(remove, name)}
                              />
                            </Col>
                          </Row>

                          {/* Nested Form.List đúng cách */}
                          <Form.List
                            name={[name, "configurationPaymentPeriods"]}
                          >
                            {(
                              subfields,
                              { add: addSub, remove: removeSub }
                            ) => (
                              <>
                                {subfields.map(
                                  (
                                    {
                                      key: subKey,
                                      name: subName,
                                      ...restSubField
                                    },
                                    subIndex
                                  ) => (
                                    <PaymentPeriodRow
                                      fieldIndex={fieldIndex}
                                      subIndex={subIndex}
                                      subName={subName}
                                      restSubField={restSubField}
                                      name={name}
                                      removeSub={removeSub}
                                      listDataPeriod={listDataPeriod}
                                      ConfigPaymentScheduleSetupExpiredDateOption={
                                        ConfigPaymentScheduleSetupExpiredDateOption
                                      }
                                      form={props.form}
                                    />
                                  )
                                )}
                                <Row>
                                  <Col
                                    span={24}
                                    className="d-flex justify-content-start"
                                  >
                                    <Form.Item>
                                      <Button
                                        icon={<PlusCircleFilled />}
                                        style={{
                                          border: "none",
                                          backgroundColor: "transparent",
                                          color: "#AC9D64",
                                          boxShadow: "none",
                                        }}
                                        onClick={() => handleAddPeriod(addSub)}
                                      >
                                        {L("ADD_PAYMENT_SCHEDULE_PERIOD")}
                                      </Button>
                                    </Form.Item>
                                  </Col>
                                </Row>
                              </>
                            )}
                          </Form.List>
                        </div>
                      )
                    })}
                  </Col>
                </Row>
              )
            }}
          </Form.List>
        </Col>
      </Row>
    )
  })
)

export default withRouter(PaymentscheduleSetup)
