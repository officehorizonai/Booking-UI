import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import AppConsts, { appPermissions } from "@lib/appconst"
import LanguageStore from "@stores/administrator/languageStore"
import { LanguageTextDto } from "@services/administrator/language/dto/languageTextDto"
import { LanguageTextInputDto } from "@services/workflow/dto/statusTextDto"
import { EntityDto } from "@services/dto/entityDto"
import { Button, Col, Modal, Row, Select, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"
import Search from "antd/es/input/Search"
import { CloseOutlined, EditOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import LanguageTextFormModal from "./languageTextFormModal"
const { align, localization } = AppConsts

type Props = {
  language: any
  visible: boolean
  onCancel: any

  languageStore: LanguageStore
}

const LanguageDetailModal = inject(Stores.LanguageStore)(
  observer((props: Props) => {
    const languageSources: any = abp.localization.sources || []
    const languages: any = abp.localization.languages || []

    const [modalVisible, setModalVisible] = useState(false)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [modalType, setModalType] = useState("add")
    const [filters, setFilters] = useState({
      targetLanguageName: "en",
      sourceName: localization.defaultLocalizationSourceName,
      filterText: "",
    })

    const currentPage = Math.floor(skipCount / maxResultCount) + 1

    useEffect(() => {
      if (props.visible) {
        setFilters({ ...filters, targetLanguageName: props.language })
      }
    }, [props.visible])

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.languageStore.getAllLanguageText({
        maxResultCount,
        skipCount,
        ...filters,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const modal = () => {
      setModalVisible(!modalVisible)
    }

    const createOrUpdateModalOpen = async (
      entityDto: LanguageTextDto | null
    ) => {
      const body: LanguageTextInputDto = {
        languageName: filters.targetLanguageName,
        sourceName: filters.sourceName,
        key: entityDto?.key || filters.filterText || "",
        value: entityDto?.targetValue || "",
      }
      await props.languageStore.createLanguageText(body)
      setModalType(entityDto ? "edit" : "add")
      modal()
    }

    const deleteLanguageText = (input: EntityDto) => {
      Modal.confirm({
        title: LNotification("DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk() {
          props.languageStore.deleteLanguageText(input)
        },
        onCancel() {},
      })
    }

    const handleCreate = async () => {
      await getAll()
      setModalVisible(false)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const renderFilterComponent = () => {
      const keywordPlaceHolder = `${L("LANGUAGE_TEXT_KEY")}, ${L(
        "LANGUAGE_TEXT_BASE_VALUE"
      )},  ${L("LANGUAGE_TEXT_TARGET_VALUE")}`
      return (
        <Row gutter={[8, 8]} style={{ width: "50rem" }}>
          <Col sm={{ span: 8, offset: 0 }}>
            <Select
              getPopupContainer={(trigger) => trigger.parentNode}
              className="full-width"
              value={filters.targetLanguageName}
              onChange={(value) =>
                handleFilterChange({ targetLanguageName: value })
              }
            >
              {languages &&
                languages.map((language, index) => (
                  <Select.Option key={index} value={language.name}>
                    <i className={language.icon} /> {language.displayName}
                  </Select.Option>
                ))}
            </Select>
          </Col>
          <Col sm={{ span: 8, offset: 0 }}>
            <Select
              getPopupContainer={(trigger) => trigger.parentNode}
              className="full-width"
              value={filters.sourceName}
              onChange={(value) => handleFilterChange({ sourceName: value })}
            >
              {languageSources &&
                languageSources.map((source, index) => (
                  <Select.Option key={index} value={source.name}>
                    {source.name}
                  </Select.Option>
                ))}
            </Select>
          </Col>
          <Col sm={{ span: 8, offset: 0 }}>
            <Search
              placeholder={keywordPlaceHolder}
              onSearch={(value) => handleFilterChange({ filterText: value })}
            />
          </Col>
        </Row>
      )
    }

    const handleClose = () => {
      props.onCancel()
    }

    const { visible } = props
    const { languageTexts } = props.languageStore

    const columns = [
      {
        title: L("LANGUAGE_TEXT_KEY"),
        dataIndex: "key",
        key: "key",
        width: 150,
        ellipsis: false,
        render: (text: string) => <>{text}</>,
      },
      {
        title: L("LANGUAGE_TEXT_BASE_VALUE"),
        dataIndex: "baseValue",
        key: "baseValue",
        width: 150,
        ellipsis: false,
        render: (text: string) => <>{text}</>,
      },
      {
        title: L("LANGUAGE_TEXT_TARGET_VALUE"),
        dataIndex: "targetValue",
        key: "targetValue",
        width: 150,
        ellipsis: false,
        render: (text: string) => <>{text}</>,
      },
      {
        title: L("ACTIONS"),
        width: 150,
        align: align.right,
        render: (text: string, item: any) => (
          <div>
            <Button
              size="small"
              className="ml-1"
              shape="circle"
              icon={<EditOutlined />}
              onClick={() => createOrUpdateModalOpen(item)}
            />
            <Button
              size="small"
              className="ml-1"
              shape="circle"
              icon={<CloseOutlined />}
              onClick={() => deleteLanguageText({ id: item.id })}
            />
          </div>
        ),
      },
    ]

    return (
      <CustomDrawer
        title={<strong>{L("LANGUAGE")}</strong>}
        visible={visible}
        onClose={handleClose}
        updatePermission={isGranted(appPermissions.contact.update)}
      >
        <div style={{ padding: "20px" }}>
          <DataTable
            onCreate={() => createOrUpdateModalOpen(null)}
            pagination={{
              pageSize: maxResultCount,
              current: currentPage,
              total: languageTexts === undefined ? 0 : languageTexts.totalCount,
              onChange: handleTableChange,
            }}
            filterComponent={renderFilterComponent()}
          >
            <Table
              size="middle"
              columns={columns}
              pagination={false}
              loading={props.languageStore.isLoading}
              dataSource={
                languageTexts === undefined ? [] : languageTexts.items
              }
            />
          </DataTable>

          <LanguageTextFormModal
            visible={modalVisible}
            onCancel={() => setModalVisible(false)}
            modalType={modalType}
            onCreate={handleCreate}
            loading={props.languageStore?.isLoading}
          />
        </div>
      </CustomDrawer>
    )
  })
)

export default withRouter(LanguageDetailModal)
