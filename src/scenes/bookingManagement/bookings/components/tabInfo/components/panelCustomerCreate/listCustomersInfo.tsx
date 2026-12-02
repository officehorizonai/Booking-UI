import React, { useEffect, useState } from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { Button, Col, message, Row, Table } from "antd"
import _ from "lodash"
import customerService from "@services/customer/customerService"
import { L } from "@lib/abpUtility"
import FormInputDropdown from "@components/FormItem/FormInput/FormInputDropdown"
import AppConsts from "@lib/appconst"
import { DeleteOutlined } from "@ant-design/icons"
import CustomerDetailModal from "@scenes/customerManagement/customer/components/customerDetailModal"
const { formHorizontalLayout, align } = AppConsts

interface IProps {
  disabled?: boolean
  onChange?: (value) => void
  listCurrentCustomers?: any[]
}

const ListCustomerInfo: React.FC<IProps> = ({
  disabled,
  onChange,
  listCurrentCustomers = [],
  ...props
}) => {
  const [listCustomer, setListCustomer] = useState<any>([])
  const [data, setData] = useState<any>([])
  const [modalVisible, setModalVisible] = useState<any>(false)

  useEffect(() => {
    onChange && onChange(data)
  }, [data])

  const getCustomers = async (keyword) => {
    const users = await customerService.getAll({
      maxResultCount: 10,
      skipCount: 0,
      phoneNumber: keyword,
      isActive: true,
      isViewFull: true,
    })
    const lisCus = [...users.items]?.map((i) => {
      return {
        id: i.id,
        key: i.id,
        value: i.id,
        name: i.fullName,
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

  const handleSelectCustomer = (value, option) => {
    if (listCurrentCustomers && listCurrentCustomers.length > 0) {
      const exists = listCurrentCustomers.some(
        (curCus) =>
          (curCus?.customer?.fromCustomerId ?? curCus?.customer?.id) ===
          option.id
      )
      if (exists) {
        message.warning(L("BOOKING_DETAIL_HAS_CUSTOMER_EXISTED"))
        return
      }
    }
    setData((prevData) => {
      const exists = prevData.some((item) => item.key === option.key)

      if (!exists) {
        return [...prevData, option]
      } else {
        message.warning(L("BOOKING_DETAIL_SELECT_IS_DUPLICATE_CUSTOMER"))
      }
      return prevData
    })
  }

  const handleSearchCustomers = _.debounce((keyword) => {
    getCustomers(keyword)
  }, 200)

  const handleDeleteCustomer = (key) => {
    setData((prevData) => prevData.filter((item) => item.key !== key))
  }
  const columns: any = [
    {
      title: L("BOOKING_DETAIL_TABLE_CUSTOMER_NAME"),
      dataIndex: "name",
      key: "name",
      width: 150,
    },
    {
      title: L("BOOKING_DETAIL_TABLE_CUSTOMER_PHONE_NUMBER"),
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      width: 150,
    },
    {
      title: L("BOOKING_DETAIL_TABLE_CUSTOMER_EMAIL"),
      dataIndex: "emailAddress",
      key: "emailAddress",
      width: 150,
    },

    {
      title: L("BOOKING_DETAIL_TABLE_CUSTOMER_ACTION"),
      dataIndex: "action",
      align: align.center,
      fixed: "right",
      key: "action",
      width: 80,
      render: (text, record) => (
        <Button
          type="link"
          icon={<DeleteOutlined />}
          danger
          title={L("DELETE")}
          onClick={() => handleDeleteCustomer(record.key)}
        />
      ),
    },
  ]
  return (
    <>
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 12 }}>
          <FormInputDropdown
            {...formHorizontalLayout}
            label={L("BOOKING_DETAIL_PHONE_NUMBER")}
            options={listCustomer}
            onSearch={handleSearchCustomers}
            onSelect={handleSelectCustomer}
            name="findCustomer"
            placeholder={L(
              "BOOKING_DETAIL_INPUT_PHONE_NUMBER_TO_CHOOSE_CUSTOMER"
            )}
            disabled={disabled}
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <Button type={"primary"} onClick={() => setModalVisible(true)}>
            {L("BOOKING_BTN_CREATE_CUSTOMER")}
          </Button>
        </Col>
        <Col sm={{ span: 24 }}>
          <Table
            columns={columns}
            dataSource={data}
            size="middle"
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
      <CustomerDetailModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onOk={(val) =>
          handleSelectCustomer(undefined, {
            id: val.id,
            key: val.id,
            value: val.id,
            name: val.fullName,
            emailAddress: val.customerEmailAddresses?.find(
              (item) => item.isPrimary
            )?.emailAddress,
            phoneNumber: val.customerPhoneNumbers?.find(
              (item) => item.isPrimary
            )?.phoneNumber,
            isCompanyClient: false,
            isSignLongContract: false,
            isVietnamOwnerLand: false,
            customer: { ...val },
            label: (
              <span>
                <strong>{val.fullName} </strong> -{" "}
                {
                  val.customerPhoneNumbers?.find((item) => item.isPrimary)
                    ?.phoneNumber
                }{" "}
                -{" "}
                {
                  val.customerEmailAddresses?.find((item) => item.isPrimary)
                    ?.emailAddress
                }
              </span>
            ),
          })
        }
      />
    </>
  )
}

export default withRouter(ListCustomerInfo)
