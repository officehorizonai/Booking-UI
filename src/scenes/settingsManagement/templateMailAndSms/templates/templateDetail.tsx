import React, { useEffect, useMemo, useRef } from "react"
import { inject, observer } from "mobx-react"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Card, Col, Form, Modal, Row, Tabs, Button, Input } from "antd"
import { validateMessages } from "@lib/validation"
import AppConsts, { appPermissions } from "@lib/appconst"
import FormSelect from "@components/FormItem/FormSelect"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import {
  getOptionsFromEnum,
  ModuleTemplateEmailEnum,
  NotificationMethodEnum,
} from "@lib/enum"
import AppDataStore from "@stores/appDataStore"
import { useWatch } from "antd/es/form/Form"
import FieldSelector from "@components/FieldSelector"
import SystemConfigurationStore from "@stores/system/SystemConfigurationStore"
import { getNotificationTemplateGroupedOptions } from "@lib/optionEnum"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import SyncfusionRichTextTemplate, {
  SyncfusionRichTextRef,
} from "@components/Inputs/SyncfusionRichTextTemplate/SyncfusionRichTextTemplate"

const { formVerticalLayout } = AppConsts
const { TabPane } = Tabs
const modules = getOptionsFromEnum(ModuleTemplateEmailEnum, "MODULE")

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  type: NotificationMethodEnum
  systemConfigurationStore: SystemConfigurationStore
  appDataStore: AppDataStore
}

const TemplateEmailDetailModal = inject(
  Stores.SystemConfigurationStore,
  Stores.AppDataStore
)(
  observer((props: Props) => {
    const [formRef] = Form.useForm<any>()
    const documentEditorRefs = useRef<{ [key: string]: any }>({})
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
        props.appDataStore.getListPrintingTemplate() // Fetch print templates when modal is visible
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
          subject: "",
          templateContent: "",
        }))
        formRef.setFieldsValue({
          notificationTemplates: initialTemplates,
        })
      } else {
        await props.systemConfigurationStore.getTemplate(id)
        const detailData = props.systemConfigurationStore.detailTemplate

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
              subject:
                detailData.notificationTemplates[languageKey]?.subject || "",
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
            subject: "",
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
      // Add templateName to each template
      const processedTemplates = notificationTemplates.map((template) => ({
        ...template,
        templateName: formValues.notificationName || "",
      }))

      let res: any = {
        moduleId: formValues.moduleId,
        projectId: formValues.projectId,
        notificationName: formValues.notificationName,
        notificationCode: formValues.notificationCode,
        notificationAttachmentIds: formValues.notificationAttachmentIds,
        emailSenderId: formValues.emailSenderId,
        notificationMethod: methodId, // 2: Email, 3: SMS
        notificationTemplates: processedTemplates,
        printingTemplateKeys: formValues.printingTemplateKeys || [],
      }

      if (id) {
        res = { ...res, id: id }
      }

      await props.systemConfigurationStore.createOrUpdateNotificationTemplate(
        res
      )
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
    }

    const {
      visible,
      // appDataStore: { projects, listPrintTemplate },
      systemConfigurationStore: {
        detailTemplate,
        isLoading,
        templateParameters,
      },
    } = props
    const methodId = detailTemplate?.notificationMethod ?? props.type

    const setEditorRef = React.useCallback(
      (langName: string, ref: SyncfusionRichTextRef | null) => {
        documentEditorRefs.current[`${langName}_templateContent`] = ref
      },
      []
    )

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
    // const getLanguageIndex = (languageName: string) => {
    //   const templates = formRef.getFieldValue("notificationTemplates") || []
    //   return templates.findIndex(
    //     (template: any) => template.languageName === languageName
    //   )
    // }
    // const isEmailMethod = methodId === NotificationMethodEnum.EMAIL
    return (
      <Modal
        title={L(detailTemplate?.name ?? L("DETAIL_HEADER_EMAIL_TEMPLATE"))}
        width={"80%"}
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
            {isGranted(appPermissions.setting.createAndUpdateEmailTemplate) && (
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
            <Card>
              <Row gutter={[8, 0]}>
                <Col sm={{ span: 12 }}>
                  <FormSelect
                    rule={[...rules.required]}
                    options={modules}
                    onChange={() => {
                      formRef.setFieldValue("notificationCode", null)
                    }}
                    label={L("TEMPLATE_DETAIL_MODULE")}
                    name={"moduleId"}
                  />
                </Col>
                <Col sm={{ span: 12 }}>
                  <FormSelect
                    rule={[...rules.required]}
                    options={getNotificationTemplateGroupedOptions(moduleId)}
                    label={L("TEMPLATE_DETAIL_FUNCTION")}
                    name={"notificationCode"}
                  />
                </Col>
                {/* <Col sm={{ span: 8 }}>
                  <FormSelect
                    rule={[...rules.required]}
                    options={projects}
                    label={L("TEMPLATE_DETAIL_PROJECT")}
                    name={"projectId"}
                  />
                </Col> */}

                <Col sm={{ span: 24 }}>
                  <FormInput
                    label={L("TEMPLATE_DETAIL_TEMMPLATE_NAME")}
                    rules={[...rules.required]}
                    name="notificationName"
                  />
                </Col>

                <Col sm={{ span: 24 }}>
                  <FormSelect
                    options={props.appDataStore.listPrintTemplate?.map(
                      (item: any) => ({
                        label: item.notificationTemplate?.templateName,
                        value: item?.key,
                      })
                    )}
                    label={L("TEMPLATE_DETAIL_PRINT_TEMPLATE_KEYS")}
                    name={"printingTemplateKeys"}
                    selectProps={{ mode: "multiple" }}
                  />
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
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.List name="notificationTemplates">
                  {(fields, { add, remove }) => {
                    // Initialize templates for each language if not exists
                    // if (fields.length === 0 && languages?.length > 0) {
                    //   languages.forEach((lang) => {
                    //     add({
                    //       languageName: lang.name,
                    //       templateName: "",
                    //       subject: "",
                    //       templateContent: "",
                    //     })
                    //   })
                    // }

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
                                {methodId === NotificationMethodEnum.EMAIL && (
                                  <Col sm={{ span: 24 }}>
                                    <Form.Item
                                      {...field}
                                      label={L("TEMPLATE_DETAIL_SUBJECT")}
                                      name={[field.name, "subject"]}
                                      rules={[...rules.required]}
                                    >
                                      <Input />
                                    </Form.Item>
                                  </Col>
                                )}
                                <Col sm={{ span: 18, offset: 0 }}>
                                  <Card>
                                    <Form.Item
                                      {...field}
                                      name={[field.name, "templateContent"]}
                                      getValueFromEvent={(value) => value}
                                    >
                                      <SyncfusionRichTextTemplate
                                        ref={(ref) =>
                                          setEditorRef(
                                            language?.name || "",
                                            ref
                                          )
                                        }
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

export default withRouter(TemplateEmailDetailModal)
