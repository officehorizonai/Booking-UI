import React, { useState } from "react"
import { Select, SelectProps } from "antd"
import "./underline.less"
import { SearchOutlined } from "@ant-design/icons"
import { filterOptions, renderOptions } from "@lib/helper"
import ModalMasterSearch from "./modalMasterSearch"
interface FormSelectProps {
  placeholder?: string
}

const HeaderSearchInput: React.FC<FormSelectProps> = ({ placeholder }) => {
  const [modalVisible, setModalVisible] = useState(false)
  const handleKeyDown: SelectProps["onInputKeyDown"] = (event) => {
    if (event.key === "Enter") {
      console.log("User input:", event.currentTarget.value)

      handleSearch()
    }
  }
  const historyData = [
    { id: "Tô Ngọc Ẩn", label: "Tô Ngọc Ẩn" },
    { id: "Nguyen Diep Thai Oanh", label: "Nguyen Diep Thai Oanh" },
  ]
  const handleSearch = () => {
    setModalVisible(true)
  }

  return (
    <div className="header-input">
      <Select
        className="w-100"
        // size="large"
        prefix={<SearchOutlined />}
        showArrow={false}
        allowClear
        showSearch
        onSelect={handleSearch}
        placeholder={placeholder}
        filterOption={filterOptions}
        dropdownRender={(menu) => (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: 8,
              }}
            >
              <strong>Recent no of searches</strong>
            </div>
            {menu}
          </div>
        )}
        onInputKeyDown={handleKeyDown}
      >
        {renderOptions(historyData)}
      </Select>
      <ModalMasterSearch
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </div>
  )
}

export default HeaderSearchInput
