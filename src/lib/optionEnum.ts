import { L } from "./abpUtility"
import {
  ModuleEnum,
  ModuleTemplateEmailEnum,
  ModuleTemplatePrintEnum,
} from "./enum"

// NOTIFICATION TEMPLATE TYPES
export enum NotificationTemplateEnum {
  // BOOKING
  BookingCreateCancelRequest = "Booking.BookingCreateCancelRequest",
  BookingCancelledByAdmin = "Booking.BookingCancelledByAdmin",
  BookingHasBeenApproved = "Booking.BookingHasBeenApproved",
  BookingRejectedToContract = "Booking.BookingRejectedToContract",
  BookingCreateSuccessfully = "Booking.BookingCreateSuccessfully",
  BookingCancelRequestHasBeenApproved = "Booking.BookingCancelRequestHasBeenApproved",
  BookingIsNowDue = "Booking.BookingIsNowDue",
  BookingExpired = "Booking.BookingExpired",
  BookingUpdatedDepositedUNC = "Booking.BookingUpdatedDepositedUNC",
  BookingUpdatedPurchaseUNC = "Booking.BookingUpdatedPurchaseUNC",
  BookingWaitingForUpdatePurchaseUNC = "Booking.BookingWaitingForUpdatePurchaseUNC",
  BookingWaitingForUpdateDepositedUNC = "Booking.BookingWaitingForUpdateDepositedUNC",
  BookingCancelRequestHasBeenRejected = "Booking.BookingCancelRequestHasBeenRejected",
  BookingRequestToSubmitDepositSlip = "Booking.BookingRequestToSubmitDepositSlip",
  BookingRequestToUpdateDepositSlip = "Booking.BookingRequestToUpdateDepositSlip",
  BookingDepositSlipWasExpired = "Booking.BookingDepositSlipWasExpired",
  BookingDepositedLeaseAgreement = "BookingPrintingTemplate.BookingDepositedLeaseAgreement",
  BookingDepositedTicket = "BookingPrintingTemplate.BookingDepositedTicket",
  BookingUpdatedDepositSlip = "Booking.BookingUpdatedDepositSlip",

  BookingReminderApprovePurchaseUNC = "Booking.BookingReminderApprovePurchaseUNC",
  BookingReminderApproveDepositedUNC = "Booking.BookingReminderApproveDepositedUNC",
  BookingReminderApproveDepositSlip = "Booking.BookingReminderApproveDepositSlip",
  BookingAgreedExtendDepositSlip = "Booking.BookingAgreedExtendDepositSlip", // Thời gian cập nhật phiếu cọc đã được gia hạn
  BookingDelayedUpdateDepositSlip = "Booking.BookingDelayedUpdateDepositSlip", // Đặt chỗ trễ thời gian cập nhật phiếu cọc

  // CART
  CartEmailNotification = "Cart.CartEmailNotification",
  CartSmsNotification = "Cart.CartSmsNotification",

  // CUSTOM - CUSTOMER
  NewCustomerCreation = "Customer.NewCustomerCreation",
  CustomerUpdated = "Customer.CustomerUpdated",

  // // CUSTOM - BOOKING
  // BookingCancelRequestApproved = "Booking.CancelRequestApproved",
  // BookingUpdated = "Booking.ReservationUpdated",
  // BookingCreated = "Booking.NewCreated",
  // BookingRejectedByDeveloper = "Booking.RejectedByDeveloper",
  // BookingConfirmed = "Booking.Confirmed",
  // BookingCancelledByAgency = "Booking.CancelledByAgency",
  // BookingCancellationRequested = "Booking.CancellationRequested",

  // CUSTOM - UNIT
  UnitDeposited = "Unit.HasDeposited",
  UnitPricingApproval = "Unit.PricingAppoval",
  UnitHasBookApproved = "Unit.HasBookApproved",

  // CUSTOM - AGENCY
  NewAgencyRegistered = "AgencyMaster.NewAgencyRegistered",

  // CUSTOM - CART
  CartCreated = "Cart.CartCreated",
  CartProductAdded = "CartProduct.ProductAdded",
  CartProductRemoved = "CartProduct.ProductRemoved",

