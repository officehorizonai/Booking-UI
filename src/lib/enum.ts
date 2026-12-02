import { L } from "./abpUtility"

// ROLE

export enum AccountTypeEnum {
  AGENCY = "AGENCY",
  STAFF = "STAFF",
  CLIENT = "CLIENT",
}

export enum roleEnum {
  SalesAgencyRole = "Sales Agency",
  SalesAdminRole = "Supper User",
  ClientRole = "Client",
}

export enum ModuleEnum {
  CUSTOMER = 121,
  BOOKING = 122,
  UNIT = 123,
  AGENCYMASTER = 124, // sàn
  CART = 125,
  BOOKING_INVITATION = 126,
  INQUIRY = 127,
  CART_PRODUCT = 128,
  EMPLOYEE = 129,
  CONTRACT = 130,
  FEE_NOTIFICATION = 140,
  HANDOVER_PLAN = 50,
  FEEDBACK = 20,
  BUDGET_WBS = "BUDGET_WBS",
}

export enum ModuleImportAndExportEnum {
  UNIT = 123,
  AGENCYMASTER = 124,
  EMPLOYEE = 129,
  CUSTOMER = 121,
  AGENT_FAKE_MODULE = 0, //fake để dùng switch case export excel
  ALL_USER = 1919191, //fake để dùng switch case export excel
  NHAN_VIEN_SAN = 8386, //fake để dùng switch case export excel
  BOOKING = 122,
  BUDGET_WBS = "BUDGET_WBS",
}

export enum ModuleTemplateEmailEnum {
  BOOKING_EMAIL = 115,
}

export enum ModuleTemplatePrintEnum {
  BOOKING_PRINTING_TEMPLATE = 131,
}

export enum OrderEnum {
  DESC = 1,
  ASC = 2,
}

export enum ComparisonOperationsEnum {
  EQUALS = 1,
  NOTEQUALS = 2,
  CONTAINS = 3,
  NOTCONTAINS = 4,
  GREATERTHAN = 5,
  LESSTHAN = 6,
  BETWEEN = 7,
  BEFORE = 8,
  AFTER = 9,
}
export enum ColumnDataTypeEnum {
  STRING = 1,
  NUMBER = 2,
  DATETIME = 3,
  BOOLEAN = 4,
  DROPDOWN = 5,
  LOOKUP = 6,
}

export enum ActivityModuleEnum {
  CUSTOMER = 1,
  INQUIRY = 2,
  PROPOSAL = 3,
  CONTRACT = 4,
}
// report
export enum BookingReportTypeEnum {
  Day = 1,
  Week = 2,
  Month = 3,
  Year = 4,
}

// pink book
export enum PinkBookStatusEnum {
  ISDELAYED = 1,
  ISPROCESSING = 2,
  ISCOMPLTED = 3,
}
export enum PinkBookContractStatusEnum {
  ISDELAYED = 1,
  ISPROCESSING = 2,
  ISCOMPLTED = 3,
}

// APPROVAL

export enum RequestTypeEnum {
  ContractEvent = 1,
  Contract = 2,
  BookingExtension = 3,
  UpdateCustomer = 4,
  PricingApproval = 5,
  CancelBooking = 6,
  BookingToContract = 7,
  ChangeBookingUnit = 8,
}

export enum RequestStatusEnum {
  PENDING = 1,
  APPROVED = 2,
  REJECTED = 3,
  CANCELLED = 4,
  DRAF = 100,
}

// contract
export enum ContractTypeEnum {
  DA = 1,
  SPA = 2,
  LTL = 3,
}

export enum ContractPhaseEnum {
  DA = 1, // Đã đặt cọc
  SPA = 2,
  LTL = 3,
  // ROIDeposit = 4,
  // ROISigning = 5,
  // ROITransfer = 6,
  // ROICancel = 7,
  // ROICancelDeposit = 8,
  // ROICancelTransfer = 9,
  // ROICancelSigning = 10,
}

