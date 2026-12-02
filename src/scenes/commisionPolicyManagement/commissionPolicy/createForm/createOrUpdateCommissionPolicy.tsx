import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import { notifySuccess } from "@lib/helper"
import { OptionModel } from "@models/global"
import budgetService from "@services/budget/budgetService"
import {
  AutoComplete,
  Checkbox,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
} from "antd"
import Card from "antd/es/card/Card"
import React, { useEffect, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import {
  useGetApiServicesAppCommissionGetCommissionById,
  useGetApiServicesAppCommissionGetLoaiChiTieuAll,
  useGetApiServicesAppCommissionGetLoaiGiaAll,
  useGetApiServicesAppCommissionGetLoaiHoaHongAll,
  useGetApiServicesAppCommissionGetLoaiNgayAll,
  useGetApiServicesAppCommissionGetPhuongThucTinhToanAll,
  useGetApiServicesAppCommissionGetProjectsByRole,
  useGetApiServicesAppCommissionGetThuocTinhAll,
  usePostApiServicesAppCommissionCreateCommission,
  usePutApiServicesAppCommissionUpdateCommission,
} from "src/api/commission/commission"
import {
  SDJCRMApplicationCommissionCommissionCreateDto,
  SDJCRMApplicationCommissionCommissionDetailCreateDto,
  SDJCRMApplicationCommissionLichThanhToanCreateDto,
} from "src/api/model"
import { useCommissionPolicyContext } from "../CommissionPolicyContext"
import {
  mapCreateToUpdateModel,
  mapDetailToCreateModel,
} from "../utils/commissionMapper"
import ApplicationSection from "./applicationSection"
import "./createOrUpdateCommissionPolicy.css"
import RatedCommission from "./ratedCommission"
import ScheduleCommission from "./scheduleCommission"

type Props = {
  id?: any
  visible: boolean
  onCancel: () => void
  onOk: () => void
}

const CreateOrUpdateCommissionPolicyDrawer: React.FC<Props> = (props) => {
  const { detailData, setDetailData } = useCommissionPolicyContext()

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      maChuongTrinh: null as string | null,
      tenChuongTrinh: null as string | null,
      maLoaiHoaHong: null as number | null,
      maDA: null as number | null,
      maLoaiGia: null as number | null,
      maLoaiChiTieu: null as number | null,
      maLoaiPTTT: null as number | null,
      soThongBao: null as string | null,
      maLoaiNgay: null as number | null,
      tuNgay: null as any,
      denNgay: null as any,
      soSuat: null as number | null,
      maLoaiNgay2: null as number | null,
      tuNgay2: null as any,
      denNgay2: null as any,
      isAutoApprove: false as any,
      maThuocTinhs: null as string[] | null,
      tenThuocTinhs: null as string | null,
      isDieuKienTT: false,
      maLoaiDieuKien: null as number | null,
      giaTriDieuKien: null as number | null,
      tyLeDieuKien: null as number | null,
      dienGiai: null as string | null,
      dsSan: null,
      dsKhu: null,
      dsCan: null,
      budgetCommissionId: null as number | null,
      commissionDetails: [] as
        | SDJCRMApplicationCommissionCommissionDetailCreateDto[]
        | null,
      lichThanhToans: [] as
        | SDJCRMApplicationCommissionLichThanhToanCreateDto[]
        | null,
    } as SDJCRMApplicationCommissionCommissionCreateDto & {
      budgetCommissionId?: number | null
    },
  })

  const formValues = watch()

  const [isEdit, setIsEdit] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [budgetCommissions, setBudgetCommissions] = useState<OptionModel[]>([])
  const [isLoadingBudgetCommissions, setIsLoadingBudgetCommissions] =
    useState(false)
  const isInitialMaDALoad = useRef(false)

  const { mutateAsync: createCommission } =
    usePostApiServicesAppCommissionCreateCommission()

  const { mutateAsync: updateCommission } =
    usePutApiServicesAppCommissionUpdateCommission()

  const { data: detailDataQueryResult, isLoading: isLoadingDetailData } =
    useGetApiServicesAppCommissionGetCommissionById(
      { Id: props.id },
      {
        query: {
          enabled: props.visible && !!props.id,
        },
      }
    )

  const { data: hoahongData, isLoading: isLoadingHoaHong } =
    useGetApiServicesAppCommissionGetLoaiHoaHongAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.loaiHoaHong,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: projectsData, isLoading: isLoadingProjects } =
    useGetApiServicesAppCommissionGetProjectsByRole({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result
              ?.filter((_) => (_?.id || 0) > 0)
              .map((item) => ({
                value: item.id,
                label: item.name,
              })) as OptionModel[],
          }
        },
      },
    })

  const { data: loaiGiaData, isLoading: isLoadingLoaiGia } =
    useGetApiServicesAppCommissionGetLoaiGiaAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenLoaiGia,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: loaiChiTieuData, isLoading: isLoadingLoaiChiTieu } =
    useGetApiServicesAppCommissionGetLoaiChiTieuAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenLoaiChiTieu,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: phuongThucTinhData, isLoading: isLoadingPhuongThucTinh } =
    useGetApiServicesAppCommissionGetPhuongThucTinhToanAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenPTTT,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: loaiNgayData, isLoading: isLoadingLoaiNgay } =
    useGetApiServicesAppCommissionGetLoaiNgayAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenLoaiNgay,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: thuocTinhData, isLoading: isLoadingThuocTinh } =
    useGetApiServicesAppCommissionGetThuocTinhAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.tenThuocTinh,
              label: item.tenThuocTinh,
            })) as OptionModel[],
          }
        },
      },
    })

  useEffect(() => {
    if (props.visible) {
      setIsLoading(false)
      setIsEdit(props.id ? false : true)
      if (props.id) {
        isInitialMaDALoad.current = true
        if (detailData) {
          const maThuocTinhsArray = detailData.tenThuocTinhs
            ? detailData.tenThuocTinhs.split(",").map((label) => label.trim())
            : null

          reset({
            ...detailData,
            maThuocTinhs: maThuocTinhsArray,
          } as any)
          setIsEdit(true)
        } else {
          const normalizedData = mapDetailToCreateModel(
            detailDataQueryResult?.result ?? {}
          )

          const maThuocTinhsArray = normalizedData.tenThuocTinhs
            ? normalizedData.tenThuocTinhs
              .split(",")
              .map((label) => label.trim())
            : null

          reset({
            ...normalizedData,
            maThuocTinhs: maThuocTinhsArray,
          } as any)
          setIsEdit(true)
        }
      } else {
        isInitialMaDALoad.current = false
        reset()
        setIsEdit(true)
      }
    }
  }, [
    props.visible,
    props.id,
    detailData,
    thuocTinhData,
    detailDataQueryResult,
    reset,
  ])

  const handleClose = () => {
    reset()
    props.onCancel()
    setDetailData(null)
  }

  // Fetch budget commissions when maDA changes
  useEffect(() => {
    if (formValues.maDA) {
      setIsLoadingBudgetCommissions(true)
      budgetService
        .getCommissionByProject(formValues.maDA)
        .then((result) => {
          const options = (result || []).map((item: any) => ({
            value: item.id,
            label: item.policyName || item.code || `#${item.id}`,
          }))
          setBudgetCommissions(options)
          // if (!options.length) {
          //   const projectName =
          //     projectsData?.result?.find((opt) => opt.value === formValues.maDA)
          //       ?.label || ""
          //   message.warning(
          //     L("NO_BUDGET_COMMISSION_FOR_PROJECT_{0}", projectName)
          //   )
          // }
        })
        .catch(() => {
          setBudgetCommissions([])
        })
        .finally(() => {
          setIsLoadingBudgetCommissions(false)
        })
      // Only reset budgetCommissionId when user manually changes project, not on initial load
      if (isInitialMaDALoad.current) {
        isInitialMaDALoad.current = false
      } else {
        setValue("budgetCommissionId", null)
      }
    } else {
      setBudgetCommissions([])
      setValue("budgetCommissionId", null)
    }
  }, [formValues.maDA])

  const onSubmit = async (data: any) => {
    try {
      setIsLoading(true)

      const { maThuocTinhs, ...submitPayload } = data

      const isEditting = detailDataQueryResult?.result.id && !detailData

      if (isEditting) {
        const editData = mapCreateToUpdateModel(
          submitPayload,
          detailDataQueryResult?.result.id || 0,
          {}
        )

        await updateCommission({ data: editData })
      } else {
        const submitData: SDJCRMApplicationCommissionCommissionCreateDto = {
          ...submitPayload,
          tuNgay: data.tuNgay ? data.tuNgay.toISOString() : null,
          denNgay: data.denNgay ? data.denNgay.toISOString() : null,
          tuNgay2: data.tuNgay2 ? data.tuNgay2.toISOString() : null,
          denNgay2: data.denNgay2 ? data.denNgay2.toISOString() : null,
        }

        await createCommission({ data: submitData })
      }

      setIsLoading(false)
      props.onOk()
      notifySuccess(
        L("SUCCESS"),
        L(
          isEditting
            ? "UPDATED_COMMISSION_POLICY_SUCCESSFUL"
            : "CREATED_COMMISSION_POLICY_SUCCESSFUL"
        )
      )
      handleClose()
    } catch (error) {
      console.error("API Error:", error)
      setIsLoading(false)
    }
  }

  const handleSave = () => {
    handleSubmit(onSubmit)()
  }

  return (
    <CustomDrawer
      title={
        props.id && !detailData
          ? L("EDIT_COMMISSION_POLICY")
          : L("CREATE_COMMISSION_POLICY")
      }
      visible={props.visible}
      onCreate={!props.id ? handleSave : undefined}
      onEdit={props.id ? () => setIsEdit(true) : undefined}
      onClose={handleClose}
      onSave={props.id ? handleSave : undefined}
      isEdit={isEdit}
      isLoading={
        isLoading ||
        isLoadingHoaHong ||
        isLoadingProjects ||
        isLoadingLoaiGia ||
        isLoadingLoaiChiTieu ||
        isLoadingPhuongThucTinh ||
        isLoadingLoaiNgay ||
        isLoadingThuocTinh ||
        isLoadingBudgetCommissions ||
        isLoadingDetailData
      }
      isDrawerLoading={isLoadingDetailData}
      updatePermission={true}
    >
      <div className="pd-1">
        <Form layout="vertical">
          {/* Thông Tin Chính Sách Section */}
          <Card>
            <div className="mb-4">
              <h4 className="font-bold mb-3 text-primary">
                {L("COMMISSION_POLICY_INFORMATION")}
              </h4>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    label={L("POLICY_CODE")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maChuongTrinh ? "error" : ""}
                    help={errors.maChuongTrinh?.message}
                  >
                    <Controller
                      name="maChuongTrinh"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("POLICY_CODE"),
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          value={field.value || ""}
                          placeholder={L("POLICY_CODE")}
                          disabled={!isEdit}
                          status={errors.maChuongTrinh ? "error" : ""}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("POLICY_NAME")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.tenChuongTrinh ? "error" : ""}
                    help={errors.tenChuongTrinh?.message}
                  >
                    <Controller
                      name="tenChuongTrinh"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("POLICY_NAME"),
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          value={field.value || ""}
                          placeholder={L("POLICY_NAME")}
                          disabled={!isEdit}
                          status={errors.tenChuongTrinh ? "error" : ""}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("COMMISSION_TYPE")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maLoaiHoaHong ? "error" : ""}
                    help={errors.maLoaiHoaHong?.message}
                  >
                    <Controller
                      name="maLoaiHoaHong"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("COMMISSION_TYPE"),
                      }}
                      render={({ field }) => (
                        <Select
                          {...field}
                          placeholder={L("COMMISSION_TYPE")}
                          options={hoahongData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          onChange={(val) => {
                            field.onChange(val)
                            if (val === 1) {
                              // 1 là id hard code phí dịch vụ (phí môi giới cơ bản)
                              setValue("isAutoApprove", true)
                            } else {
                              setValue("isAutoApprove", false)
                            }
                          }}
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("PROJECT")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maDA ? "error" : ""}
                    help={errors.maDA?.message}
                  >
                    <Controller
                      name="maDA"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("PROJECT"),
                      }}
                      render={({ field: { value, onChange } }) => {
                        const mappedOptions = (projectsData?.result || []).map(
                          (item) => ({
                            value: item.label,
                            label: item.label,
                            key: item.value,
                          })
                        )

                        const currentLabel = projectsData?.result?.find(
                          (opt) => opt.value === value
                        )?.label

                        return (
                          <AutoComplete
                            value={currentLabel}
                            placeholder={L("PROJECT")}
                            options={mappedOptions}
                            disabled={!isEdit}
                            className="w-100"
                            popupClassName="select-dropdown-wrap"
                            onChange={(selectedLabel) => {
                              // Find the original value from the selected label
                              const selectedOption = projectsData?.result?.find(
                                (opt) => opt.label === selectedLabel
                              )
                              onChange(selectedOption?.value || null)
                            }}
                            filterOption={(inputValue, option) =>
                              option?.label
                                ?.toString()
                                .toLowerCase()
                                .includes(inputValue.toLowerCase()) ?? false
                            }
                          />
                        )
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    label={L("PRICE_TYPE")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maLoaiGia ? "error" : ""}
                    help={errors.maLoaiGia?.message}
                  >
                    <Controller
                      name="maLoaiGia"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("PRICE_TYPE"),
                      }}
                      render={({ field }) => (
                        <Select
                          {...field}
                          placeholder={L("PRICE_TYPE")}
                          options={loaiGiaData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("POLICY_TYPE")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maLoaiChiTieu ? "error" : ""}
                    help={errors.maLoaiChiTieu?.message}
                  >
                    <Controller
                      name="maLoaiChiTieu"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("POLICY_TYPE"),
                      }}
                      render={({ field }) => (
                        <Select
                          {...field}
                          placeholder={L("POLICY_TYPE")}
                          options={loaiChiTieuData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("CALCULATION_METHOD")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maLoaiPTTT ? "error" : ""}
                    help={errors.maLoaiPTTT?.message}
                  >
                    <Controller
                      name="maLoaiPTTT"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("CALCULATION_METHOD"),
                      }}
                      render={({ field }) => (
                        <Select
                          {...field}
                          placeholder={L("CALCULATION_METHOD")}
                          options={phuongThucTinhData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("NOTIFY_NUMBER")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.soThongBao ? "error" : ""}
                    help={errors.soThongBao?.message}
                  >
                    <Controller
                      name="soThongBao"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("NOTIFY_NUMBER"),
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          value={field.value || ""}
                          disabled={!isEdit}
                          status={errors.soThongBao ? "error" : ""}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    label={L("DATE_TYPE")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.maLoaiNgay ? "error" : ""}
                    help={errors.maLoaiNgay?.message}
                  >
                    <Controller
                      name="maLoaiNgay"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("DATE_TYPE"),
                      }}
                      render={({ field }) => (
                        <Select
                          {...field}
                          placeholder={L("DATE_TYPE")}
                          options={loaiNgayData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("START_TIME")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.tuNgay ? "error" : ""}
                    help={errors.tuNgay?.message}
                  >
                    <Controller
                      name="tuNgay"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("START_TIME"),
                      }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          className="w-100"
                          disabled={!isEdit}
                          required
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("END_TIME")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required
                    validateStatus={errors.denNgay ? "error" : ""}
                    help={errors.denNgay?.message}
                  >
                    <Controller
                      name="denNgay"
                      control={control}
                      rules={{
                        required: L("FIELD_REQUIRED") + L("END_TIME"),
                      }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          className="w-100"
                          disabled={!isEdit}
                          required
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("MAX_SLOTS")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    validateStatus={errors.soSuat ? "error" : ""}
                    help={errors.soSuat?.message}
                  >
                    <Controller
                      name="soSuat"
                      control={control}
                      render={({ field }) => (
                        <InputNumber
                          {...field}
                          value={field.value || ""}
                          placeholder={L("MAX_SLOTS")}
                          disabled={!isEdit}
                          type="number"
                          min={0}
                          className="full-width"
                          status={errors.soSuat ? "error" : ""}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    label={L("DATE_TYPE_2")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Controller
                      name="maLoaiNgay2"
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          placeholder={L("DATE_TYPE_2")}
                          options={loaiNgayData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          allowClear
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("START_TIME")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required={!!formValues.maLoaiNgay2}
                    validateStatus={errors.tuNgay2 ? "error" : ""}
                    help={errors.tuNgay2?.message}
                  >
                    <Controller
                      name="tuNgay2"
                      control={control}
                      rules={{
                        validate: (value) => {
                          if (formValues.maLoaiNgay2 && !value) {
                            return L("FIELD_REQUIRED") + L("START_TIME")
                          }
                          return true
                        },
                      }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          className="w-100"
                          disabled={!isEdit}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("END_TIME")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    required={
                      !!formValues.maLoaiNgay2 && formValues.maLoaiNgay2 !== 5
                    }
                    validateStatus={errors.denNgay2 ? "error" : ""}
                    help={errors.denNgay2?.message}
                  >
                    <Controller
                      name="denNgay2"
                      control={control}
                      rules={{
                        validate: (value) => {
                          if (
                            formValues.maLoaiNgay2 &&
                            formValues.maLoaiNgay2 !== 5 &&
                            !value
                          ) {
                            return L("FIELD_REQUIRED") + L("END_TIME")
                          }
                          return true
                        },
                      }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          className="w-100"
                          disabled={!isEdit}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("DETAIL_BUDGET_COMMISSION")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                    // required
                    validateStatus={errors.budgetCommissionId ? "error" : ""}
                    help={errors.budgetCommissionId?.message}
                  >
                    <Controller
                      name="budgetCommissionId"
                      control={control}
                      // rules={{
                      //   required:
                      //     L("FIELD_REQUIRED") + L("DETAIL_BUDGET_COMMISSION"),
                      // }}
                      render={({ field }) => {
                        const currentId = formValues.budgetCommissionId
                        const hasCurrentId =
                          !currentId ||
                          budgetCommissions.some(
                            (opt) => opt.value === currentId
                          )
                        const mergedOptions: OptionModel[] =
                          !hasCurrentId && currentId
                            ? [
                              ...budgetCommissions,
                              {
                                value: currentId,
                                label:
                                  (formValues as any).budgetCommissionName ||
                                  String(currentId),
                                disabled: true,
                              } as OptionModel,
                            ]
                            : budgetCommissions

                        return (
                          <Select
                            {...field}
                            placeholder={L("DETAIL_BUDGET_COMMISSION")}
                            options={mergedOptions}
                            disabled={!isEdit}
                            loading={isLoadingBudgetCommissions}
                            className="w-100"
                            allowClear
                            popupClassName="select-dropdown-wrap"
                            status={errors.budgetCommissionId ? "error" : ""}
                          />
                        )
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item
                    label={L("ATTRIBUTES")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Controller
                      name="maThuocTinhs"
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          mode="multiple"
                          options={thuocTinhData?.result || []}
                          disabled={!isEdit}
                          className="w-100"
                          onChange={(value) => {
                            field.onChange(value)
                            // Since value and label are the same, just join the array
                            const selectedLabels = Array.isArray(value)
                              ? value.join(", ")
                              : null
                            setValue("tenThuocTinhs", selectedLabels)
                          }}
                          popupClassName="select-dropdown-wrap"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                    <Controller
                      name="isDieuKienTT"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <Checkbox
                          checked={value || false}
                          onChange={(e) => {
                            onChange(e.target.checked)
                            if (e.target.checked === false) {
                              setValue("maLoaiDieuKien", null)
                              setValue("giaTriDieuKien", null)
                              setValue("tyLeDieuKien", null)
                            }
                          }}
                          disabled={!isEdit}
                        >
                          {L("APPLY_CALCULATE_COMMISSION")}
                        </Checkbox>
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("PAYMENT_CONDITION_SECTION")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Controller
                      name="maLoaiDieuKien"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <Radio.Group
                          value={value}
                          onChange={(e) => {
                            onChange(e.target.value)
                            if (e.target.value === 2) {
                              setValue("giaTriDieuKien", null)
                            }
                          }}
                          disabled={!isEdit || !formValues.isDieuKienTT}
                        >
                          <Radio value={1}>{L("BY_QUOTA")}</Radio>
                          <Radio value={2}>{L("BY_HĐMB_VALUE")}</Radio>
                        </Radio.Group>
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("PAYMENT_BATCH")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Controller
                      name="giaTriDieuKien"
                      control={control}
                      render={({ field }) => (
                        <InputNumber
                          {...field}
                          value={field.value || ""}
                          placeholder={L("PAYMENT_BATCH")}
                          disabled={
                            !isEdit || !(formValues.maLoaiDieuKien === 1)
                          }
                          min={0}
                          className="full-width"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label={L("PAYMENT_RATE_PERCENTAGE")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Controller
                      name="tyLeDieuKien"
                      control={control}
                      render={({ field }) => (
                        <InputNumber
                          {...field}
                          value={field.value || ""}
                          placeholder={L("PAYMENT_RATE_PERCENTAGE")}
                          disabled={
                            !isEdit ||
                            !formValues.isDieuKienTT ||
                            !formValues.maLoaiDieuKien
                          }
                          min={0}
                          className="full-width"
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={6} className="flex end-items">
                  <Form.Item labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                    <Controller
                      name="isAutoApprove"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <Checkbox
                          checked={value || false}
                          onChange={(e) => {
                            onChange(e.target.checked)
                          }}
                          disabled={!isEdit}
                        >
                          {L("IS_AUTO_APPROVE")}
                        </Checkbox>
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item
                    label={L("DESCRIPTON")}
                    labelCol={{ span: 24 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Controller
                      name="dienGiai"
                      control={control}
                      render={({ field }) => (
                        <Input.TextArea
                          {...field}
                          value={field.value || ""}
                          rows={2}
                          disabled={!isEdit}
                        />
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Card>

          <Card className="mt-2">
            <ApplicationSection
              maDA={formValues.maDA || undefined}
              dsSan={JSON.parse(formValues?.dsSan || "[]")}
              dsKhu={JSON.parse(formValues?.dsKhu || "[]")}
              dsCan={JSON.parse(formValues?.dsCan || "[]")}
              onDsSanChange={(data) => setValue("dsSan", JSON.stringify(data))}
              onDsKhuChange={(data) => setValue("dsKhu", JSON.stringify(data))}
              onDsCanChange={(data) => setValue("dsCan", JSON.stringify(data))}
              isEdit={isEdit}
            />
          </Card>

          <Card className="mt-2">
            <RatedCommission
              maLoaiChiTieu={formValues.maLoaiChiTieu || undefined}
              data={formValues.commissionDetails || []}
              onChange={(data) => setValue("commissionDetails", data)}
              isEdit={isEdit}
            />
          </Card>

          <Card className="mt-2">
            <ScheduleCommission
              data={formValues.lichThanhToans || []}
              onChange={(data) => setValue("lichThanhToans", data)}
              isEdit={isEdit}
            />
          </Card>
        </Form>
      </div>
    </CustomDrawer>
  )
}

export default CreateOrUpdateCommissionPolicyDrawer
