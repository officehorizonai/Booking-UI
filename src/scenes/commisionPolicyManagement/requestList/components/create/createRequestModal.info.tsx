import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import { AutoComplete, Col, Form, Input, Row, Select } from "antd"
import TextArea from "antd/es/input/TextArea"
import React, { useEffect, useState } from "react"
import {
  SDJCRMApplicationCommissionCommissionAgentResponseDto,
  SDJCRMApplicationCommissionCommissionResponseDto,
} from "src/api/model"
import SelectCommissionPolicyModal from "../shared/selectCommissionPolicyModal"

type Props = {
  initPolicy?: SDJCRMApplicationCommissionCommissionResponseDto
  selectedPolicy: SDJCRMApplicationCommissionCommissionResponseDto | null
  setSelectedPolicy: React.Dispatch<
    React.SetStateAction<SDJCRMApplicationCommissionCommissionResponseDto | null>
  >
  agentData?: SDJCRMApplicationCommissionCommissionAgentResponseDto[]
  isEdit?: boolean
  initAgentId?: number
}

const CreateRequestModalInfo: React.FC<Props> = ({
  initPolicy,
  selectedPolicy,
  setSelectedPolicy,
  agentData,
  isEdit = false,
  initAgentId,
}) => {
  const [isPolicyModalVisible, setIsPolicyModalVisible] = useState(false)
  const [wbsOptions
    // , setWbsOptions
  ] = useState<
    { value: string; label: string }[]
  >([])

  const form = Form.useFormInstance()

  // Watch selected WBS values so each field can exclude codes chosen elsewhere
  const wbS1 = Form.useWatch("wbS1", form)
  const wbS2 = Form.useWatch("wbS2", form)
  const wbS3 = Form.useWatch("wbS3", form)

  // Build options for a given field, disabling values already chosen in the others
  const getWbsOptionsFor = (currentField: "wbS1" | "wbS2" | "wbS3") => {
    const selectedByOthers = [
      { field: "wbS1", value: wbS1 },
      { field: "wbS2", value: wbS2 },
      { field: "wbS3", value: wbS3 },
    ]
      .filter((item) => item.field !== currentField && item.value)
      .map((item) => item.value)

    return wbsOptions.map((option) => ({
      ...option,
      disabled: selectedByOthers.includes(option.value),
    }))
  }

  useEffect(() => {
    if (initPolicy) {
      setSelectedPolicy(initPolicy)
      form.setFieldsValue({ commissionId: initPolicy.id })
    }
  }, [initPolicy, form])

  // Set agentId from initAgentId or default to first agent
  useEffect(() => {
    if (!agentData || agentData.length === 0) return

    const currentAgentId = form.getFieldValue("agentId")
    if (currentAgentId) return

    if (initAgentId) {
      form.setFieldsValue({ agentId: initAgentId })
    }
  }, [agentData, initAgentId, isEdit, form])

  // Fetch WBS codes when selectedPolicy changes and has budgetCommissionId
  // useEffect(() => {
  //   const budgetCommissionId = selectedPolicy?.budgetCommissionId
  //   if (
  //     budgetCommissionId &&
  //     budgetCommissionId !== "00000000-0000-0000-0000-000000000000"
  //   ) {
  //     budgetService
  //       .getCommissionWbsPayload(budgetCommissionId)
  //       .then((result) => {
  //         const allWbsCodes: string[] = []
  //           ; (result?.budgets || []).forEach((budget: any) => {
  //             ; (budget?.wbsList || []).forEach((wbs: any) => {
  //               if (wbs.wbsCode && !allWbsCodes.includes(wbs.wbsCode)) {
  //                 allWbsCodes.push(wbs.wbsCode)
  //               }
  //             })
  //           })
  //         setWbsOptions(
  //           allWbsCodes.map((code) => ({ value: code, label: code }))
  //         )
  //       })
  //       .catch(() => {
  //         setWbsOptions([])
  //       })
  //   } else {
  //     setWbsOptions([])
  //     if (budgetCommissionId === "00000000-0000-0000-0000-000000000000") {
  //       message.warning(L("BUDGET_COMMISSION_WBS_NOT_CONFIGURED"))
  //     }
  //   }
  // }, [selectedPolicy])

  return (
    <Row gutter={[8, 0]}>
      <Col sm={{ span: 6, offset: 0 }}>
        <FormInput
          label={L("REQUEST_NUMBER")}
          placeholder=""
          rules={[...rules.normalText]}
          name="code"
          disabled
        />
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <FormInput
          label={L("TITLE")}
          rules={[...rules.required, ...rules.normalText]}
          name="name"
        />
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <FormInput
          label="PO/PR SAP"
          name="codeSAP"
          placeholder=""
          rules={[...rules.normalText]}
          disabled
        />
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item
          label={L("VAT_RATE")}
          name="rateVAT"
          rules={[...rules.required]}
        >
          <Input
            placeholder="0-100%"
            suffix="%"
            classNames={{
              input: "text-right",
            }}
            onKeyPress={(e) => {
              if (!/[0-9.]/.test(e.key)) {
                e.preventDefault()
              }
            }}
            onPaste={(e) => {
              const pastedText = e.clipboardData.getData("text")
              if (!/^[0-9.]+$/.test(pastedText)) {
                e.preventDefault()
              }
            }}
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item name="commissionId" rules={[...rules.required]} hidden>
          <Input />
        </Form.Item>

        <Form.Item
          label={L("COMMISSION_POLICY")}
          name="tempCommissionName"
          rules={[...rules.required]}
        >
          <Input
            readOnly
            placeholder={L("SELECT_COMMISSION_POLICY")}
            value={selectedPolicy?.tenChuongTrinh || ""}
            disabled={!!initPolicy}
            onClick={() => setIsPolicyModalVisible(true)}
            style={{ cursor: "pointer" }}
            suffix={
              <span
                style={{ color: "#999" }}
                onClick={() => !initPolicy && setIsPolicyModalVisible(true)}
              >
                <svg
                  width="20"
                  height="14"
                  viewBox="0 0 20 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 5H19M1 9H19M10 5V13M3 13H17C17.5304 13 18.0391 12.7893 18.4142 12.4142C18.7893 12.0391 19 11.5304 19 11V3C19 2.46957 18.7893 1.96086 18.4142 1.58579C18.0391 1.21071 17.5304 1 17 1H3C2.46957 1 1.96086 1.21071 1.58579 1.58579C1.21071 1.96086 1 2.46957 1 3V11C1 11.5304 1.21071 12.0391 1.58579 12.4142C1.96086 12.7893 2.46957 13 3 13Z"
                    stroke="#961212"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
            }
          />
        </Form.Item>
      </Col>

      {isPolicyModalVisible && (
        <SelectCommissionPolicyModal
          visible={isPolicyModalVisible}
          onCancel={() => setIsPolicyModalVisible(false)}
          onSelect={(policy) => {
            setSelectedPolicy(policy)
            form.setFieldsValue({
              commissionId: policy.id,
              tempCommissionName: policy.tenChuongTrinh,
            })
            setIsPolicyModalVisible(false)
          }}
          selectedPolicyId={selectedPolicy?.id}
        />
      )}

      <Col sm={{ span: 6, offset: 0 }}>
        <FormInput
          label={L("BROKERAGE_CONTRACT_NUMBER")}
          name="contractBrokerageNumber"
          placeholder={L("INPUT_TEXT")}
          rules={[...rules.required]}
        />
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <FormDatePicker label={L("START_DATE")} name="contractDateFrom" />
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <FormDatePicker label={L("END_DATE")} name="contractDateTo" />
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item label="WBS 1" name="wbS1" rules={[...rules.required]}>
          <AutoComplete
            options={getWbsOptionsFor("wbS1")}
            placeholder={L("INPUT_TEXT")}
            filterOption={(inputValue, option) =>
              option?.value?.toLowerCase().includes(inputValue.toLowerCase()) ??
              false
            }
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item
          label={L("WBS_1_RATE")}
          name="rateWBS1"
          rules={[...rules.required]}
        >
          <Input
            placeholder="1-100%"
            suffix="%"
            classNames={{
              input: "text-right",
            }}
            onKeyPress={(e) => {
              if (!/[0-9.]/.test(e.key)) {
                e.preventDefault()
              }
            }}
            onPaste={(e) => {
              const pastedText = e.clipboardData.getData("text")
              if (!/^[0-9.]+$/.test(pastedText)) {
                e.preventDefault()
              }
            }}
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item label="WBS 2" name="wbS2">
          <AutoComplete
            options={getWbsOptionsFor("wbS2")}
            placeholder={L("INPUT_TEXT")}
            filterOption={(inputValue, option) =>
              option?.value?.toLowerCase().includes(inputValue.toLowerCase()) ??
              false
            }
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item label={L("WBS_2_RATE")} name="rateWBS2">
          <Input
            placeholder="1-100%"
            suffix="%"
            classNames={{
              input: "text-right",
            }}
            onKeyPress={(e) => {
              if (!/[0-9.]/.test(e.key)) {
                e.preventDefault()
              }
            }}
            onPaste={(e) => {
              const pastedText = e.clipboardData.getData("text")
              if (!/^[0-9.]+$/.test(pastedText)) {
                e.preventDefault()
              }
            }}
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item label="WBS 3" name="wbS3">
          <AutoComplete
            options={getWbsOptionsFor("wbS3")}
            placeholder={L("INPUT_TEXT")}
            filterOption={(inputValue, option) =>
              option?.value?.toLowerCase().includes(inputValue.toLowerCase()) ??
              false
            }
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item label={L("WBS_3_RATE")} name="rateWBS3">
          <Input
            placeholder="1-100%"
            suffix="%"
            classNames={{
              input: "text-right",
            }}
            onKeyPress={(e) => {
              if (!/[0-9.]/.test(e.key)) {
                e.preventDefault()
              }
            }}
            onPaste={(e) => {
              const pastedText = e.clipboardData.getData("text")
              if (!/^[0-9.]+$/.test(pastedText)) {
                e.preventDefault()
              }
            }}
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 6, offset: 0 }}>
        <Form.Item
          label={L("SELECT_AGENT")}
          name="agentId"
          rules={[...rules.required]}
        >
          <Select
            showSearch
            placeholder={L("SELECT_AGENT")}
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
            }
            options={agentData?.map((agent) => ({
              value: agent.id,
              label: agent.name || agent.maSAP || `Agent ${agent.id}`,
            }))}
            disabled={!!initAgentId}
          />
        </Form.Item>
      </Col>

      <Col sm={{ span: 24, offset: 0 }}>
        <Form.Item
          label={L("DESCRIPTION")}
          name="description"
          rules={rules.longText}
        >
          <TextArea rows={3} placeholder="mô tả - diễn giải" />
        </Form.Item>
      </Col>
    </Row>
  )
}

export default CreateRequestModalInfo