export enum ContractEventTypeEnum {
  DACancel = 1,
  DA2SPA = 2,
  DA2LTL = 3,
  DATransfer = 4,
  SPACancel = 5,
  SPATransfer = 6, // Không chuyển được SPA to LTL (Chỉ được đổi thông tin khách hàng)
  LTLCancel = 7,
  LTLTransfer = 8,
  LTL2SPA = 9, // ĐỔI LOẠI HỢP ĐỒNG VÀ THÔNG TIN KHÁCH HÀNG (NẾU CÓ)
}
// masterData

export enum UnitHandoverStatusEnum {
  NOT_READY = 1,
  READY = 2,
}
// customer
export enum CustomerActivityTypeEnum {
  CALL = 1,
  EMAIL = 2,
  PROPOSAL = 3,
  SITEVISIT = 4,
  // RESERVATION = 5,
}

export enum AddressTypeEnum {
  PERMANENT = 1,
  CURRENT = 2,
  SUB = 3,
}

export enum FinacialCapacityEnum {
  LOW = 1,
  NORMAL = 2,
  HIGHT = 3,
}

export enum CustomerTypeEnum {
  INDIVIDUAL = 1,
  POTENTIAL = 2,
}
export enum TypeCustomerEnum {
  INDIVIDUAL = 1,
  COMPANY = 2,
}
export enum CustomerGroupEnum {
  GOLDEN = 1,
  WHITELIST = 2,
  BLACKLIST = 3,
}

export enum CustomerGenderEnum {
  MEN = 1,
  WOMAN = 2,
  OTHER = 3,
}

export enum LegalStatusEnum {
  LURC = 0,
}
export enum OwnerShipStatus {
  Perpetual = 0,
  _50Year = 1,
}
export enum MaritalStatusEnum {
  SINGLE = 1,
  MARRIED = 2,
  // UNKNOW = 3,
}
export enum CustomerTitleEnum {
  MR = 1,
  MS = 2,
  MRS = 3,
  MISS = 4,
  MRYOUNG = 5,
  UNCLE = 6,
  OTHER = 7,
}

// Template
export enum NotificationMethodEnum {
  SMS = 1,
  EMAIL = 2,
  DocxEditor = 4,
}

// WORK FLOW
export enum WfFieldTypesEnum {
  TEXT = 0,
  NUMBER = 1,
  MONEY = 2,
  DATETIME = 3,
  LIST = 4,
}

// CART
export enum CartPriortyEnum {
  CART_DEPOSIT = 0,
  CART_BOOKING = 1,
}

export enum CartConfirmTimeTypeEnum {
  MINUTE = 0,
  HOUR = 1,
  DAY = 2,
  MONTH = 3,
}

export enum CartBookingApprovalEnum {
  AUTO = 0,
  HANDMADE = 1,
}

export enum CartAllowPaymentEnum {
  ALL = 0,
  PRIORITIZE = 1,
}
export enum NotificationTypeEnum {
  BookingCreateSuccessfully = 1, // Tạo đặt chổ thành công
  BookingIsNowDue = 2, // Booking đến lượt
  BookingWaitingForUpdatePurchaseUNC = 3, // Chờ cập nhật UNC đặt mua
  BookingUpdatedPurchaseUNC = 4, // Cập nhật UNC đặt mua
  BookingWaitingForUpdateDepositedUNC = 5, // Chờ cập nhật UNC đặt cọc
  BookingUpdatedDepositedUNC = 6, // Cập nhật UNC đặt cọc
  BookingHasBeenApproved = 7, // đặt chổ đã được duyệt
  BookingCreateCancelRequest = 8, // Yêu cầu hủy đặt chổ
  BookingRejectedToContract = 9, // đặt chổ bị từ chối bởi ADMIN
  BookingCancelledByAdmin = 10, // đặt chổ đã bị hủy bởi ADMIN
  BookingCancelRequestHasBeenApproved = 11, // yêu cầu hủy đặt chổ đã được duyệt,
  BookingExpired = 12, // Booking bị hết hạn
  BookingCancelRequestHasBeenRejected = 13, // Yêu cầu hủy đặt chổ bị từ chối
  BookingUpdatedDepositSlip = 14, // Sàn đã cập nhật phiếu cọc
  BookingRequestToSubmitDepositSlip = 15, // Yêu cầu cập nhật phiếu cọc
  BookingRequestToUpdateDepositSlip = 16, // Yêu cầu bổ sung phiếu cọc
  BookingDepositSlipWasExpired = 17, // Thời gian cập nhật phiếu cọc đã hết hạn
  BookingDelayedUpdateDepositSlip = 18, // Booking đã hết thời gian
  BookingAgreedExtendDepositSlip = 19, // CĐT đồng ý gia hạn thêm thời gian
  BookingReserveFailed = 20,
}