  // CUSTOM - BOOKING INVITATION
  BookingInvitationSent = "BookingInvitation.InvitationSent",
  BookingInvitationAccepted = "BookingInvitation.InvitationAccepted",

  // CUSTOM - INQUIRY
  InquirySubmitted = "Inquiry.InquirySubmitted",
  InquiryResponded = "Inquiry.InquiryResponded",

  // CUSTOM - EMPLOYEE
  EmployeeCreated = "Employee.EmployeeCreated",
  EmployeeUpdated = "Employee.EmployeeUpdated",

  // CUSTOM - CONTRACT
  ContractDACancel = "Contract.DACancel",
  ContractDA2SPA = "Contract.DA2SPA",
  ContractDA2LTL = "Contract.DA2LTL",
  ContractDATransfer = "Contract.DATransfer",
  ContractSPACancel = "Contract.SPACancel",
  ContractSPATransfer = "Contract.SPATransfer",
  ContractLTLCancel = "Contract.LTLCancel",
  ContractLTLTransfer = "Contract.LTLTransfer",
  ContractLTL2SPA = "Contract.LTL2SPA",
  ContractPrintContract = "Contract.PrintContract",

  // FEE NOTIFICATION
  FeeNotificationPaymentNotice = "FeeNotification.PaymentNotice",
  FeeNotificationReminder = "FeeNotification.Reminder",
  FeeNotificationThankYouLetter = "FeeNotification.ThankYouLetter",
  // HANDOVER PLAN
  HandoverPlanInvitation = "HandoverPlan.Invitation",
}

interface Option {
  id?: any
  value: any
  label: any
}

export function getNotificationTemplateOptions(): Option[] {
  return Object.keys(NotificationTemplateEnum).map((key) => ({
    id: NotificationTemplateEnum[key as keyof typeof NotificationTemplateEnum],
    value:
      NotificationTemplateEnum[key as keyof typeof NotificationTemplateEnum],
    label: L(
      `NOTIFICATION_TEMPLATE_${
        NotificationTemplateEnum[key as keyof typeof NotificationTemplateEnum]
      }`
    ),
  }))
}

// Grouped options for better organization
export function getNotificationTemplateGroupedOptions(
  moduleId?: ModuleEnum | ModuleTemplateEmailEnum | ModuleTemplatePrintEnum
): Option[] {
  const allOptions = getNotificationTemplateOptions()

  // Nếu không truyền moduleId, trả về tất cả options
  if (!moduleId) {
    return []
  }

  // Mapping moduleId với prefix của notification template
  const moduleMap: { [key in any]: string[] } = {
    [ModuleEnum.CUSTOMER]: ["Customer."],
    [ModuleEnum.BOOKING]: ["Booking."],
    [ModuleTemplateEmailEnum.BOOKING_EMAIL]: ["Booking."],

    [ModuleTemplatePrintEnum.BOOKING_PRINTING_TEMPLATE]: [
      "BookingPrintingTemplate.",
    ],
    [ModuleEnum.UNIT]: ["Unit."],
    [ModuleEnum.AGENCYMASTER]: ["AgencyMaster."],
    [ModuleEnum.CART]: ["Cart."],
    [ModuleEnum.BOOKING_INVITATION]: ["BookingInvitation."],
    [ModuleEnum.INQUIRY]: ["Inquiry."],
    [ModuleEnum.CART_PRODUCT]: ["CartProduct."],
    [ModuleEnum.EMPLOYEE]: ["Employee."],
    [ModuleEnum.CONTRACT]: ["Contract."],
    [ModuleEnum.FEE_NOTIFICATION]: ["FeeNotification."],
    [ModuleEnum.HANDOVER_PLAN]: ["HandoverPlan."],
    [ModuleEnum.FEEDBACK]: ["Feedback."],
  }

  const prefixes = moduleMap[moduleId] || []

  return allOptions.filter((option) =>
    prefixes.some((prefix) => option.value.startsWith(prefix))
  )
}
