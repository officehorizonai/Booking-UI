import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Button, Col, Modal, Row, Table, Upload } from "antd"
import ImportStore from "@stores/common/importStore"
import { DownloadOutlined, InboxOutlined } from "@ant-design/icons"
import * as XLSX from "xlsx"
import AppConsts from "@lib/appconst"
import { ImportColumnModel } from "@models/common/importColumnModel"
import importService from "@services/common/importService"
const dayjs = require("dayjs")
const { Dragger } = Upload
const { align } = AppConsts
type Props = {
  moduleId: any
  visible: boolean
  onCancel: any
  onOk: any
  importStore: ImportStore
}

const ReviewImportExcel = inject(Stores.ImportStore)(
  observer(({ importStore, ...props }: Props) => {
    const formRef = useRef<any>(null)
    const [jsonData, setJsonData] = useState<any[]>([])
    const [columns, setColumns] = useState<any[]>([])
    useEffect(() => {
      if (props.visible) {
        getDetail(props.moduleId)
      } else setJsonData([])
    }, [props.visible])

    const getDetail = async (module: number) => {
      await importStore.getModelValidation(module)

      getColumns(importStore.listValidation)
    }

    const getTemplate = async () => {
      await importStore.getTemplate(props.moduleId)
    }

    const handleFileUpload = (file: File) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        const binaryStr = e.target?.result
        if (!binaryStr) return

        const workbook = XLSX.read(binaryStr, { type: "binary" })
        const sheetName = workbook.SheetNames[0] // Read first sheet
        const sheet = workbook.Sheets[sheetName]
        const data = XLSX.utils.sheet_to_json(sheet, {
          raw: false, // lấy giá trị hiển thị thay vì giá trị gốc
        }) // Convert to JSON

        setJsonData(data)
      }

      reader.readAsBinaryString(file)
      return false // Prevent Ant Design's default upload behavior
    }
    const getColumns = async (column: ImportColumnModel[]) => {
      const cols = column.map((item) => {
        let col: any = item
        const validateCell = (value: any): boolean => {
          const { isRequired, minLength, maxLength, dataType } = item

          // 1. Bắt buộc nhập
          if (
            isRequired &&
            (value === null || value === undefined || value === "")
          ) {
            return false
          }

          // 2. Kiểm tra độ dài chuỗi
          if (
            typeof value === "string" &&
            minLength != null &&
            value.length < minLength
          ) {
            return false
          }

          if (
            typeof value === "string" &&
            maxLength != null &&
            value.length > maxLength
          ) {
            return false
          }

          if (item.options && item.options.length > 0) {
            if (!value && !isRequired) {
              return true
            }
            if (!item.options.some((option: any) => option.code === value)) {
              return false
            } else {
              return true
            }
          }

          // 3. Kiểm tra kiểu số
          if (
            ["Int32", "Int64", "Decimal", "Double"].includes(dataType ?? "") &&
            value !== null &&
            value !== undefined &&
            value !== "" &&
            isNaN(Number(value))
          ) {
            return false
          }

          // 4. Kiểm tra kiểu ngày
          if (dataType === "DateTime" && value) {
            const isValidDate = dayjs(
              value,
              ["YYYY-MM-DD", "M/D/YY", "MM/DD/YYYY"],
              true
            ).isValid()
            if (!isValidDate) {
              return false
            }
          }

          return true
        }

        switch (item?.dataType) {
          case "Int32":
          case "Int64":
          case "Decimal":
          case "Double":
            col = {
              ...col,
              align: align.left,
              render: (text) => (
                <div className={validateCell(text) ? "" : "error-field"}>
                  {text}
                </div>
              ),
            }
            break
          case "Boolean":
            col = {
              ...col,
              align: align.center,
              render: (text) => (
                <div className={validateCell(text) ? "" : "error-field"}>
                  {text ? "True" : "False"}
                </div>
              ),
            }
            break
          case "DateTime":
            col = {
              ...col,
              align: align.left,
              render: (text) => {
                const isValid = validateCell(text)
                const formatted = isValid
                  ? dayjs(text).format("DD/MM/YYYY")
                  : text
                return (
                  <div className={isValid ? "" : "error-field"}>
                    {formatted}
                  </div>
                )
              },
            }
            break

          default:
            col = {
              ...col,
              align: align.left,

              render: (text) => (
                <span className={validateCell(text) ? "" : "error-field"}>
                  {text}
                </span>
              ),
            }
            break
        }

        return {
          ...col,
          title: col.displayName,
          dataIndex: col.displayName,
          width: 150,
          key: col.displayName,
        }
      })
      setColumns(cols)
    }
    const handleSave = async () => {
      const hasErrors = document.querySelectorAll(".error-field").length > 0
      if (hasErrors) {
        // Prevent saving if there are errors
        Modal.warning({
          title: L("VALIDATION_ERROR"),
          content: L("PLEASE_FIX_ERRORS_BEFORE_SAVING"),
        })
        return
      }
      const data = await getDataFromTable(jsonData ?? [])
      await importService.import(
        { input: JSON.stringify(data) },
        props.moduleId
      )
      handleClose()
      await props.onOk()
    }

    // copilot
    const getDataFromTable = async (tableData) => {
      const validationMap = importStore.listValidation.reduce(
        (map, item: any) => {
          map[item.displayName] = item
          return map
        },
        {}
      )

      const data = tableData.map((item) => {
        const transformedItem = {}
        for (const key in item) {
          const validationItem = validationMap[key]
          if (validationItem) {
            const newKey = validationItem.columnName || key

            // Check if options exist and map value to corresponding option.id
            if (validationItem.options && validationItem.options.length > 0) {
              const matchedOption = validationItem.options.find(
                (option) => option.code === item[key]
              )
              transformedItem[newKey] = matchedOption
                ? matchedOption.id
                : item[key]
            } else if (validationItem.dataType === "DateTime" && item[key]) {
              // Format DateTime values
              transformedItem[newKey] = dayjs(item[key]).toJSON()
            } else {
              transformedItem[newKey] = item[key]
            }
          } else {
            transformedItem[key] = item[key] // Keep the original key-value pair if no validation item is found
          }
        }

        // Handle case where columnName matches transformedItem key
        importStore.listValidation.forEach((validationItem) => {
          const columnName: any = validationItem.columnName
          if (
            validationItem.options &&
            validationItem.options.length > 0 &&
            transformedItem[columnName] !== undefined
          ) {
            const matchedOption = validationItem.options.find(
              (option) => option.name === transformedItem[columnName]
            )
            if (matchedOption) {
              transformedItem[columnName] = matchedOption.id
            }
          }
        })

        return transformedItem
      })

      return data
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading } = importStore

    return (
      <Modal
        open={visible}
        width={"80%"}
        style={{ top: 20 }}
        confirmLoading={isLoading}
        destroyOnClose
        title={L("REVIEW_IMPORT")}
        cancelText={L("BTN_CANCEL")}
        onCancel={handleClose}
        onOk={handleSave}
      >
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 24 }}>
            <Button onClick={getTemplate} icon={<DownloadOutlined />}>
              {L("GET_TEMPLATE")}
            </Button>
          </Col>
          <Col sm={{ span: 24 }}>
            <Dragger
              multiple={false}
              fileList={[]}
              beforeUpload={handleFileUpload}
            >
              <div className="dragger-content h-fit">
                <InboxOutlined
                  style={{
                    fontSize: "40px",
                    color: "#6ebac4",
                    marginRight: 10,
                  }}
                />
                <div className="flex column">
                  <span style={{ fontWeight: 600 }}>
                    {L("FILE_INSTRUCTION")}
                  </span>
                  <span>{L("IMPORT_EXCEL_DRAGGER_CONTENT")}</span>
                </div>
              </div>
            </Dragger>
          </Col>
          <Col sm={{ span: 24 }}>
            <Table
              pagination={false}
              size="middle"
              className="custom-table-antd"
              columns={columns}
              bordered
              scroll={{ y: "60vh" }}
              dataSource={jsonData}
            />
          </Col>
        </Row>
      </Modal>
    )
  })
)

export default withRouter(ReviewImportExcel)