export enum CartNotificationAgencyMasterEnum {
  All = 1,
  AgencyMasterManager = 2,
  BookingCreator = 3,
}
// SALE POLICY
export enum PaymentScheduleTypeEnum {
  DAY = 1,
  MONTH = 2,
}

//  BOOKING

// export enum BookingStatusEnum {
//   PROCESSING = 1, //Tạo mới
//   APPROVED = 2, // Đã duyệt thành công để lên hđ
//   EXPIRED = 3, //Hết hạn theo config giỏ hàng
//   CANCELLED = 4, // Tự hủy
//   WAITING_FOR_UPDATE_PAYMENT_RESERVATION = 5, //Chờ bổ sung
//   UPDATEDED_PAYMENT_RESERVATION = 6, // Đã cập nhật UNC
//   CANCEL_REQUEST = 7, // Yêu cầu hủy
// }
export enum BookingApprovalTypeEnum {
  OneStep = 1, // 1 Quy trình Submit UNC
  TwoStep = 2, // 2 Quy trình Submit UNC
}
export enum BookingStatusEnum {
  PENDING = 1, // Chờ đến lượt, các booking tạo mới đều mang trại thái này
  WAITING_FOR_UPDATE_PURCHASE_UNC = 2, // Chờ cập nhật UNC đặt mua
  UPDATED_PURCHASE_UNC = 3, // Đã cập nhật UNC đặt mua || chờ duyệt UNC đặt mua
  WAITING_FOR_UPDATE_DEPOSITED_UNC = 4, // Chờ cập nhật UNC đặt chổ, sau khi (3) được duyệt || chờ duyệt UNC đặt cọc
  UPDATED_DEPOSITED_UNC = 5, // Chờ duyệt UNC đặt chỗ || Đã cập nhật UNC đặt chổ
  // Đặt cọc || Sau khi (5) cập nhật UNC thì admin sẽ duyệt để sang 6
  // 20251013 - Change APPROVED_DESPOSITED_UNC to .WAITING_FOR_UPDATE_DEPOSIT_SLIP
  WAITING_FOR_UPDATE_DEPOSIT_SLIP = 6, // Sau khi (5) cập nhật UNC thì admin sẽ duyệt để sang 6
  CANCEL_REQUEST = 7, // Yêu cầu hủy
  CANCELLED = 8, // Đã hủy
  EXPIRED = 9, // Hết hạn,

  UPDATED_DEPOSIT_SLIP = 10, // Đã cập nhật phiếu đặt cọc
  APPROVED_DEPOSIT_SLIP = 11, // Đã duyệt phiếu đặt cọc (FINAL)
  DELAYED_UPDATED_DEPOSIT_SLIP = 12, // Sau khi (6) hết thời gian mà chưa submit sẽ chuyển sang trạng thái này
}

