import React, { useState } from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { Button, Col, message, Row, Switch, Table } from "antd"
import _ from "lodash"
import customerService from "@services/customer/customerService"
import { L } from "@lib/abpUtility"
import FormInputDropdown from "@components/FormItem/FormInput/FormInputDropdown"
import AppConsts from "@lib/appconst"
import { DeleteOutlined } from "@ant-design/icons"
const { formHorizontalLayout24, align } = AppConsts

interface IProps {
  disabled?: boolean
  onChange?: (value) => void

  value?: any
}

const ListCustomerInfo: React.FC<IProps> = ({
  disabled,
  onChange,
  value,
  ...props
}) => {
  const [listCustomer, setListCustomer] = useState<any>([])

  const changeDataForm = (data) => {
    const dataobj = data.map((item) => ({
      ...item,
      customerId: item.id,
    }))
    onChange && onChange(dataobj)
  }

  const getCustomers = async (keyword) => {
    const users = await customerService.getAll({
      maxResultCount: 10,
      skipCount: 0,
      phoneNumber: keyword,
      isActive: true,
    })
    const lisCus = [...users.items]?.map((i) => {
      return {
        id: i.id,

        value: i.id,
        name: i.fullName,
        identifierCardNumber: i.identifierCardNumber,
        emailAddress: i.customerEmailAddresses?.find((item) => item.isPrimary)
          ?.emailAddress,
        phoneNumber: i.customerPhoneNumbers?.find((item) => item.isPrimary)
          ?.phoneNumber,
        isCompanyClient: false,
        isSignLongContract: false,
        isVietnamOwnerLand: false,
        customer: { ...i },
        label: (
          <span>
            <strong>{i.fullName} </strong> -{" "}
            {
              i.customerPhoneNumbers?.find((item) => item.isPrimary)
                ?.phoneNumber
            }{" "}
            -{" "}
            {
              i.customerEmailAddresses?.find((item) => item.isPrimary)
                ?.emailAddress
            }
          </span>
        ),
      }
    })

    await setListCustomer(lisCus)
  }

  const handleSelectCustomer = (val, option) => {
    console.log(value)
    const customers = Array.isArray(value) ? value : []
    if (!customers.some((item) => item.id === option.id)) {
      const newData = [...customers, option]
      changeDataForm(newData)
    } else {
      message.warning(L("CONTRACT_EVENT_SELECT_IS_DUPLICATE_CUSTOMER"))
    }
  }

  const handleSearchCustomers = _.debounce((keyword) => {
    getCustomers(keyword)
  }, 200)

  const handleSwitchChange = (id, field, checked) => {
    const newData = (value || []).map((item) =>
      item.id === id ? { ...item, [field]: checked } : item
    )
    changeDataForm(newData)
  }
  const handleDeleteCustomer = (id) => {
    const newData = (value || []).filter((item) => item.id !== id)
    changeDataForm(newData)
  }
  const columns: any = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      align: align.right,
      fixed: "left",
      width: 60,
      render: (text, record, index) => index + 1,
    },
    {
      title: L("CONTRACT_EVENT_TABLE_INDENTIFIER_CARD_NUMBER"),
      dataIndex: "identifierCardNumber",
      key: "identifierCardNumber",
      fixed: "left",
      width: 150,
    },
    {
      title: L("CONTRACT_EVENT_TABLE_CUSTOMER_NAME"),
      dataIndex: "name",
      key: "name",
      width: 200,
      render: (text, record) => text || record?.fullName || "",
    },
    {
      title: L("CONTRACT_EVENT_TABLE_CUSTOMER_PHONE_NUMBER"),
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      width: 140,
      render: (text, record) =>
        text ||
        record?.customerPhoneNumbers?.find((item) => item.isPrimary)
          ?.phoneNumber,
    },

    {
      title: L("CONTRACT_EVENT_TABLE_CUSTOMER_EMAIL"),
      dataIndex: "emailAddress",
      key: "emailAddress",
      width: 180,
      render: (text, record) =>
        text ||
        record?.customerEmailAddresses?.find((item) => item.isPrimary)
          ?.emailAddress,
    },
    {
      title: L("CONTRACT_EVENT_TABLE_IS_IN_CONTRACT"),
      dataIndex: "isInContract",
      key: "isInContract",
      align: align.center,
      render: (text, record) => (
        <Switch
          disabled={disabled}
          checked={record?.isInContract ?? false}
          onChange={(checked) =>
            handleSwitchChange(record.id, "isInContract", checked)
          }
        />
      ),
      width: 120,
    },
    {
      title: L("CONTRACT_EVENT_TABLE_IS_SEND_NOTIFICATION"),
      dataIndex: "isReceiveNotification",
      align: align.center,
      key: "isReceiveNotification",
      width: 120,
      render: (text, record) => (
        <Switch
          disabled={disabled}
          checked={record?.isReceiveNotification ?? false}
          onChange={(checked) =>
            handleSwitchChange(record.id, "isReceiveNotification", checked)
          }
        />
      ),
    },

    {
      title: L(""),
      dataIndex: "action",
      align: align.center,
      fixed: "right",
      key: "action",
      width: 50,
      render: (text, record) => (
        <Button
          type="link"
          disabled={disabled}
          icon={<DeleteOutlined />}
          danger
          title={L("DELETE")}
          onClick={() => handleDeleteCustomer(record.id)}
        />
      ),
    },
  ]
  return (
    <>
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 6 }} className="color-primary text-semi-bold mb-1">
          {L("CONTRACT_EVENT_NEW_CUSTOMER")}{" "}
        </Col>
        <Col
          sm={{ span: 6 }}
          className="flex center-items right-content"
          style={{ marginBottom: 10 }}
        >
          {L("CONTRACT_EVENT_TITE_FIND_CUSTOMER")}
        </Col>
        <Col sm={{ span: 12 }}>
          <FormInputDropdown
            options={listCustomer}
            onSearch={handleSearchCustomers}
            onSelect={handleSelectCustomer}
            name="findCustomer"
            placeholder={L(
              "CONTRACT_EVENT_INPUT_PHONE_NUMBER_TO_CHOOSE_CUSTOMER"
            )}
            disabled={disabled}
            {...formHorizontalLayout24}
          />
        </Col>

        <Col sm={{ span: 24 }}>
          <Table
            columns={columns}
            dataSource={value}
            size="small"
            rowKey="id"
            pagination={false}
            className="w-100"
            scroll={{
              x: "max-content",
              y: 600,
              scrollToFirstRowOnChange: true,
            }}
          />
        </Col>
      </Row>
    </>
  )
}

export default withRouter(ListCustomerInfo)
