import React, { useEffect, useState } from "react"
import { Button, Row, Col, Typography, Form, Popconfirm, Spin } from "antd"
import {
  DeleteOutlined,
  PlusCircleOutlined,
  EditOutlined,
} from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import { debounce } from "lodash"
import FormSelect from "@components/FormItem/FormSelect"

const { Text } = Typography
type IProps = {
  data: any
  loading?: any
  onSave?: (val?) => void
  onSearch?: (val?) => void
  onRemove?: (val?) => void
  options?: any[]
  allowSAP?: boolean | undefined
}
const TranslateListEditWithParentOption = ({
  data,
  onSave,
  onSearch,
  onRemove,
  loading = false,
  options = [],
  allowSAP = false,
  ...props
}: IProps) => {
  const [isEdit, setIsEdit] = useState<boolean>(false)
  const [form] = Form.useForm()
  const [formAdd] = Form.useForm()
  const mapDataToForm = (data: any[]) => {
    return data?.map((item) => {
      const vi =
        item.names?.find((n: any) => n.languageName === "vi")?.value || ""
      const en =
        item.names?.find((n: any) => n.languageName === "en")?.value || ""
      return { ...item, vi, en }
    })
  }
  const mapFormToData = (formData: any[]) => {
    return formData.map((item) => ({
      ...item,
      names: [
        { languageName: "en", value: item.en },
        { languageName: "vi", value: item.vi },
      ],
    }))
  }
  useEffect(() => {
    if (data) {
      form.setFieldsValue({ data: mapDataToForm(data) })
    }
  }, [data])

  const handleAdd = async () => {
    try {
      const values = await formAdd.validateFields()

      if (onSave) {
        onSave({
          parentId: values.parentId,
          names: [
            { languageName: "en", value: values.en },
            { languageName: "vi", value: values.vi },
          ],
        })
      }
      formAdd.resetFields()
    } catch (err) {
      // Validation failed
    }
  }
  const handleRemove = (index: any) => {
    const items = form.getFieldValue("data") || []
    const item = items[index]
    if (onRemove) {
      onRemove(item?.id)
    }
  }
  const handleSearch = (val: any) => {
    if (onSearch) {
      onSearch(val)
    }
  }
  const handleSave = async (index) => {
    console.log(index)
    const values = await form.validateFields()
    const result = mapFormToData(values.data || [])
    const oldItem = mapDataToForm(data || [])[index]
    const newItem = values.data[index]

    if (
      oldItem?.parentId !== newItem?.parentId ||
      oldItem?.vi !== newItem?.vi ||
      oldItem?.en !== newItem?.en ||
      oldItem?.maSAP !== newItem?.maSAP
    ) {
      if (onSave) {
        onSave(result[index])
      }
    }
  }

  return (
    <div className="flex column flex-1" style={{ minHeight: 400 }}>
      <Form form={formAdd}>
        <Row gutter={[8, 0]}>
          {isEdit ? (
            <>
              {allowSAP && (
                <Col span={20}>
                  <FormInput
                    placeholder={L("MASTERDATA_DETAIL_SAP_CODE")}
                    name={"maSAP"}
                    rules={rules.sortText}
                  />
                </Col>
              )}
              <Col span={20}>
                <FormSelect
                  name={"parentId"}
                  rule={rules.required}
                  placeholder={L("TRANS_LIST_SELECT_PARENT_ID")}
                  options={options}
                />
              </Col>
              <Col span={20}>
                <FormInput
                  name={"vi"}
                  rules={rules.required}
                  prefix={<span className="famfamfam-flags vn"></span>}
                  placeholder={L("TRANS_LIST_INPUT_VIETNAMESE")}
                />
              </Col>

              <Col span={20}>
                <FormInput
                  name={"en"}
                  prefix={<span className="famfamfam-flags gb"></span>}
                  rules={rules.required}
                  placeholder={L("TRANS_LIST_INPUT_ENLGLISH")}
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
        <Col span={23}>
          <Row gutter={[8, 8]} justify="space-between">
            <Col flex="1">
              <Text strong> {L("MASTERDATA_DETAIL_SAP_CODE")}</Text>
            </Col>
            <Col flex="1">
              <Text strong> {L("TRANS_LIST_PARENT_ID")}</Text>
            </Col>
            <Col flex="1">
              <Text strong> {L("TRANS_LIST_VIETNAMESE")}</Text>
            </Col>
            <Col flex="1">
              <Text strong> {L("TRANS_LIST_ENLGLISH")}</Text>
            </Col>
          </Row>
        </Col>
      </Row>
      <div
        style={{ maxHeight: "fit-content", flex: 1, overflow: "hidden auto" }}
      >
        <Spin spinning={loading}>
          <Form className="form-custom-disable" disabled={!isEdit} form={form}>
            <Form.List name="data">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <Row key={key} gutter={[8, 0]}>
                      <Col span={23}>
                        <Row gutter={[8, 8]} justify="space-between">
                          <Col flex="1">
                            <FormInput
                              key={key}
                              name={[name, "maSAP"]}
                              {...restField}
                              rules={rules.sortText}
                              onBlur={() => handleSave(name)}
                            />
                          </Col>
                          <Col flex="1">
                            <FormSelect
                              name={[name, "parentId"]}
                              rule={rules.required}
                              disabled={!isEdit}
                              placeholder={L("TRANS_LIST_SELECT_PARENT_ID")}
                              options={options}
                              onChange={() => handleSave(name)}
                            />
                          </Col>
                          <Col flex="1">
                            <FormInput
                              key={key}
                              {...restField}
                              name={[name, "vi"]}
                              rules={rules.unRequired}
                              onBlur={() => handleSave(name)}
                            />
                          </Col>
                          <Col flex="1">
                            <FormInput
                              key={key}
                              {...restField}
                              name={[name, "en"]}
                              rules={rules.unRequired}
                              onBlur={() => handleSave(name)}
                            />
                          </Col>
                        </Row>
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
            onClick={() => {
              setIsEdit(false)
            }}
          >
            {L("TRANS_BTN_CANCEL")}
          </Button>
        </div>
      )}
    </div>
  )
}

export default TranslateListEditWithParentOption