export enum BookingDepositTypeEnum {
  Individual_1Person = 1, // Cá nhân - 1 người đứng tên
  Individual_2Person = 2, // Cá nhân - 2 người đứng tên
  Foreigner = 3, // Người nước ngoài
  Business_Domestic = 4, // Doanh nghiệp trong nước
  Business_Foreigner = 5, // Doanh nghiệp nước ngoài
}
export enum DepositDocumentTypeEnum {
  DepositSlip = "DepositSlip", //1 1|2|3|4|5 Phiếu đặt cọc
  SalesPolicy = "SalesPolicy", //2 1|2|3|4|5 Giấy xác nhận lựa chọn chính sách bán hàng
  IDOrPassport = "IDOrPassport", //3 1|2 Hình CCCD 2 mặt/ Hộ chiếu
  VNeID = "VNeID", //4 1|2 Hình VNeID
  PowerOfAttorney = "PowerOfAttorney", //5 1|2|5 Văn bản uỷ quyền
  CourtDecision = "CourtDecision", //6 1|2 Bản án/Quyết định của Tòa án: Sao y công chứng/trích lục
  RelationshipProof = "RelationshipProof", //7 2 Giấy đăng ký kết hôn/Giấy khai sinh chứng minh mối quan hệ
  Passport = "Passport", //8 3 Hộ chiếu hợp lệ
  ResidencePermit = "ResidencePermit", //9 3 Thị thực/giấy phép cư trú
  NonDiplomatic = "NonDiplomatic", //10 3 Cam kết không thuộc diện ưu đãi, miễn trừ ngoại giao, lãnh sự
  BusinessCert = "BusinessCert", //11 4 Giấy chứng nhận ĐKKD/ Giấy chứng nhận đầu tư
  RepresentativeID = "RepresentativeID", //12 4 CCCD/ Hộ chiếu của người đại diện ký HĐ
  CompanyLicense = "CompanyLicense", //13 5 Giấy phép thành lập hoặc Giấy chứng nhận đăng ký kinh doanh
  InvestmentCert = "InvestmentCert", //14 5 Giấy chứng nhận đăng ký đầu tư tại Việt Nam
  Delegation = "Delegation", //15 5 Văn bản chỉ định/ủy quyền người đại diện ký hợp đồng
  NonExemption = "NonExemption", //16 5 Cam kết không thuộc diện ưu đãi, miễn trừ ngoại giao, lãnh sự
  LegalConfirmation = "LegalConfirmation", //17 3|5 Xác nhận đã được tư vấn đầy đủ pháp lý dự án
}

export enum BookingApprovalHistoryProcessTypeEnum {
  System = 1,
  Agency = 2,
  SaleAdmin = 3,
}

export enum BookingApprovalHistoryActionTypeEnum {
  PENDING = 1, // Chờ đến lượt, các booking tạo mới đều mang trại thái này
  WAITING_FOR_UPDATE_PURCHASE_UNC = 2, // Chờ cập nhật UNC đặt mua
  UPDATED_PURCHASE_UNC = 3, // Đã cập nhật UNC đặt chổ || chờ duyệt UNC đặt mua
  WAITING_FOR_UPDATE_DEPOSITED_UNC = 4, // Chờ cập nhật UNC đặt chổ, sau khi (3) được duyệt || chờ duyệt UNC đặt cọc
  UPDATED_DEPOSITED_UNC = 5, // Đã cập nhật UNC đặt chổ
  // 20251013 - Change APPROVED_DESPOSITED_UNC to .WAITING_FOR_UPDATE_DEPOSIT_SLIP
  WAITING_FOR_UPDATE_DEPOSIT_SLIP = 6, // Sau khi (5) cập nhật UNC thì admin sẽ duyệt để sang 6
  CANCEL_REQUEST = 7, // Yêu cầu hủy
  CANCELLED = 8, // Đã hủy
  EXPIRED = 9, // Hết hạn

  UPDATED_DEPOSIT_SLIP = 10, // Đã cập nhật phiếu đặt cọc
  APPROVED_DEPOSIT_SLIP = 11, // Đã duyệt phiếu đặt cọc (FINAL)
  DELAYED_UPDATED_DEPOSIT_SLIP = 12, // Sau khi (6) hết thời gian mà chưa submit sẽ chuyển sang trạng thái này

