import * as React from "react"

import { Input, Modal, Form, Select } from "antd"
import { L } from "../../../../lib/abpUtility"
import AppConsts from "../../../../lib/appconst"
import { validateMessages } from "../../../../lib/validation"
import rules from "@utils/validation"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import LanguageStore from "@stores/administrator/languageStore"
const { formVerticalLayout } = AppConsts

export interface ILanguageTextProps {
  languageStore: LanguageStore
  visible: boolean
  onCancel: () => void
  modalType: string
  onCreate: () => void
  loading?: boolean
}

const LanguageTextFormModal = inject(Stores.LanguageStore)(
  observer((props: ILanguageTextProps) => {
    const formRef: any = React.useRef(null)
    const { visible, onCancel, onCreate, modalType, loading } = props
    const languages: any = abp.localization.languages
    const languageSources: any = abp.localization.sources
    React.useEffect(() => {
      formRef?.current?.setFieldsValue({
        ...props.languageStore.editLanguageText,
      })
    }, [visible])
    const onOk = () => {
      formRef.current.validateFields().then(async (values: any) => {
        values.key = (values.key || "").trim()
        values.value = (values.value || "").trim()
        await props.languageStore.createOrUpdateLanguageText(values)
        await onCreate()
        formRef.current.resetFields()
      })
    }
    return (
      <Modal
        open={visible}
        cancelText={L("BTN_CANCEL")}
        okText={L("BTN_SAVE")}
        onCancel={onCancel}
        onOk={onOk}
        title={L("LANGUAGE_TEXT_CREATE_OR_UPDATE_TITLE")}
        confirmLoading={loading}
      >
        <Form
          layout={"vertical"}
          ref={formRef}
          validateMessages={validateMessages}
          size="large"
          {...formVerticalLayout}
        >
          <Form.Item
            label={L("LANGUAGE_TARGET")}
            name="languageName"
            rules={rules.required}
          >
            <Select className="full-width" disabled={modalType === "edit"}>
              {languages &&
                languages.map((language, index) => (
                  <Select.Option key={index} value={language.name}>
                    <i className={language.icon} /> {language.displayName}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
          <Form.Item
            label={L("LANGUAGE_TEXT_SOURCE")}
            name="sourceName"
            rules={rules.required}
          >
            <Select className="full-width" disabled={modalType === "edit"}>
              {languageSources &&
                languageSources.map((source, index) => (
                  <Select.Option key={index} value={source.name}>
                    {source.name}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
          <Form.Item
            label={L("LANGUAGE_TEXT_KEY")}
            name="key"
            rules={rules.required}
          >
            <Input disabled={modalType === "edit"} />
          </Form.Item>
          <Form.Item
            label={L("LANGUAGE_TEXT_VALUE")}
            name="value"
            rules={rules.required}
          >
            <Input.TextArea />
          </Form.Item>
        </Form>
      </Modal>
    )
  })
)

export default withRouter(LanguageTextFormModal)
