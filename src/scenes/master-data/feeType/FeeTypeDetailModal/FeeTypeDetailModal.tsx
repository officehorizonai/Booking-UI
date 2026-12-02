import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormInput from "@components/FormItem/FormInput"
import withRouter from "@components/Layout/Router/withRouter"
import ModalCustom from "@components/ModalCustom/ModalCustom"
import { L } from "@lib/abpUtility"
import {
  FeeTypeTypeEnum,
  FeeTypeUnitTypeEnum,
  FeeVariableTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import FeeTypeStore from "@stores/feeType/FeeTypeStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Input, Radio, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState, useTransition } from "react"
import DragDropFormular from "./DragDropFormular"
import { ForwardOutlined } from "@ant-design/icons"
import { notifyError } from "@lib/helper"

const FeeTypeTypeOption = getOptionsFromEnum(FeeTypeTypeEnum)
const FeeTypeUnitTypeOption = getOptionsFromEnum(FeeTypeUnitTypeEnum)
const FeeVariableTypeOption = getOptionsFromEnum(FeeVariableTypeEnum)

interface IProps {
  feeTypeStore: FeeTypeStore
  idDetail?: number | undefined
  isOpen: boolean
  onClose: () => void
  onOk: () => void
}

const FeeTypeDetailModal: React.FC<IProps> = inject(Stores.FeeTypeStore)(
  observer((props: IProps) => {
    const { isOpen, idDetail, onClose, onOk, feeTypeStore } = props
    const [formRef] = Form.useForm()
    const [isPending, startTransition] = useTransition()
    const [feeCustom, setFeeCustom] = useState<number>(
      FeeTypeTypeEnum.TYPE_AUTO
    )
    const [listFormular, setListFormular] = useState<any[]>([])

    useEffect(() => {
      getDetail(idDetail)
    }, [isOpen])

    useEffect(() => {
      onCheckFormula(listFormular)
    }, [listFormular])

    const onCheckFormula = (list: any[]) => {
      formRef.setFieldValue(
        "caculationFormula",
        list.map((item) => item.caculationFormula).join("")
      )
    }

    const getDetail = async (id: number | undefined) => {
      if (!id) {
        setFeeCustom(FeeTypeTypeEnum.TYPE_AUTO)
        setListFormular([])
        formRef.resetFields()
        formRef.setFieldsValue({
          type: FeeTypeTypeEnum.TYPE_AUTO,
          isActive: true,
        })
      } else {
        await feeTypeStore.get(id)
        formRef.setFieldsValue({
          ...feeTypeStore.detailData,
        })
        setFeeCustom(feeTypeStore.detailData.type)
        if (feeTypeStore.detailData.type === FeeTypeTypeEnum.TYPE_CUSTOM) {
          convertFormulaToList(feeTypeStore.detailData.caculationFormulaCode)
        }
      }
    }

    const convertFormulaToList = (formula: string) => {
      const tokens = formula.split(",")

      const operators = ["+", "-", "*", "/", "(", ")"]

      const result = tokens.map((token) => {
        const trimmed = token.trim()

        if (operators.includes(trimmed)) {
          // Nếu là toán tử thì tạo object đơn giản
          return {
            name: trimmed,
            caculationFormula: trimmed,
          }
        }

        const matched = feeTypeStore.feeVariableData?.find(
          (obj) => obj.caculationFormula === trimmed
        )

        if (matched) {
          return {
            name: matched.name,
            caculationFormula: matched.caculationFormula,
            id: matched.id,
          }
        } else {
          // Không tìm thấy: trả về null hoặc throw error tùy ý
          return {
            name: trimmed,
            caculationFormula: trimmed,
            id: null, // Hoặc có thể để undefined nếu không cần id
          }
        }
      })

      setListFormular(result)
    }

    const onSave = async () => {
      await formRef.validateFields()
      feeCustom === FeeTypeTypeEnum.TYPE_CUSTOM
        ? await handleSaveFeeCustom()
        : await handleSaveFeeAuto()
    }

    const handleSaveFeeAuto = async () => {
      const values = formRef.getFieldsValue()
      let body = {}

      if (idDetail) {
        body = {
          ...feeTypeStore.detailData,
          ...values,
          names: [
            {
              languageName: "vi",
              value: values?.name,
            },
          ],
        }
      } else {
        body = {
          ...values,
          names: [
            {
              languageName: "vi",
              value: values?.name,
            },
          ],
        }
      }

      await feeTypeStore.createOrUpdate(body).finally(() => {
        onOk()
      })
    }

    const handleSaveFeeCustom = async () => {
      const values = formRef.getFieldsValue()
      let body = {}
      if (idDetail) {
        body = {
          ...feeTypeStore.detailData,
          ...values,
          names: [
            {
              languageName: "vi",
              value: values?.name,
            },
          ],
        }
      } else {
        body = {
          ...values,
          names: [
            {
              languageName: "vi",
              value: values?.name,
            },
          ],
        }
      }

      if (isValidFormula(listFormular ?? []) === true) {
        await feeTypeStore.createOrUpdate(body)
        onOk()
      } else {
        notifyError(L("Error"), L("FOMULAR_INVALID"))
      }
    }

    const isValidFormula = (arr) => {
      const formulaParts = arr.map((item) => item.caculationFormula)

      let openParenCount = 0

      for (let i = 0; i < formulaParts.length; i++) {
        const curr = formulaParts[i]
        const prev = formulaParts[i - 1]
        const next = formulaParts[i + 1]

        const isOp = (val) => ["+", "-", "*", "/"].includes(val)

        // Đếm ngoặc
        if (curr === "(") openParenCount++
        if (curr === ")") openParenCount--

        if (openParenCount < 0) return false // đóng ngoặc trước mở

        // Không bắt đầu bằng toán tử trừ '('
        if (i === 0 && isOp(curr)) return false

        // Không kết thúc bằng toán tử trừ ')'
        if (i === formulaParts.length - 1 && isOp(curr)) return false

        // Không có 2 toán tử liên tiếp
        if (isOp(curr) && prev && isOp(prev)) return false

        // Không có toán tử sau '('
        if (curr === "(" && next && isOp(next)) return false

        // Không có toán tử trước ')'
        if (curr === ")" && prev && isOp(prev)) return false
      }

      return openParenCount === 0
    }

    const handleClose = () => {
      formRef.resetFields()
      onClose()
    }

    const onChangeFeeeType = async (typeId) => {
      typeId === FeeTypeTypeEnum.TYPE_CUSTOM
        ? setFeeCustom(FeeTypeTypeEnum.TYPE_CUSTOM)
        : setFeeCustom(FeeTypeTypeEnum.TYPE_AUTO)
    }

    const addMethod = (method: string) => {
      startTransition(() => {
        switch (method) {
          case "add":
            setListFormular([
              ...listFormular,
              { name: "+", caculationFormula: "+" },
            ])
            break
          case "subtract":
            setListFormular([
              ...listFormular,
              { name: " - ", caculationFormula: "-" },
            ])
            break
          case "multiply":
            setListFormular([
              ...listFormular,
              { name: " * ", caculationFormula: "*" },
            ])
            break
          case "divide":
            setListFormular([
              ...listFormular,
              { name: " / ", caculationFormula: "/" },
            ])
            break
          case "openParenthesis":
            setListFormular([
              ...listFormular,
              { name: " ( ", caculationFormula: "(" },
            ])
            break
          case "closeParenthesis":
            setListFormular([
              ...listFormular,
              { name: " ) ", caculationFormula: ")" },
            ])
            break
          default:
            return
        }
      })
    }

    const { feeVariableData } = feeTypeStore

    const columns: any[] = [
      {
        title: L("MASTER_DATA_VARIABLE_NAME"),
        dataIndex: "name",
        key: "name",
        width: 150,
        render: (text) => text,
      },
      {
        title: L("MASTER_DATA_VARIABLE_UNIT_TYPE"),
        dataIndex: "unitType",
        key: "unitType",
        width: 100,
        render: (unitType) => (
          <span>
            {
              FeeTypeUnitTypeOption.find((option) => option.id === unitType)
                ?.label
            }
          </span>
        ),
      },
      {
        title: L("MASTER_DATA_VARIABLE_TYPE"),
        dataIndex: "type",
        key: "type",
        width: 100,
        render: (type) => (
          <span>
            {FeeVariableTypeOption.find((option) => option.id === type)?.label}
          </span>
        ),
      },
      {
        dataIndex: "id",
        key: "id",
        width: 50,
        align: "center",
        render: (id, record) => (
          <Button
            icon={<ForwardOutlined />}
            onClick={() => setListFormular([...listFormular, record])}
          />
        ),
      },
    ]

    return (
      <ModalCustom
        width={800}
        title={L("ADD_HOLIDAY")}
        isOpen={isOpen}
        onClose={handleClose}
        onOk={onSave}
      >
        <Form form={formRef} layout="vertical">
          <Card>
            <Row gutter={[4, 4]} className="p-2">
              <Col span={24} style={{ padding: "10px 0px 10px 0px" }}>
                <span
                  style={{
                    fontWeight: "bold",
                    color: "#AC9D64",
                  }}
                >
                  {L("MASTER_DATA_FEE_TYPE_INFORMATION")}
                </span>
              </Col>
              <Col span={24}>
                <FormInput
                  name={"name"}
                  rules={[...rules.required, ...rules.normalText]}
                  label={L("MASTER_DATA_MASTER_DATA_FEE_TYPE_NAME")}
                />
              </Col>

              <Col span={24}>
                <Form.Item
                  label={L("MASTER_DATA_FEE_TYPE_DAY")}
                  name="type"
                  rules={rules.required}
                >
                  <Radio.Group
                    size="large"
                    buttonStyle="solid"
                    style={{ display: "flex" }}
                    onChange={(e) => onChangeFeeeType(e.target.value)}
                  >
                    {FeeTypeTypeOption.map((item) => (
                      <Radio key={item.id} value={item.id}>
                        {item.label}
                      </Radio>
                    ))}
                  </Radio.Group>
                </Form.Item>
              </Col>

              <Col span={24}>
                <FormCheckbox
                  name="isActive"
                  label={L("MASTER_DATA_FEE_TYPE_ACTIVE")}
                />
              </Col>
            </Row>
          </Card>

          {feeCustom === FeeTypeTypeEnum.TYPE_CUSTOM && (
            <Card className="mt-2">
              <Row gutter={[4, 4]} className="p-2">
                <Col span={24} style={{ padding: "10px 0px 10px 0px" }}>
                  <span
                    style={{
                      fontWeight: "bold",
                      color: "#AC9D64",
                    }}
                  >
                    {L("MASTER_DATA_FEE_TYPE_CONG_THUC_TINH")}
                  </span>
                </Col>

                {/* Button method */}
                <Col span={24}>
                  <Button
                    loading={isPending}
                    type="primary"
                    size="large"
                    className="mr-2"
                    onClick={() => addMethod("add")}
                  >
                    <span className="px-1"> + </span>
                  </Button>

                  <Button
                    loading={isPending}
                    type="primary"
                    onClick={() => addMethod("subtract")}
                    size="large"
                    className="mr-2"
                  >
                    <span className="px-1"> - </span>
                  </Button>

                  <Button
                    loading={isPending}
                    type="primary"
                    size="large"
                    onClick={() => addMethod("multiply")}
                    className="mr-2"
                  >
                    <span className="px-1"> * </span>
                  </Button>

                  <Button
                    loading={isPending}
                    type="primary"
                    size="large"
                    onClick={() => addMethod("divide")}
                    className="mr-2"
                  >
                    <span className="px-1"> / </span>
                  </Button>

                  <Button
                    loading={isPending}
                    type="primary"
                    size="large"
                    className="mr-2"
                    onClick={() => addMethod("openParenthesis")}
                  >
                    <span className="px-1"> ( </span>
                  </Button>

                  <Button
                    loading={isPending}
                    type="primary"
                    size="large"
                    className="mr-2"
                    onClick={() => addMethod("closeParenthesis")}
                  >
                    <span className="px-1"> ) </span>
                  </Button>
                </Col>

                <Col span={24} className="mt-2">
                  <Form.Item
                    name="caculationFormulaShow"
                    label={L("MASTER_DATA_FEE_TYPE_FORMULA")}
                  >
                    <div
                      style={{
                        borderRadius: "5px",
                        border: "1px solid #d9d9d9",
                        padding: "5px",
                        height: "100px",
                        overflowX: "hidden", // chặn scroll ngang
                        overflowY: "auto", // Thêm dòng này
                      }}
                    >
                      <DragDropFormular
                        data={listFormular}
                        onChange={(list) => setListFormular(list)}
                      />
                    </div>
                  </Form.Item>
                </Col>

                <Col span={0} className="mt-2">
                  <Form.Item
                    name="caculationFormula"
                    label={L("MASTER_DATA_FEE_TYPE_FORMULA")}
                    rules={rules.required}
                  >
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          )}
          {feeCustom === FeeTypeTypeEnum.TYPE_CUSTOM && (
            <Card className="mt-2">
              <Row gutter={[4, 4]} className="p-2">
                <Col span={24} style={{ padding: "10px 0px 10px 0px" }}>
                  <span
                    style={{
                      fontWeight: "bold",
                      color: "#AC9D64",
                    }}
                  >
                    {L("MASTER_DATA_FEE_TYPE_TEN_BIEN")}
                  </span>
                </Col>
                <Col span={24}>
                  <Table
                    size="middle"
                    rowKey={(record) => record?.id}
                    columns={columns}
                    dataSource={feeVariableData ?? []}
                    pagination={false}
                    scroll={{
                      x: "max-content",
                      scrollToFirstRowOnChange: true,
                      y: "calc(100vh - 300px)",
                    }}
                  />
                </Col>
              </Row>
            </Card>
          )}
        </Form>
      </ModalCustom>
    )
  })
)
export default withRouter(FeeTypeDetailModal)
