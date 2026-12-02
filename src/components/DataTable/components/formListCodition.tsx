import React from "react"
import { Button, Col, Form, Row } from "antd"
import { DeleteOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import FormSelect from "@components/FormItem/FormSelect"
import { ComparisonOperationsEnum, getOptionsFromEnum } from "@lib/enum"
import withRouter from "@components/Layout/Router/withRouter"
import DynamicInputField from "./dynamicInputField"
import rules from "@utils/validation"
const conditionOptions = getOptionsFromEnum(ComparisonOperationsEnum)
interface FormSelectProps {
  name?: any
  filterlists?: any
  form?: any
}

const FormListCondition: React.FC<FormSelectProps> = ({
  name,
  filterlists,
  form,
}) => {
  return (
    <Row gutter={[8, 0]}>
      <Form.List name={name}>
        {(fields, { add, remove }) => (
          <>
            {fields.map((field) => {
              return (
                <Col sm={{ span: 24 }} key={field.key}>
                  <Row gutter={[8, 0]}>
                    <Col sm={{ span: 23 }}>
                      <Row gutter={[8, 0]}>
                        {/* Select Column */}
                        <Col sm={{ span: 8 }}>
                          <FormSelect
                            name={[field.name, "columnId"]}
                            options={filterlists?.map((item) => ({
                              value: item?.id,
                              label: item?.displayName,
                            }))}
                            placeholder={L("DYNAMIC_FILTER_MODAL_SELECT_FIELD")}
                            onChange={() => {
                              form?.current?.setFieldValue(
                                [name, field.name, "comparisonOperation"],
                                undefined
                              )
                              form?.current?.setFieldValue(
                                [name, field.name, "value"],
                                undefined
                              )
                            }}
                            rule={[...rules.required]}
                          />
                        </Col>

                        {/* Select Comparison Operation */}
                        <Col sm={{ span: 8 }}>
                          <Form.Item
                            shouldUpdate={(prevValues, curValues) =>
                              prevValues[name]?.[field.name]?.columnId !==
                              curValues[name]?.[field.name]?.columnId
                            }
                          >
                            {({ getFieldValue }) => {
                              const selectedColumnId = getFieldValue([
                                name,
                                field.name,
                                "columnId",
                              ])
                              const selectedColumn = filterlists?.find(
                                (item) => item.id === selectedColumnId
                              )
                              // lấy id từ item.comparison
                              const comparisonValues = new Set(
                                selectedColumn?.dataType?.comparisonOperations?.map(
                                  (item) => item.comparison
                                )
                              )
                              // lọc từ enumCondition theo comparisonValues
                              const operations = conditionOptions.filter(
                                (item) => comparisonValues.has(item.value)
                              )

                              return (
                                <FormSelect
                                  name={[field.name, "comparisonOperation"]}
                                  rule={[...rules.required]}
                                  options={operations}
                                  placeholder={L(
                                    "DYNAMIC_FILTER_MODAL_SELECT_CONDITION"
                                  )}
                                />
                              )
                            }}
                          </Form.Item>
                        </Col>

                        {/* Dynamic Input Field */}
                        <Col sm={{ span: 8 }}>
                          <Form.Item
                            shouldUpdate={(prevValues, curValues) =>
                              prevValues[name]?.[field.name]?.columnId !==
                              curValues[name]?.[field.name]?.columnId
                            }
                          >
                            {({ getFieldValue }) => {
                              const selectedColumnId = getFieldValue([
                                name,
                                field.name,
                                "columnId",
                              ])
                              const selectedColumn = filterlists?.find(
                                (item) => item.id === selectedColumnId
                              )
                              const dataTypeId = selectedColumn?.dataTypeId
                              return (
                                <DynamicInputField
                                  name={[field.name, "value"]}
                                  placeholder={L(
                                    "DYNAMIC_FILTER_MODAL_INPUT_VALUE"
                                  )}
                                  dataTypeId={dataTypeId}
                                  columnId={selectedColumnId}
                                />
                              )
                            }}
                          </Form.Item>
                        </Col>
                      </Row>
                    </Col>
                    {/* Delete Button */}
                    <Col sm={{ span: 1 }}>
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => remove(field.name)}
                        title={L("DELETE")}
                      />
                    </Col>
                  </Row>
                </Col>
              )
            })}

            {/* Add Condition Button */}
            <Col sm={{ span: 24 }}>
              <Button color="default" variant="filled" onClick={() => add()}>
                <span>✚ {L("DYNAMIC_FILTER_MODAL_ADD_CONDITION")}</span>
              </Button>
            </Col>
          </>
        )}
      </Form.List>
    </Row>
  )
}

export default withRouter(FormListCondition)