  REJECTED = 99, // Đã từ chối,
  CANCEL_REQUEST_REJECTED = 100, // Yêu cầu hủy bị từ chối,
}

export enum BookingPaymentStatusEnum {
  WAITING = 1,
  HALFPAID = 2,
  TOTALLYPAID = 3,
}
export enum LandSoftSyncStatusEnum {
  NotSetUp = 1,
  ReadyToSync = 2,
  Synced = 3,
  SyncedFail = 4,
}

export enum CartProductLandSoftSyncStatusEnum {
  NotSetUp = 1,
  SyncedSale = 2,
  SyncedSaleFailed = 3, // When sync fail will retry to 2
  SyncedClose = 4,
  SyncedCloseFailed = 5, // When sync fail will retry to 4,
}

/** Validate voucher với KH trong booking - Backend trả về enum */
export enum VoucherValidationEnum {
  VoucherIsUsed = 1, // Voucher đã sử dụng
  VoucherIsExpired = 2, // voucher đã hết hạn
  VoucherIsNotFound = 3, // không tim thấy voucher
  VoucherIsOutLimit = 4, // Đã vượt mức sử dụng voucher khả dụng
  InternalError = 5, // Lỗi nội bộ
  VoucherCannotUseForBooking = 6, // Voucher không thể sử dụng cho booking
  MissingIdInfomation = 7, // Khách hàng trong booking chưa cập nhật sđt hoặc Id (luồng mới không còn trả, giữ để tương thích)
  ApplyVoucherFailed = 8, // Apply voucher không thành công
  OwnerNotInBooking = 9, // Voucher không thuộc khách hàng nào trong booking
  OwnerInfoMismatch = 10, // Thông tin chủ voucher chưa đúng (sai một phần CCCD/SĐT)
  OwnerInfoMissing = 11, // Khách hàng thiếu CCCD/SĐT nên chưa xác định được chủ voucher
  VoucherOwnersDiffer = 12, // Các voucher trong booking thuộc nhiều khách hàng khác nhau (chỉ khi lưu)
  OwnerNotEkyc = 13, // Chủ voucher chưa xác thực eKYC CCCD trên Living
}

// TRADING FLOOR
export enum TradingFloorSalutationEnum {
  GRANDFATHER = 0,
  GRANDMOTHER = 1,
  AUNT = 2,
  UNCLE = 3,
  BROTHER = 4,
  SISTER = 5,
  OTHERS = 6,
}

export enum TradingFloorScaleEnum {
  FROM_1_TO_5 = 0,
  FROM_5_TO_20 = 1,
  FROM_20_TO_50 = 2,
  FROM_50_TO_250 = 3,
  FROM_OVER_250 = 4,
}

export enum TradingFloorAgencyTypeEnum {
  SAN = 0,
  DAI_LY_PP = 1,
}

export enum TradingFloorUserJobTitleEnum {
  MANAGER = 0,
  TEAM_LEADER = 1,
  SALES_EXECUTIVE = 2,
}

export enum UnitStatusInInqueueBookingEnum {
  AVAILABLE = 1,
  BOOKED = 2,
  DEPOSITED = 3,
  SOLD = 4,
  PROCESSING = 5,
}

export enum BookingReservationStatusEnum {
  PROCESSING = 1,
  WAITING_FOR_PAY_CONFIRMATION = 2,
  PAID = 3,
  WAITING_FOR_REFUND_CONFIRMATION = 4,
  REFUNDED = 5,
  EXPIRED = 6,
}

export enum TitleNameEnum {
  TRADING_FLOOR_STAFF = 1,
  PROJECT_DETAIL_MANAGEMENT = 2,
}

export enum CartAgencyCommissionEnum {
  Number = 1,
  Percent = 2,
}

export enum CartAgencyViewSettingEnum {
  All = 0,
  Staff = 1,
  Role = 2,
}
// project

