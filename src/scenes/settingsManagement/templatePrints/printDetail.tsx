import React, { useEffect, useMemo, useRef } from "react"
import { inject, observer } from "mobx-react"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import {
  Button,
  Card,
  Col,
  ColorPicker,
  Form,
  Modal,
  Radio,
  Row,
  Select,
  Tabs,
} from "antd"
import SystemConfigurationStore from "@stores/system/SystemConfigurationStore"
import { validateMessages } from "@lib/validation"
import AppConsts, { appPermissions } from "@lib/appconst"
import FormSelect from "@components/FormItem/FormSelect"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import FieldSelector from "@components/FieldSelector"
import {
  getOptionsFromEnum,
  ModuleTemplatePrintEnum,
  NotificationMethodEnum,
  PdfFontFamilyEnum,
} from "@lib/enum"
import AppDataStore from "@stores/appDataStore"
import { useWatch } from "antd/es/form/Form"
import SyncfusionDocumentEditor, {
  SyncfusionDocumentEditorRef,
} from "@components/Inputs/SyncfusionDocumentEditor"
import { getNotificationTemplateGroupedOptions } from "@lib/optionEnum"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormNumber from "@components/FormItem/FormNumber"
import UploadFileFakeUuid from "@components/FileUpload/UploadFileFakeUuid"

const { formVerticalLayout } = AppConsts
const { TabPane } = Tabs
const modules = getOptionsFromEnum(ModuleTemplatePrintEnum, "MODULE")
const listFontFamily = getOptionsFromEnum(PdfFontFamilyEnum, "FONT_FAMILY")

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  systemConfigurationStore: SystemConfigurationStore
  appDataStore: AppDataStore
}

