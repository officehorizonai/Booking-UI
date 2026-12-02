import React, { useRef, useState, useCallback } from "react"
import { Card, Input, List, Empty } from "antd"
import { SearchOutlined } from "@ant-design/icons"
import "./styles.less"
import { L } from "@lib/abpUtility"

interface FieldItem {
  key: string
  description?: string
}

interface FieldSelectorV2Props {
  fields: FieldItem[]
  onFieldSelect: (field: FieldItem) => void
  placeholder?: string
  loading?: boolean
  minHeight?: number
  maxHeight?: number
}

const FieldSelector: React.FC<FieldSelectorV2Props> = ({
  fields = [],
  onFieldSelect,
  placeholder = L("INPUT_FIELD_NAME"),
  loading = false,
  minHeight = 312,
  maxHeight = 632,
}) => {
  const [searchText, setSearchText] = useState("")
  const searchInputRef = useRef<any>(null)

  // Filter fields based on search text
  const filteredFields = fields.filter(
    (field) =>
      field.key?.toLowerCase().includes(searchText.toLowerCase()) ||
      field.description?.toLowerCase().includes(searchText.toLowerCase())
  )

  const handleFieldClick = useCallback(
    (field: FieldItem) => {
      onFieldSelect(field)
    },
    [onFieldSelect]
  )

  const handleSearch = useCallback((value: string) => {
    setSearchText(value)
  }, [])

  const renderFieldItem = (field: FieldItem) => {
    return (
      <List.Item
        key={field.key}
        className="field-selector-item"
        onClick={() => handleFieldClick(field)}
      >
        <div className="field-item-content flex space-between center-items gap-1">
          <span
            className="text-semi-bold field-display-name "
            style={{ maxWidth: "60%" }}
          >
            {field.description}
          </span>
          <span
            className="text-small text-muted text-truncate-1 "
            style={{ maxWidth: "60%" }}
          >
            {field.key}
          </span>
        </div>
      </List.Item>
    )
  }

  return (
    <Card
      size="small"
      className="field-selector-card"
      style={{ minHeight: minHeight, maxHeight: maxHeight }}
    >
      <div className="field-selector-content">
        <Input
          ref={searchInputRef}
          placeholder={placeholder}
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => handleSearch(e.target.value)}
          className="field-search-input"
          allowClear
        />

        <div className="field-list-container">
          {filteredFields.length > 0 ? (
            <List
              dataSource={filteredFields}
              renderItem={renderFieldItem}
              className="field-list"
              size="small"
            />
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE}></Empty>
          )}
        </div>
      </div>
    </Card>
  )
}

export default FieldSelector