export enum ProjectTypeEnum {
  Apartment = 1,
  Townhouse = 2,
}
// Stacking plan

export enum stackingPlanByEnum {
  Cart = 1,
  Project = 2,
}
// Cách tính khuyến mãi
export enum PromotionCalculationTypeEnum {
  // Giảm giá theo thứ tự
  CASCADING = 1,
  // Giảm giá cộng gộp
  ADDITIVE = 2,
}

// Tính chiết khấu
export enum DiscountSourceTypeEnum {
  // Tính trên giá trước thuế
  PRE_TAX = 1,
  // Tính trên giá sau thuế
  POST_TAX = 2,
}

export enum PromotionProgramType {
  Normal = 1,
  Special = 2,
}
// SignalR enum

export enum SignalRNotificationEnum {
  ReceiveUnitPricingChange = "ReceiveUnitPricingChange", // In case, update unit pricing 👌
  // => Affect to:  stackingland

  ReceiveUpdateCartProduct = "ReceiveUpdateCartProduct", // In case, insert or delete unit from cart 👌
  // => Affect to: stackingland, detail stackingland, modal create Booking

  ReceiveBookingExpired = "ReceiveBookingExpired", // In case, booking was expired by configuration 👌
  // => Affect to:  stackingland, detail stackingland, modal detail Booking

  ReceiveBookingUnitUpdate = "ReceiveBookingUnitUpdate", // In case, unit booked and cancel 👌
  // => Affect to:  stackingland, detail stackingland

  ReceiveBookingApproved = "ReceiveBookingApproved", // In case, booking has been approved 👌
  // => Affect to:  stackingland, detail stackingland, modal detail Booking

  ReceiveBookingsStatusUpdate = "ReceiveBookingsStatusUpdate",
}
export enum DataChangeTypeEnum {
  Delete = 1,
  Create = 2,
}

export enum ConfigPaymentScheduleSetupEnum {
  MANUAL = 1,
  FROM_CONTRACT_DATE = 2,
}

export enum ConfigPaymentScheduleSetupGenerateCalendartEnum {
  DAY_FROM_FIRST_PAYMENT = 1,
  DAY_SINCE_PREVIOUS_PAYMENT = 2,
}

export enum ConfigPaymentScheduleSetupExpiredDateEnum {
  DAY = 2,
  MONTH = 3,
  FIELD = 4,
}

export enum ConfigPaymentScheduleSetupDueDateEnum {
  EVERYDAY = 1,
  SUBTRACT_HOLIDAY = 2,
}

export enum FeeTypeTypeEnum {
  TYPE_AUTO = 1,
  TYPE_CUSTOM = 2,
}

export enum FeeTypeUnitTypeEnum {
  PERCENT = 1,
  VND = 2,
}

export enum FeeVariableTypeEnum {
  SYSTEM = 1,
  CUSTOM = 2,
}

export enum ApprovalModule {
  Contract = 1,
  ContractEvent = 2,
  Booking = 3,
}

export enum FlowType {
  Sequential = 1,
  Parallel = 2,
}

export enum ConditionType {
  One = 1,
  All = 2,
}

export enum AgencyUserTypeEnum {
  Staff = 1,
  Manager = 2,
}

export enum CartComissionTypeEnum {
  ByCart = 1,
  ByProduct = 2,
}

export enum BookingTypeToast {
  BOOKING_NEED_APPROVAL = 1, // 1: (bạn có đặt chổ cần duyệt), nhận: Quản lí giỏ hàng
  BOOKING_NEED_CANCEL = 2, // 2: (bạn có đặt chổ yêu cầu hủy), nhận: Quản lí giỏ hàng
  BOOKING_NEED_SUBMIT_UCN = 3, // 3: (bạn có đặt chổ cần submit UNC), nhận: Người tạo Booking + Quản lí sàn
  BOOKING_NEED_REJECT = 4, // 4: (Bạn có đặt chổ bị từ chối/hủy), nhận: Người tạo Booking + Quản lí sàn
  BOOKING_NEED_APPROVED_V2 = 5, // 5: (Bạn có đặt chổ đã được duyệt), nhận: Người tạo Booking + Quản lí sàn
}

