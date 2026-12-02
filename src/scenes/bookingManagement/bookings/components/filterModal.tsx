import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Modal, Row } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"

import AppDataStore from "@stores/appDataStore"

import FilterSelect from "@components/Filter/FilterSelect"
import { BookingPaymentStatusEnum, getOptionsFromEnum } from "@lib/enum"

const PaymentStatus = getOptionsFromEnum(
  BookingPaymentStatusEnum,
  "PAYMENT_STATUS"
)

type Props = {
  appDataStore: AppDataStore
  visible: boolean
  filters: any
  onCancel: () => void
  onOk: (filters?) => void
}

const BookingFilterModal = inject(Stores.AppDataStore)(
  observer(({ visible, onCancel, onOk, filters, ...props }: Props) => {
    const {
      appDataStore: { projects, agencyMasters, listBookingStatus, towers },
    } = props
    const [localFilters, setLocalFilters] = useState(filters || {})
    const [listProject, setListProject] = useState<any>(projects)
    const [listTower, setListTower] = useState<any>(towers)
    useEffect(() => {
      if (visible) {
        setLocalFilters(filters || {})
      }
    }, [visible, filters])
    const handleClose = () => {
      onCancel()
    }

    const handleOk = () => {
      onOk(localFilters)
      onCancel()
    }

    const handleFilterChange = (newFilter: any) => {
      setLocalFilters((prev) => ({
        ...prev,
        ...newFilter,
      }))
      console.log(localFilters)
    }

    const handleClearFilters = () => {
      setLocalFilters({})
    }

    const checkFilter = (key: string, value: any) => {
      switch (key) {
        case "township":
          if (value) {
            const newProject = projects.filter((project) =>
              project.townshipId ? project.townshipId === value : project
            )
            setListProject(newProject)
            setListTower([])
            setLocalFilters((prevFilters) => {
              const updatedFilters = {
                ...prevFilters,
                projectId: undefined,
                towerId: undefined,
              }
              return updatedFilters
            })
          } else {
            if (filters?.projectId) {
              const newTower = towers.filter(
                (tower) => tower.projectId === filters.projectId
              )
              setListTower(newTower)
            } else {
              setListProject(projects)
              setListTower(towers)
            }
          }
          break
        case "project":
          if (value) {
            const newTower = towers.filter((tower) =>
              tower.projectId ? tower.projectId === value : tower
            )
            setListTower(newTower)
            setLocalFilters((prevFilters) => {
              const updatedFilters = { ...prevFilters, towerId: undefined }
              return updatedFilters
            })
          } else {
            setListTower([])
          }

          break
        // case "tower":
        //   setListTower(value)
        //   break
        default:
          break
      }
    }

    return (
      <Modal
        title={<div>{L("MODAL_BOOKING_FILTER_TITLE")}</div>}
        open={visible}
        onCancel={handleClose}
        onOk={handleOk}
        closeIcon={false}
        okText={L("BTN_APPLY")}
        cancelText={L("BTN_CANCEL")}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex right-content gap-1">
            <CancelBtn />
            <OkBtn />
            <Button type="primary" onClick={handleClearFilters}>
              {L("BTN_CLEAR_FILTERS")}
            </Button>
          </div>
        )}
      >
        <div className="flex column gap-2">
          <Row gutter={[8, 8]}>
            <Col sm={{ span: 6 }}>
              <FilterSelect
                placeholder={L("BOOKING_FILTER_BOOKING_STATUS")}
                value={localFilters.statusId ?? null}
                onChange={(value) => handleFilterChange({ statusId: value })}
                options={listBookingStatus}
              />
            </Col>
            <Col sm={{ span: 6 }}>
              <FilterSelect
                placeholder={L("BOOKING_FILTER_PAYMENT_STATUS")}
                value={localFilters.paymentStatus ?? null}
                onChange={(value) =>
                  handleFilterChange({ paymentStatus: value })
                }
                options={PaymentStatus}
              />
            </Col>
            <Col sm={{ span: 6 }}>
              <FilterSelect
                placeholder={L("BOOKING_FILTER_PROJECT")}
                value={localFilters.projectId}
                onChange={(value) => {
                  handleFilterChange({ projectId: value })
                  checkFilter("project", value)
                }}
                options={listProject}
              />
            </Col>
            <Col sm={{ span: 6 }}>
              <FilterSelect
                placeholder={L("TOWER")}
                onChange={(value) => {
                  handleFilterChange({ towerId: value })
                }}
                // selectProps={{ mode: "multiple" }}
                options={listTower.map((tower) => ({
                  label: `${tower?.project?.projectName} - ${tower?.name}`,
                  value: tower.id,
                }))}
                value={localFilters?.towerId}
              />
            </Col>
            <Col sm={{ span: 6 }}>
              <FilterSelect
                placeholder={L("BOOKING_FILTER_AGENCY_MASTER")}
                value={localFilters.agencyMasterId ?? null}
                onChange={(value) =>
                  handleFilterChange({ agencyMasterId: value })
                }
                options={agencyMasters}
              />
            </Col>
          </Row>
        </div>
      </Modal>
    )
  })
)

export default withRouter(BookingFilterModal)
