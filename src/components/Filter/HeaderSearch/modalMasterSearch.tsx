import { SearchOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Col, Modal, Row, Select, Table, Tabs } from "antd"
import { useState } from "react"
interface ModalConfirmProps {
  onOk?: () => void
  onClose?: () => void
  visible: boolean
  content?: string
  type?: "delete" | "confirm"
}
const tabKeys = {
  allResults: "All results",
  Leads: "Leads",
  Contacts: "Contacts",
}
const ModalMasterSearch = ({
  onOk = () => {},
  onClose = () => {},
  visible = false,
}: ModalConfirmProps) => {
  const [tabActiveKey, setTabActiveKey] = useState<any>(tabKeys.allResults)

  const changeTab = (tabKey: string) => {
    setTabActiveKey(tabKey)
  }

  return (
    <Modal
      //   style={{ top: 20 }}
      open={visible}
      title="SEARCH"
      maskClosable={false}
      width={"80%"}
      onOk={() => onOk()}
      okButtonProps={{ style: { display: "none" } }}
      cancelButtonProps={{ style: { display: "none" } }}
      onCancel={onClose}
    >
      <div>
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 4 }} />
          <Col sm={{ span: 16 }}>
            <Select
              size="large"
              prefix={<SearchOutlined />}
              className="w-100"
            ></Select>
          </Col>
          <Col sm={{ span: 4 }} />
          <Col sm={{ span: 24 }}>
            <Tabs
              activeKey={tabActiveKey}
              onTabClick={changeTab}
              className={" h-100"}
            >
              <Tabs.TabPane
                tab={L(tabKeys.allResults)}
                key={tabKeys.allResults}
              >
                Search Results (3)
                <DataTable>
                  <Table columns={column} dataSource={fakeData} />
                </DataTable>
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.Leads)} key={tabKeys.Leads}>
                Search Results (1)
                <DataTable>
                  <Table />
                </DataTable>
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.Contacts)} key={tabKeys.Contacts}>
                Search Results (2)
                <DataTable>
                  <Table />
                </DataTable>
              </Tabs.TabPane>
            </Tabs>
          </Col>
        </Row>
      </div>
    </Modal>
  )
}

const column = [
  {
    title: L("First name"),
    dataIndex: "fname",
    key: "fname",
    render: (text: string) => <div>{text}</div>,
  },
  {
    title: L("Last name"),
    dataIndex: "lname",
    key: "lname",
    render: (text: string) => <div>{text}</div>,
  },
  {
    title: L("Email"),
    dataIndex: "email",
    key: "email",
    render: (text: string) => <div>{text}</div>,
  },
  {
    title: L("Phone"),
    dataIndex: "phone",
    key: "phone",
    render: (text: string) => <div>{text}</div>,
  },
]
const fakeData = [
  {
    fname: "Tô",
    lname: "Ẩn",
    email: "lenguyen1608@gmail.com",
    phone: "848044448",
  },
]

export default ModalMasterSearch