export enum LandSoftOrSAPEnum {
  LandSoftUpdateHouseUnit = 1,
  SAPUpdateHouseUnit = 2,
  LandSoftCancelBooking = 3,
  CancelContractInLandSoft = 4,
  CreateContractInLandSoft = 5,
  SAPPOCreate = 6,
  SAPPaymentPO = 7,
  BudgetCreatePromotion = 8,
  BudgetUpdatePromotion = 9,
  BudgetDeletePromotion = 10,
  BudgetApprovePromotion = 11,
}
export enum DestinationTypeEnum {
  LandSoft = 1,
  SAP = 2,
  CRM = 3,
  NewCRM = 4,
}

export enum PdfFontFamilyEnum {
  Helvetica = 1,
  Courier = 2,
  TimesRoman = 3,
  Symbol = 4,
  ZapfDingbats = 5,
  Arial = 6,
  Calibri = 7,
  SegoeUI = 8,
}

export enum BookingFilterTimeTypeEnum {
  CreatedDate = 1,
  SubmitPurchaseUNCDate = 2,
  SubmitDepositedUNCDate = 3,
  SubmitDepositSlipDate = 4,

  ApprovedPurchaseUNCDate = 5,
  ApprovedDepositedUNCDate = 6,
  ApprovedDepositSlipDate = 7,

  CancelledDate = 8,
  ExpiredDate = 9,
}

interface Option {
  id?: number
  value: number | string
  label: string
}

export function getOptionsFromEnum<T>(
  enumObj: any,
  translationPrefix?: string,
  isTrans: boolean = true
): Option[] {
  const res = Object.keys(enumObj)
    .filter((key) => isNaN(Number(key)))
    .map((key) => ({
      id: enumObj[key as keyof T],
      value: enumObj[key as keyof T],
      label: isTrans
        ? L(`${translationPrefix ?? ""}_${key.toUpperCase()}`)
        : `${translationPrefix ?? ""}_${key.toUpperCase()}`,
    }))
  return res
}

export enum PrintDocumentTypeEnum {
  Docx = 1,
  Pdf = 2,
}

export enum PhaseTypeEnum {
  Sales = 0,
  Technical = 1,
}
export enum BudgetPhaseStatusEnum {
  Active = 0,
  Inactive = 1,
}

export enum ProgramStatusEnum {
  Draft = 0,
  Active = 1,
  Closed = 2,
}

export enum ApprovalStatus {
  Draft = 0,
  PendingApproval = 1,
  Approved = 2,
  Rejected = 3
}
export enum BudgetStatusEnum {
  /// Còn hạn — ngân sách đang hoạt động, còn trên 90 ngày.
  Active = 0,
  /// Sắp hết hạn — còn dưới 90 ngày.
  Expiring = 1,
  /// Đã hết hạn — quá ngày hết hạn.
  Expired = 2
}

export enum WbsStatusEnum {
  //Chưa sử dụng (xanh lá)
  NotUsed = 0,
  //Đã sử dụng (đỏ)
  InUse = 1,
  //Đã vô hiệu hoá (cam)
  Deactivated = 2
}

export enum AdjustmentTypeEnum {
  Township = "Township",
  Phase = "Phase",
}

export enum AdjustmentStatusEnum {
  Pending = 0,
  Confirmed = 1,
  Rejected = 2,
  WaitingApproval = 3
}

export enum PhaseAllocationStatus {
  FullyAllocated = 0,       // Sum(Fund) = PhaseBudget
  PartiallyAllocated = 1,   // 0 < Sum(Fund) < PhaseBudget
  NotAllocated = 2          // Sum(Fund) = 0 (mới tạo, chưa phân bổ gì)
}
