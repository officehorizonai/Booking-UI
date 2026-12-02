import * as React from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { Button, Col, Form, Popconfirm, Row, Spin, Typography } from "antd"
import { L } from "@lib/abpUtility"
import {
  DeleteOutlined,
  EditOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons"
import { useEffect, useState } from "react"
import PhaseCodeStore from "@stores/phaseCode/phaseCodeStore"
import FormInput from "@components/FormItem/FormInput"
import { debounce } from "lodash"
import rules from "@utils/validation"

const { Text } = Typography

interface IProps {
  phaseCodeStore: PhaseCodeStore
  tabKey: string
  tabSelected: string
}

const PhaseCodeParent = inject(Stores.PhaseCodeStore)(
  observer(({ tabKey, tabSelected, phaseCodeStore }: IProps) => {
    const [isEdit, setIsEdit] = useState<boolean>(false)
    const [form] = Form.useForm()
    const [formAdd] = Form.useForm()
    const [filters, setFilters] = useState<any>({
      isActive: true,
    })

    useEffect(() => {
      if (tabKey === tabSelected) {
        getAll()
      }
    }, [filters, tabSelected])

    const getAll = async () => {
      await phaseCodeStore.getAll({
        ...filters,
      })

      form.setFieldsValue({ data: phaseCodeStore.listDataGetAll })
    }

    const onSave = async (data) => {
      await phaseCodeStore.createOrUpdate({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }

    const handleAdd = async () => {
      try {
        const values = await formAdd.validateFields()

        onSave({ ...values })

        formAdd.resetFields()
      } catch (err) {
        // Validation failed
      }
    }

    const onRemove = async (id) => {
      await phaseCodeStore.activateOrDeactivate(id, false)
      setFilters((prev) => {
        return { ...prev }
      })
    }

    const handleRemove = (index: any) => {
      const items = form.getFieldValue("data") || []
      const item = items[index]

      onRemove(item?.id)
    }

    const onSearch = async (keyword) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, keyword }
        return updatedFilters
      })
    }
    const handleSearch = (val: any) => {
      onSearch(val)
    }
    const handleSave = async (index) => {
      const values = await form.validateFields()
      onSave(values.data[index])
    }

    return (
      <div className="flex column flex-1" style={{ minHeight: 400 }}>
        <Form form={formAdd}>
          <Row gutter={[8, 0]}>
            {isEdit ? (
              <>
                <Col span={12}>
                  <FormInput
                    name="code"
                    rules={[
                      {
                        required: true,
                        message: L("MASTER_DATA_PHASE_CODE"),
                      },
                      { max: 250 },
                    ]}
                    placeholder={L("MASTER_DATA_PHASE_CODE")}
                  />
                </Col>
                <Col span={12} />
                <Col span={12}>
                  <FormInput
                    name="description"
                    rules={[
                      {
                        required: true,
                        message: L("MASTER_DATA_PHASE_DESCRIPTION"),
                      },
                      { max: 250 },
                    ]}
                    placeholder={L("MASTER_DATA_PHASE_DESCRIPTION")}
                  />
                </Col>
              </>
            ) : (
              <>
                <Col span={12}>
                  <FormInput
                    name={"search"}
                    onChange={debounce((e) => {
                      handleSearch(e.target?.value)
                    }, 500)}
                    placeholder={L("TRANS_LIST_INPUT_SEARCH")}
                  />
                </Col>
              </>
            )}
            <Col span={12}>
              <Button
                type="primary"
                icon={isEdit ? <PlusCircleOutlined /> : <EditOutlined />}
                onClick={
                  isEdit
                    ? handleAdd
                    : () => {
                        setIsEdit(true)
                      }
                }
              >
                {L(isEdit ? "TRANS_BTN_ADD" : "TRANS_BTN_EDIT")}
              </Button>
            </Col>
          </Row>
        </Form>

        <Row gutter={8} style={{ marginBottom: 8 }}>
          <Col span={12}>
            <Text strong> {L("MASTER_DATA_PHASE_CODE")}</Text>
          </Col>
          <Col span={11}>
            <Text strong> {L("MASTER_DATA_PHASE_DESCRIPTION")}</Text>
          </Col>
        </Row>
        <div
          style={{ maxHeight: "fit-content", flex: 1, overflow: "hidden auto" }}
        >
          <Spin spinning={phaseCodeStore.isLoading}>
            <Form
              className="form-custom-disable"
              disabled={!isEdit}
              form={form}
            >
              <Form.List name="data">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row key={key} gutter={[8, 0]}>
                        <Col span={12}>
                          <FormInput
                            key={key}
                            {...restField}
                            name={[name, "code"]}
                            rules={[...rules.unRequired, ...rules.normalText]}
                            onBlur={() => handleSave(name)}
                          />
                        </Col>
                        <Col span={11}>
                          <FormInput
                            key={key}
                            {...restField}
                            name={[name, "description"]}
                            rules={[...rules.unRequired, ...rules.normalText]}
                            onBlur={() => handleSave(name)}
                          />
                        </Col>
                        {isEdit && (
                          <Col span={1}>
                            <Popconfirm
                              title={L("TRANS_CONFIRM_DELETE")}
                              onConfirm={() => handleRemove(name)}
                            >
                              <Button
                                type="text"
                                icon={<DeleteOutlined />}
                                danger
                              />
                            </Popconfirm>
                          </Col>
                        )}
                      </Row>
                    ))}
                  </>
                )}
              </Form.List>
            </Form>
          </Spin>
        </div>
        {isEdit && (
          <div
            style={{
              marginTop: 8,
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            <Button
              className="text-white bg-close"
              onClick={() => {
                setIsEdit(false)
                getAll()
              }}
            >
              {L("TRANS_BTN_CANCEL")}
            </Button>
          </div>
        )}
      </div>
    )
  })
)
export default withRouter(PhaseCodeParent)
