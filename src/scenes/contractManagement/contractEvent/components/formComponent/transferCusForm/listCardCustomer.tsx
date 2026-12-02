import React from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { Col, Form, Row } from "antd"
import _ from "lodash"
import { Card } from "antd/lib"
import { BellOutlined, FileTextOutlined } from "@ant-design/icons"
import { ReactComponent as Phone } from "@assets/icons/Phone.svg"
import { ReactComponent as CCCD } from "@assets/icons/CCCD.svg"
import { L } from "@lib/abpUtility"

interface IProps {
  disabled?: boolean
}

const ListCardCustomer: React.FC<IProps> = ({
  disabled,

  ...props
}) => {
  // const handleSwitchChange = (key, field, checked) => {
  //   setData((prevData) =>
  //     prevData.map((item) =>
  //       item.id === key ? { ...item, [field]: checked } : item
  //     )
  //   )
  // }
  // const handleDeleteCustomer = (key) => {
  //   setData((prevData) => prevData.filter((item) => item.id !== key))
  // }

  return (
    <>
      <Row gutter={[8, 8]}>
        <Form.List name={["contract", "contractCustomers"]}>
          {(fields, { remove }) => (
            <Form.Item noStyle shouldUpdate>
              {({ getFieldValue }) => {
                const customers =
                  getFieldValue(["contract", "contractCustomers"]) || []
                return (
                  <>
                    {fields.map((field) => {
                      const customer = customers[field.name]?.customer
                      const isInContract =
                        customers[field.name]?.isInContract || false
                      const isReceiveNotification =
                        customers[field.name]?.isReceiveNotification || false
                      return (
                        <Col sm={{ span: 24 }} key={field.key}>
                          <Card
                            className="card-item"
                            style={{ border: "1px solid #c0a34c" }}
                          >
                            <div className="text-semi-bold flex gap-1">
                              <span>{customer?.fullName || ""}</span>
                              {isInContract && (
                                <FileTextOutlined
                                  className="color-primary"
                                  title={L("CONTRACT_EVENT_NAME_IN_CONTRACT")}
                                />
                              )}
                              {isReceiveNotification && (
                                <BellOutlined
                                  className="color-primary"
                                  title={L(
                                    "CONTRACT_EVENT_RECIEVE_NOTIFICATION"
                                  )}
                                />
                              )}
                            </div>
                            <div>
                              <span>
                                <Phone className="mr-1" />
                                {customer?.customerPhoneNumbers?.find(
                                  (i) => i.isPrimary
                                )?.phoneNumber || ""}
                              </span>
                            </div>
                            <div>
                              <CCCD className="mr-1" />
                              <span>{customer?.id || ""}</span>
                            </div>
                          </Card>
                        </Col>
                      )
                    })}
                  </>
                )
              }}
            </Form.Item>
          )}
        </Form.List>
      </Row>
    </>
  )
}

export default withRouter(ListCardCustomer)
