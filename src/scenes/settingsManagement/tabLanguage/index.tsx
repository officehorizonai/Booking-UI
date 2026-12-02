import React, { useEffect, useState } from "react"

import { Table } from "antd"
import { inject, observer } from "mobx-react"

import { isGranted, L } from "../../../lib/abpUtility"
import Stores from "../../../stores/storeIdentifier"
import LanguageStore from "../../../stores/administrator/languageStore"
import { appPermissions } from "../../../lib/appconst"
import getColumns from "./columns"
import withRouter from "@components/Layout/Router/withRouter"
import LanguageDetailModal from "./components/languageDetailModal"
import DataTable from "@components/DataTable"

interface ILanguageProps {
  history: any
  languageStore: LanguageStore
}

const Language: React.FC<ILanguageProps> = inject(Stores.LanguageStore)(
  observer(({ history, languageStore }) => {
    const [modalVisible, setModalVisible] = useState(false)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [language, setLanguage] = useState<any>("en")

    const currentPage = Math.floor(skipCount / maxResultCount) + 1

    const getAll = async () => {
      await languageStore.getAll({
        maxResultCount,
        skipCount,
      })
    }

    useEffect(() => {
      getAll()
    }, [maxResultCount, skipCount])

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const gotoLanguageText = (name: any) => {
      setModalVisible(true)
      setLanguage(name)
    }

    const { languages } = languageStore
    const columns = getColumns({
      title: L("LANGUAGE_FLAG"),
      dataIndex: "icon",
      key: "icon",
      width: "15%",
      render: (text: string, item: any) => (
        <div className="action-column">
          <div
            className="data-area"
            onClick={() =>
              isGranted(appPermissions.languages.detail) &&
              gotoLanguageText(item.name)
            }
          >
            <a className="link-text-table">
              <i className={text} />
            </a>
          </div>
        </div>
      ),
    })

    return (
      <>
        <DataTable
          pagination={{
            pageSize: maxResultCount,
            current: currentPage,
            total: languages === undefined ? 0 : languages.totalCount,
            onChange: handleTableChange,
          }}
          createPermission={appPermissions.languages.create}
        >
          <Table
            size="middle"
            className=" "
            rowKey={(record) => record.id.toString()}
            columns={columns}
            pagination={false}
            loading={languageStore.isLoading}
            dataSource={languages === undefined ? [] : languages.items}
            onChange={handleTableChange}
          />
        </DataTable>
        <LanguageDetailModal
          language={language}
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
        />
      </>
    )
  })
)

export default withRouter(Language)