const PrintDetailModal = inject(
  Stores.SystemConfigurationStore,
  Stores.AppDataStore
)(
  observer((props: Props) => {
    const [formRef] = Form.useForm<any>()
    const [isTextWaterMark, setIsTextWaterMark] = React.useState(true)

    const documentEditorRefs = useRef<{
      [key: string]: SyncfusionDocumentEditorRef | null
    }>({})
    const moduleId = useWatch("moduleId", formRef)
    const notificationCode = useWatch("notificationCode", formRef)
    const projectId = useWatch("projectId", formRef)

    const languages = useMemo(() => {
      return abp.localization.languages.filter((val: any) => !val.isDisabled)
    }, [])

    useEffect(() => {
      getParameters({ moduleId, notificationCode, projectId })
    }, [moduleId, notificationCode, projectId])

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.systemConfigurationStore.clearDetailTemplate()
        formRef.resetFields()
        // Initialize empty templates for each language
        const initialTemplates = languages.map((lang) => ({
          languageName: lang.name,
          templateName: "",
          templateContent: "",
        }))
        formRef.setFieldsValue({
          notificationTemplates: initialTemplates,
          notificationTemplate: { isTextWaterMark: true },
        })

        // Clear document editors content
        Object.keys(documentEditorRefs.current).forEach((key) => {
          if (documentEditorRefs.current[key]) {
            documentEditorRefs.current[key]?.setValue("")
          }
        })
        setIsTextWaterMark(true)
      } else {
        await props.systemConfigurationStore.getTemplatePrint(id)
        const detailData = props.systemConfigurationStore.detailTemplatePrint
        if (detailData?.isTextWaterMark) {
          setIsTextWaterMark(true)
        } else {
          setIsTextWaterMark(false)
        }
        // Transform data if it comes in old format (object) to new format (array)
        let notificationTemplates: any[] = []
        if (detailData?.notificationTemplates) {
          if (Array.isArray(detailData.notificationTemplates)) {
            // Already in array format
            notificationTemplates = detailData.notificationTemplates
          } else {
            // Convert from object format to array format
            notificationTemplates = Object.keys(
              detailData.notificationTemplates
            ).map((languageKey) => ({
              languageName: languageKey,
              templateName: detailData.notificationName || "",
              templateContent:
                detailData.notificationTemplates[languageKey]
                  ?.templateContent || "",
            }))
          }
        } else {
          // Initialize empty templates for each language
          notificationTemplates = languages.map((lang) => ({
            languageName: lang.name,
            templateName: detailData?.notificationName || "",
            templateContent: "",
          }))
        }

        formRef.setFieldsValue({
          ...detailData,
          notificationTemplates,
        })
      }
    }

    const getParameters = async (params: any) => {
      if (params.moduleId && params.notificationCode) {
        await props.systemConfigurationStore.getParameters({
          moduleId: params.moduleId,
          notificationCode: params.notificationCode,
          projectId: params.projectId,
        })
      } else {
        props.systemConfigurationStore.clearTemplateParameters()
      }
    }
    const handleSave = async (id?) => {
      const formValues = await formRef.validateFields()

      // notificationTemplates is already in array format from Form.List
      const notificationTemplates = formValues.notificationTemplates || []

      // Get content from document editors and add to each template
      const processedTemplates = notificationTemplates.map(
        (template, index) => {
          const editorKey = `${template.languageName}_templateContent`
          let templateContent = template.templateContent || ""

          // Get current content from document editor
          if (documentEditorRefs.current[editorKey]) {
            templateContent =
              documentEditorRefs.current[editorKey]?.getValue() || ""
          }

          return {
            ...template,
            templateName: formValues.notificationName || "",
            templateContent,
          }
        }
      )

      let res: any = {
        moduleId: formValues.moduleId,
        projectId: formValues.projectId,
        notificationName: formValues.notificationName,
        notificationCode: formValues.notificationCode,
        notificationMethod: NotificationMethodEnum.DocxEditor,
        notificationTemplates: processedTemplates,
        isActive: formValues.isActive,
        isTextWaterMark: formValues.isTextWaterMark,
        waterMarkText: formValues.waterMarkText,
        waterMarkPictureUrl: formValues.waterMarkPictureUrl,
        waterMarkFontFamily: formValues.waterMarkFontFamily,
        waterMarkFontSize: formValues.waterMarkFontSize,
        waterMarkColor: formValues.waterMarkColor,
        isHorizontalWaterMark: formValues.isHorizontalWaterMark,
        waterMarkPictureRatio: formValues.waterMarkPictureRatio,
        willBlur: formValues.willBlur,
      }

      if (id) {
        res = { ...res, id: id }
      }

      await props.systemConfigurationStore.createOrUpdatePrintingTemplate(res)
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.resetFields()
      // Clear document editors
      Object.keys(documentEditorRefs.current).forEach((key) => {
        if (documentEditorRefs.current[key]) {
          documentEditorRefs.current[key]?.setValue("")
        }
      })
      props.onCancel()
    }

    const handleFieldSelect = (field: any, languageName: string) => {
      try {
        const editorKey = `${languageName}_templateContent`
        const editor = documentEditorRefs.current[editorKey]

        if (editor) {
          // Insert field với format {{fieldKey}}
          const fieldText = `{:${field.key}:}`
          editor.insertText(fieldText)
          editor.focus()
        }
      } catch (error) {
        console.error("Error inserting field:", error)
      }
    }

    const {
      visible,
      appDataStore: { projects },
      systemConfigurationStore: {
        isLoading,
        detailTemplatePrint,

        templateParameters,
      },
    } = props

    return (
      <Modal
        title={L(
          detailTemplatePrint?.name ?? L("DETAIL_HEADER_EMAIL_TEMPLATE")
        )}
        width={"96%"}
        wrapClassName="modal-color-header"
        style={{ top: 20 }}
        open={visible}
        okText={L("BTN_SAVE")}
        cancelText={L("BTN_CANCEL")}
        onCancel={handleClose}
        footer={
          <div className="d-flex justify-content-end">
            <Button className="mr-1" onClick={() => handleClose()}>
              {L("BTN_BACK")}
            </Button>
            {isGranted(
              appPermissions.setting.createAndUpdatePrintingTemplate
            ) && (
              <Button
                loading={isLoading}
                type="primary"
                onClick={() => handleSave(props.id)}
              >
                {L("BTN_SAVE")}
              </Button>
            )}
          </div>
        }
        confirmLoading={isLoading}
      >
        <div className="p-1">
          <Form
            layout="vertical"
            form={formRef}
            validateMessages={validateMessages}
            {...formVerticalLayout}
          >
            <Row gutter={[8, 8]}>
              <Col sm={{ span: 24 }}>
                <Card>
                  <Row gutter={[8, 0]}>
                    <Col sm={{ span: 12 }}>
                      <FormInput
                        label={L("TEMPLATE_DETAIL_PRINT_TEMPLATE_NAME")}
                        rules={[...rules.required]}
                        name="notificationName"
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <FormSelect
                        rule={[...rules.required]}
                        options={projects}
                        label={L("TEMPLATE_DETAIL_PROJECT")}
                        name={"projectId"}
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <FormSelect
                        rule={[...rules.required]}
                        options={modules}
                        label={L("TEMPLATE_DETAIL_MODULE")}
                        name={"moduleId"}
                        onChange={() => {
                          formRef.setFieldValue("notificationCode", null)
                        }}
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <FormSelect
                        rule={[...rules.required]}
                        options={getNotificationTemplateGroupedOptions(
                          moduleId
                        )}
                        label={L("TEMPLATE_DETAIL_FUNCTION")}
                        name={"notificationCode"}
                      />
                    </Col>
                    <Col sm={{ span: 24 }}>
                      <Form.Item name="isTextWaterMark" {...formVerticalLayout}>
                        <Radio.Group
                          className="w-100"
                          onChange={(val) =>
                            setIsTextWaterMark(val.target.value)
                          }
                        >
                          <Row gutter={[8, 4]}>
                            <Col span={12} className="flex">
                              <Radio value={true} />
                              <div className="pointer text-link-hover">
                                {L("TEMPLATE_DETAIL_IS_TEXT_WATERMARK_TEXT")}
                              </div>
                            </Col>
                            <Col span={12} className="flex">
                              <Radio value={false} />
                              <div className="pointer text-link-hover">
                                {L("TEMPLATE_DETAIL_IS_TEXT_WATERMARK_IMAGE")}
                              </div>
                            </Col>
                          </Row>
                        </Radio.Group>
                      </Form.Item>
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <FormInput
                        label={L("TEMPLATE_DETAIL_PRINT_WATERMARK_TEXT")}
                        // rules={[...rules.required]}
                        disabled={!isTextWaterMark}
                        name="waterMarkText"
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <Form.Item
                        label={L("TEMPLATE_DETAIL_PRINT_WATERMARK_IMAGE")}
                        name="waterMarkPictureUrl"
                      >
                        <UploadFileFakeUuid
                          handleAfterUpload={(imageUrl) => {
                            formRef.setFieldValue(
                              "waterMarkPictureUrl",
                              imageUrl
                            )
                          }}
                          disabled={isTextWaterMark}
                          initImageUrl={
                            props.systemConfigurationStore.detailTemplatePrint
                              ?.waterMarkPictureUrl
                          }
                        />
                      </Form.Item>
                    </Col>

                    <Col sm={{ span: 12 }}>
                      <FormSelect
                        label={L("TEMPLATE_DETAIL_PRINT_FONT_FAMILY")}
                        options={listFontFamily}
                        name={"waterMarkFontFamily"}
                        disabled={!isTextWaterMark}
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <FormSelect
                        label={L(
                          "TEMPLATE_DETAIL_PRINT_WATERMARK_PICTURE_RATIO"
                        )}
                        options={[{ id: 1, label: L("AUTO") }]}
                        name={"waterMarkPictureRatio"}
                        disabled={isTextWaterMark}
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <FormNumber
                        label={L("TEMPLATE_DETAIL_PRINT_WATERMARK_FONT_SIZE")}
                        // rule={[...rules.required]}
                        max={100}
                        min={50}
                        name="waterMarkFontSize"
                        disabled={!isTextWaterMark}
                      />
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <Form.Item
                        label={L("CUSTOMER_DETAIL_GENDER")}
                        name={"willBlur"}
                      >
                        <Select
                          placeholder={L(
                            "TEMPLATE_DETAIL_PRINT_WATERMARK_WILL_BLUR"
                          )}
                          disabled={isTextWaterMark}
                          style={{ width: "100%" }}
                        >
                          {[
                            { id: true, value: true, label: L("BLUR_YES") },
                            { id: false, value: false, label: L("BLUR_NO") },
                          ].map((gender: any, index) => (
                            <Select.Option key={index} value={gender.value}>
                              {L(gender.label)}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col sm={{ span: 12 }}>
                      <Form.Item
                        label={L("TEMPLATE_DETAIL_IS_HORIZONTAL_WATERMARK")}
                        name="isHorizontalWaterMark"
                        {...formVerticalLayout}
                      >
                        <Radio.Group className="w-100">
                          <Row gutter={[8, 4]}>
                            <Col span={12} className="flex">
                              <Radio value={false} />
                              <div className="pointer text-link-hover">
                                {L("TEMPLATE_DETAIL_NOT_HORIZONTAL_WATERMARK")}
                              </div>
                            </Col>
                            <Col span={12} className="flex">
                              <Radio value={true} />
                              <div className="pointer text-link-hover">
                                {L("TEMPLATE_DETAIL_HORIZONTAL_WATERMARK")}
                              </div>
                            </Col>
                          </Row>
                        </Radio.Group>
                      </Form.Item>
                    </Col>
                    <Col sm={{ span: 12 }}></Col>
                    <Col sm={{ span: 12 }}>
                      <Form.Item
                        label={L("TEMPLATE_DETAIL_PRINT_WATERMARK_COLOR")}
                        name={"waterMarkColor"}
                        getValueFromEvent={(color) =>
                          color ? color.toHexString() : undefined
                        }
                      >
                        <ColorPicker
                          showText
                          allowClear
                          disabled={!isTextWaterMark}
                        />
                      </Form.Item>
                    </Col>
                    {props.id && (
                      <Col span={24}>
                        <FormCheckbox
                          name="isActive"
                          label={L("ACCOUNT_TYPE_DETAIL_ACTIVE")}
                        />
                      </Col>
                    )}
                  </Row>
                </Card>
              </Col>
            </Row>
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.List name="notificationTemplates">
                  {(fields, { add, remove }) => {
                    // Initialize templates for each language if not exists
                    if (fields.length === 0 && languages?.length > 0) {
                      languages.forEach((lang) => {
                        add({
                          languageName: lang.name,
                          templateName: "",
                          templateContent: "",
                        })
                      })
                    }

                    return (
                      <Tabs defaultActiveKey="0">
                        {fields.map((field, index) => {
                          const language =
                            languages?.find(
                              (lang) =>
                                lang.name ===
                                formRef.getFieldValue([
                                  "notificationTemplates",
                                  index,
                                  "languageName",
                                ])
                            ) || languages?.[index]

                          return (
                            <TabPane
                              tab={
                                language?.displayName || `Language ${index + 1}`
                              }
                              key={index.toString()}
                            >
                              <Row gutter={[16, 0]}>
                                <Form.Item
                                  {...field}
                                  name={[field.name, "languageName"]}
                                  style={{ display: "none" }}
                                  initialValue={language?.name}
                                >
                                  <input type="hidden" />
                                </Form.Item>

                                <Col sm={{ span: 18, offset: 0 }}>
                                  <Card>
                                    <Form.Item
                                      {...field}
                                      name={[field.name, "templateContent"]}
                                      getValueFromEvent={(value) => value}
                                    >
                                      <SyncfusionDocumentEditor
                                        ref={(ref) => {
                                          documentEditorRefs.current[
                                            `${language?.name}_templateContent`
                                          ] = ref
                                        }}
                                      />
                                    </Form.Item>
                                  </Card>
                                </Col>

                                <Col sm={{ span: 6, offset: 0 }}>
                                  <FieldSelector
                                    fields={templateParameters || []}
                                    onFieldSelect={(fieldItem) =>
                                      handleFieldSelect(
                                        fieldItem,
                                        language?.name || ""
                                      )
                                    }
                                    loading={isLoading}
                                  />
                                </Col>
                              </Row>
                            </TabPane>
                          )
                        })}
                      </Tabs>
                    )
                  }}
                </Form.List>
              </Col>
            </Row>
          </Form>
        </div>
      </Modal>
    )
  })
)

export default withRouter(PrintDetailModal)
