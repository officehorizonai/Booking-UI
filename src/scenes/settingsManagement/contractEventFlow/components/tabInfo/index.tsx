import React, { useEffect, useState } from "react"

// import companyService from "@services/clientManagement/companyService";
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import { Button, Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { DeleteOutlined } from "@ant-design/icons"
import FormSelect from "@components/FormItem/FormSelect"
import userService from "@services/administrator/user/userService"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"

interface IProps {
  appDataStore: AppDataStore
  disable: boolean
  formRef: any
  data: any
  id: any
}
const ContractEventFlowInfo = inject(Stores.AppDataStore)(
  observer(({ id, disable, data, ...props }: IProps) => {
    const [listUser, setListUser] = useState<any>([])

    useEffect(() => {
      if (data?.length > 0) intListUser()
    }, [data])
    const intListUser = async () => {
      const allUsers = Array.from(
        new Map(
          data.flatMap((item) => item.users).map((user) => [user.id, user])
        ).values()
      )

      setListUser(allUsers)
    }

    const getUsers = async (keyword) => {
      const res = await userService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        keyword: keyword,
      })
      const list = [...res.items]?.map((i) => {
        return { id: i.id, name: i.displayName }
      })
      setListUser(list)
    }
    const handleSearchUsers = _.debounce((keyword) => {
      getUsers(keyword)
    }, 200)
    return (
      <Row gutter={[8, 0]}>
        <Form.List name="data">
          {(fields, { add, remove }) => (
            <>
              {fields.map((field, index) => (
                // <Card key={field.key} className="custom-card-overview">
                <Col sm={{ span: 24 }} key={field.key}>
                  <Row gutter={[8, 0]}>
                    <Col sm={{ span: 0 }} style={{ display: "hidden" }}>
                      <FormInput
                        name={[index, "id"]}
                        rules={rules.unRequired}
                      />
                    </Col>
                    <Col sm={{ span: 0 }} style={{ display: "hidden" }}>
                      <FormInput
                        name={[index, "requestConfigurationId"]}
                        rules={rules.unRequired}
                      />
                    </Col>
                    <Col sm={{ span: 0 }} style={{ display: "hidden" }}>
                      <FormInput
                        name={[index, "name"]}
                        rules={rules.unRequired}
                      />
                    </Col>
                    <Col sm={{ span: 23 }}>
                      <FormSelect
                        options={listUser}
                        onSearch={handleSearchUsers}
                        selectProps={{ mode: "multiple" }}
                        rule={rules.required}
                        label={L(
                          "CONTRACT_EVENT_FLOW_FLOW_LEVEL_{0}",
                          index + 1
                        )}
                        name={[index, "userIds"]}
                      />
                    </Col>
                    {index > 0 && (
                      <Col sm={{ span: 1 }} className="text-center">
                        <Button
                          icon={<DeleteOutlined />}
                          className="custom-buttom-drawe"
                          onClick={() => remove(field.name)}
                        ></Button>
                      </Col>
                    )}
                  </Row>
                </Col>
              ))}
              <Col sm={{ span: 4 }} />
              <Col sm={{ span: 20 }}>
                <Button
                  className="button-primary"
                  onClick={() =>
                    add({
                      requestConfigurationId: id,
                      name: `contractEvent_${fields?.length}`,
                    })
                  }
                >
                  {L("CONTRACT_EVENT_FLOW_ADD_NEW")}
                </Button>
              </Col>
            </>
          )}
        </Form.List>
      </Row>
    )
  })
)

export default withRouter(ContractEventFlowInfo)
