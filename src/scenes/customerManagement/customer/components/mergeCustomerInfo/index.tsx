import DataTable from "@components/DataTable"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { renderDate } from "@lib/helper"
import CustomerStore from "@stores/customer/customerStore"
import Stores from "@stores/storeIdentifier"
import { Table, Radio, Modal } from "antd"
import { inject, observer } from "mobx-react"
import React, { useState, useEffect } from "react"

type Props = {
  ids: [any, any]
  visible: boolean
  onClose: () => void
  onOk: (merged: any) => void
  customerStore: CustomerStore
}

const MergeCustomerInfo: React.FC<Props> = inject(Stores.CustomerStore)(
  observer(({ ids, visible, onClose, onOk, customerStore }) => {
    const [selected, setSelected] = useState<Record<string, "obj1" | "obj2">>(
      {}
    )
    const [obj1, setObj1] = useState<any>({})
    const [obj2, setObj2] = useState<any>({})

    useEffect(() => {
      const fetchData = async () => {
        const customer1 = ids[0] ? await customerStore.getForMerge(ids[0]) : {}
        const customer2 = ids[1] ? await customerStore.getForMerge(ids[1]) : {}
        setObj1(customer1)
        setObj2(customer2)
      }
      if (visible) {
        fetchData()
      }
    }, [visible])

    const handleSelect = (key: string, source: "obj1" | "obj2") => {
      setSelected((prev) => ({ ...prev, [key]: source }))
    }

    const fixedFields: { label: string; key: string }[] = [
      { label: L("MERGE_CUSTOMER_FULLNAME"), key: "fullName" },
      { label: L("MERGE_CUSTOMER_PHONE_NUMBER"), key: "primaryPhoneNumber" },
      { label: L("MERGE_CUSTOMER_EMAIL"), key: "primaryEmailAddress" },
      { label: L("MERGE_CUSTOMER_BIRTHDATE"), key: "birthDate" },
      { label: L("MERGE_CUSTOMER_PASSPORT"), key: "identifierCardNumber" },
      // { label: L("MERGE_CUSTOMER_ISSUE_DATE"), key: "issueDate" },
      // { label: L("MERGE_CUSTOMER_ISSUE_PLACE"), key: "issuePlace" },
      { label: L("MERGE_CUSTOMER_SOURCE"), key: "sourceId" },
      { label: L("MERGE_CUSTOMER_ADDRESS"), key: "currentAddress" },
      { label: L("MERGE_CUSTOMER_PERMANENT_ADDRESS"), key: "permanentAddress" },
      { label: L("MERGE_CUSTOMER_COMPANY_NAME"), key: "companyName" },
      { label: L("MERGE_CUSTOMER_COMPANY_ADDRESS"), key: "companyAddress" },
      { label: L("MERGE_CUSTOMER_POSITION"), key: "position" },
      { label: L("MERGE_CUSTOMER_TAX_CODE"), key: "companyTaxCode" },
      { label: L("MERGE_CUSTOMER_BENFICIARY"), key: "beneficiary" },
      { label: L("MERGE_CUSTOMER_BANK_ACCOUNT"), key: "bankNumber" },
      { label: L("MERGE_CUSTOMER_BANK_NAME"), key: "bankName" },
      { label: L("MERGE_CUSTOMER_BANK_ADDRESS"), key: "bankAddress" },
      { label: L("MERGE_CUSTOMER_SWIFTCODE"), key: "bankSwiftCode" },
    ]

    const handleOk = async () => {
      const merged = fixedFields.reduce((acc, field) => {
        const source = selected[field.key] || "obj1"
        const value = source === "obj1" ? obj1[field.key] : obj2[field.key]
        acc[field.key] = value

        return acc
      }, {} as Record<string, any>)

      const params = { fromCustomerId: ids[0], toCustomerId: ids[1], ...merged }
      await customerStore.mergeCustomer(params)

      await onOk(params)
      handleCancel()
    }
    const handleCancel = () => {
      onClose()
    }

    const columns = [
      {
        title: "Thông tin",
        dataIndex: "label",
        key: "label",
      },
      {
        title: obj1?.fullName || "Customer 1",
        dataIndex: "value1",
        key: "value1",
        render: (_: any, record: any) => {
          const value = obj1[record.key]
          let display: any = ""
          switch (record.key) {
            case "birthDate":
              display = renderDate(value)
              break
            case "currentAddress":
              display = value?.address
              break
            case "permanentAddress":
              display = value?.address
              break
            default:
              display = value ? (typeof value === "object" ? "obj" : value) : ""
              break
          }
          return (
            <Radio
              checked={selected[record.key] !== "obj2"}
              onChange={() => handleSelect(record.key, "obj1")}
            >
              {display}
            </Radio>
          )
        },
      },
      {
        title: obj2.fullName || "Customer 2",
        dataIndex: "value2",
        key: "value2",

        render: (_: any, record: any) => {
          const value = obj2[record.key]
          let display: any = ""
          switch (record.key) {
            case "birthDate":
              display = renderDate(value)
              break
            case "currentAddress":
              display = value?.address
              break
            case "permanentAddress":
              display = value?.address
              break
            default:
              display = value ? (typeof value === "object" ? "obj" : value) : ""
              break
          }
          return (
            <Radio
              checked={selected[record.key] === "obj2"}
              onChange={() => handleSelect(record.key, "obj2")}
            >
              {display}
            </Radio>
          )
        },
      },
    ]

    const data = fixedFields.map((f) => ({
      key: f.key,
      label: f.label,
    }))

    return (
      <Modal
        title={L("MERGE_CUSTOMER_MODAL_TITLE")}
        open={visible}
        width={"50%"}
        onOk={handleOk}
        onCancel={handleCancel}
        closable={false}
        style={{ top: 20 }}
        styles={{
          body: {},
        }}
      >
        <DataTable>
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            rowKey="key"
            scroll={{ y: "calc(100vh - 250px)" }}
          />
        </DataTable>
      </Modal>
    )
  })
)
export default withRouter(MergeCustomerInfo)
