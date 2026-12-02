import { useEffect, useState } from "react"
import { Select, Input, Button, Dropdown, MenuProps } from "antd"
import {
  MoreOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  FilterOutlined,
} from "@ant-design/icons"
import "./tableFilterSelect.less"
import ConfigFilterModal from "./configFilterModal"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import FilterStore from "@stores/filter/filterStore"
import { L } from "@lib/abpUtility"
import modalConfirm from "@components/Modal/ModalConfirm"
const { Option, OptGroup } = Select
interface Iprops {
  filterStore: FilterStore
  onChange: (id) => void
  module: any
}

const TableFilterSelect = ({
  module,
  filterStore,
  onChange,
  ...props
}: Iprops) => {
  const [filterId, setFilterId] = useState(undefined)
  const [modalVisble, setModalVisble] = useState(false)
  const [searchText, setSearchText] = useState("") // Add search state

  useEffect(() => {
    getlistFilter()
  }, [])

  const getlistFilter = async () => {
    await filterStore.getListFilter(module)
  }
  const openModal = () => {
    setModalVisble(true)
  }

  const deleteFilter = async () => {
    modalConfirm({
      title: (
        <div className="flex column center-items">
          <DeleteOutlined style={{ color: "red" }} />
          {L("FILTER_ACTION_DELETE")}
        </div>
      ),
      content: L("FILTER_ACTION_CONFIRM_DELETE_FILTER"),
      onOk: async () => {
        await filterStore.deleteMine(filterId)
        getlistFilter()
      },
    })
  }

  // Menu tùy chọn
  const items: MenuProps["items"] = [
    {
      key: "edit",
      icon: <EditOutlined />,
      label: "Edit",
      onClick: (e) => {
        e.domEvent?.stopPropagation() // Ngăn sự kiện click lan truyền lên Select
        openModal()
      },
    },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "Delete",

      onClick: (e) => {
        e.domEvent?.stopPropagation() // Ngăn sự kiện click lan truyền lên Select
        deleteFilter()
      },
      danger: true,
    },
  ]

  const filteredList = (list) =>
    list?.filter((item) =>
      item.listName.toLowerCase().includes(searchText.toLowerCase())
    ) // Filter options based on search text

  return (
    <>
      <Select
        allowClear
        popupClassName="table-popup-select"
        className="table-filer-select"
        listHeight={400}
        prefix={<FilterOutlined />}
        mode="multiple"
        onChange={(value) => {
          getlistFilter()
          onChange(value)
        }}
        optionLabelProp="label"
        dropdownRender={(menu) => (
          <div>
            {/* Header */}
            <div className="flex space-between pd-1">
              <strong>{L("FILTER_OPTION_SELECT_FILTER")}</strong>
              <Button
                type="primary"
                size="small"
                shape="circle"
                onClick={() => {
                  setFilterId(undefined)
                  openModal()
                }}
                icon={<PlusOutlined />}
              />
            </div>

            {/* Search */}
            <div className="ft-search">
              <Input
                placeholder={L("FILTER_OPTION_SEARCH_FOR_LIST")}
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)} // Update search text
              />
            </div>

            {/* Danh sách */}
            <div className="menu-dropdown">{menu}</div>
          </div>
        )}
      >
        {/* Recent Lists */}
        <OptGroup label={L("FILTER_OPTION_RECENT_LIST")}>
          {filteredList(filterStore.listFilter?.recent)?.map((item, index) => (
            <Option
              key={`recent-${item.id}`}
              value={item.id}
              label={item.listName}
            >
              <div className="flex space-between w-100">
                <span className="text-truncate">{item.listName}</span>
                <Dropdown
                  menu={{ items, onClick: () => setFilterId(item.id) }}
                  trigger={["click"]}
                >
                  <MoreOutlined onClick={(e) => e.stopPropagation()} />
                </Dropdown>
              </div>
            </Option>
          ))}
        </OptGroup>

        {/* My Lists */}
        <OptGroup label={L("FILTER_OPTION_MY_LIST")}>
          {filteredList(filterStore.listFilter?.mine)?.map((item) => (
            <Option
              key={`default-${item.id}`}
              value={item.id}
              label={item.listName}
            >
              <div className="flex space-between w-100">
                <span className="text-truncate">{item.listName}</span>
                <Dropdown
                  menu={{
                    items,
                    onClick: (e) => {
                      setFilterId(item.id)
                    },
                  }}
                  trigger={["click"]}
                >
                  <MoreOutlined onClick={(e) => e.stopPropagation()} />
                </Dropdown>
              </div>
            </Option>
          ))}
        </OptGroup>

        {/* Share Lists */}
        <OptGroup label={L("FILTER_OPTION_SHARED_LIST")}>
          {filteredList(filterStore.listFilter?.shared)?.map((item) => (
            <Option
              key={`default-${item.id}`}
              value={item.id}
              label={item.listName}
            >
              <div className="flex space-between w-100">
                <span className="text-truncate">{item.listName}</span>
                <Dropdown
                  menu={{ items, onClick: () => setFilterId(item.id) }}
                  trigger={["click"]}
                >
                  <MoreOutlined onClick={(e) => e.stopPropagation()} />
                </Dropdown>
              </div>
            </Option>
          ))}
        </OptGroup>
      </Select>
      <ConfigFilterModal
        module={module}
        visible={modalVisble}
        filterId={filterId}
        onClose={() => setModalVisble(false)}
        onRefeshList={() => getlistFilter()}
      />
    </>
  )
}

export default withRouter(
  inject(Stores.FilterStore)(observer(TableFilterSelect))
)
