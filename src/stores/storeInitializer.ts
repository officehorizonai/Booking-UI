import AccountStore from "./accountStore"
import LanguageStore from "./administrator/languageStore"
import RoleStore from "./administrator/roleStore"
import TenantStore from "./administrator/tenantStore"
import UserStore from "./administrator/userStore"
import AuthenticationStore from "./authenticationStore"
import SessionStore from "./sessionStore"

import AnnouncementStore from "./communication/announcementStore"
import NewsCategoryStore from "./communication/newsCategoryStore"
import NewsStore from "./communication/newsStore"

import AuditLogStore from "./common/auditLogStore"
import CommentStore from "./common/commentStore"
import FileStore from "./common/fileStore"

import ReminderStore from "@stores/common/reminderStore"
import TermConditionStore from "./administrator/termConditionStore"
import NotificationTemplateStore from "./notificationTemplate/notificationTemplateStore"

import MasterDataStore from "@stores/master-data/masterDataStore"

import AppDataStore from "./appDataStore"

import CompanyStore from "./clientManagement/companyStore"
import ContactStore from "./clientManagement/contactStore"

import ActivityStore from "./activity/activityStore"
import CalendarStore from "./activity/calendarStore"
import CallStore from "./activity/callStore"
import DepositStore from "./activity/depositStore"
import MailStore from "./activity/mailStore"
import MeetingStore from "./activity/meetingStore"
import ProposalStore from "./activity/proposalStore"
import ReservationStore from "./activity/reservationStore"
import SiteVisitStore from "./activity/siteVisitStore"
import TaskStore from "./activity/taskStore"
import OpportunityStore from "./opportunity/opportunityStore"

import CampaignStore from "./campaign/campaignStore"
import TargetStore from "./campaign/targetStore"

// import OpportunityCommercialStore from "./opportunity/opportunityCommercialStore";
// import DealContractStore from "./dealContracts/dealContractStore";

import ListingStore from "./projects/listingStore"
import RequirementStore from "./projects/requirementStore"
import UnitStore from "./projects/unitStore"

import InquiryStore from "./communication/inquiryStore"

import AgencyMasterStore from "./agencyMaster/agencyMasterStore"
import ApprovalStore from "./approval/approvalStore"
import ApprovalProcessStore from "./approvalProcess/approvalProcessStore"
import BlockUserStore from "./blockUser/blockUserStore"
import BookingReservationStore from "./booking/bookingReservationStore"
import BookingStore from "./booking/bookingStore"
import BudgetStore from "./budget/budgetStore"
import BudgetAppStore from "./budgetAppStore"
import CartStore from "./cart/cartStore"
import CommissionWBSStore from "./commissionWBS/commissionWBSStore"
import ImportStore from "./common/importStore"
import ConfigurationPaymentStore from "./configurationPaymentStore/configurationPaymentStore"
import ContractEventStore from "./contract/contractEventStore"
import ContractStore from "./contract/contractStore"
import CustomerStore from "./customer/customerStore"
import DashboardStore from "./dashboardStore"
import FeeTypeStore from "./feeType/FeeTypeStore"
import FeedbackStore from "./feedback/feedbackStore"
import FilterStore from "./filter/filterStore"
import AllocatedCustomerStore from "./floorStaff/allocatedCustomerStore"
import BussinessTargetStore from "./floorStaff/bussinessTargetStore"
import FloorStaffStore from "./floorStaff/floorStaffStore"
import TradingFloorStore from "./floorStaff/tradingFloorStore"
import HandoverStore from "./handover/handoverStore"
import InvitationStore from "./invitationStore/invitationStore"
import LoanProgramStore from "./loanProgram/loanProgramStore"
import ManagerSyncStore from "./managerSync/managerSyncStore"
import CustomerSourceStore from "./master-data/customerSourceStore"
import PaymentMasterStore from "./master-data/paymentMasterStore"
import ProjectFacilityStore from "./master-data/projectFacilityStore"
import ProjectMasterStore from "./master-data/projectMasterStore"
import PropertyTypeStore from "./master-data/propertyTypeStore"
import TowerStore from "./master-data/towerStore"
import TownShipStore from "./master-data/townShipStore"
import UnitDesignStore from "./master-data/unitDesignStore"
import UnitFacilityStore from "./master-data/unitFacilityStore"
import UnitMasterStore from "./master-data/unitMasterStore"
import UnitTypeStore from "./master-data/unitTypeStore"
import ViewStore from "./master-data/viewStore"
import OpportunityCommercialStore from "./opportunity/opportunityCommercialStore"
import OrganizationUnitStore from "./organizationUnit/organizationUnitStore"
import PaymentScheduleStore from "./paymentSchedule/paymentScheduleStore"
import PhaseCodeStore from "./phaseCode/phaseCodeStore"
import PinkBookStore from "./pinkBook/pinkBookStore"
import PricingApprovalStore from "./pricingApproval/pricingApprovalStore"
import PromotionProgramStore from "./promotionProgram/promotionProgramStore"
import ReportStore from "./report/reportStore"
import SaleEventStore from "./saleEvent/saleEventStore"
import SalePolicyStore from "./salePolicy/salePolicyStore"
import SettingVatStore from "./settingVatStore"
import SystemConfigurationStore from "./system/SystemConfigurationStore"
import QuotationStore from "./quotation/quotationStore"
import WfConfigurationStore from "./workflow/wfConfigurationStore"
import WfCustomFieldStore from "./workflow/wfCustomFieldStore"
import WfPriorityStore from "./workflow/wfPriorityStore"
import WfRoleStore from "./workflow/wfRoleStore"
import WfStatusStore from "./workflow/wfStatusStore"
import WfTrackerStore from "./workflow/wfTrackerStore"
import WorkflowStore from "./workflow/workflowStore"

export default function initializeStores() {
  return {
    authenticationStore: new AuthenticationStore(),
    roleStore: new RoleStore(),
    tenantStore: new TenantStore(),
    userStore: new UserStore(),
    sessionStore: new SessionStore(),
    accountStore: new AccountStore(),
    languageStore: new LanguageStore(),
    appDataStore: new AppDataStore(),

    // News & Event
    newsStore: new NewsStore(),
    newsCategoryStore: new NewsCategoryStore(),
    announcementStore: new AnnouncementStore(),

    auditLogStore: new AuditLogStore(),
    fileStore: new FileStore(),
    commentStore: new CommentStore(),
    notificationTemplateStore: new NotificationTemplateStore(),
    termConditionStore: new TermConditionStore(),
    reminderStore: new ReminderStore(),

    masterDataStore: new MasterDataStore(),

    companyStore: new CompanyStore(),
    contactStore: new ContactStore(),

    opportunityStore: new OpportunityStore(),
    // opportunityCommercialStore: new OpportunityCommercialStore(),
    // dealContractStore: new DealContractStore(),

    activityStore: new ActivityStore(),
    taskStore: new TaskStore(),
    depositStore: new DepositStore(),
    proposalStore: new ProposalStore(),
    callStore: new CallStore(),
    mailStore: new MailStore(),
    reservationStore: new ReservationStore(),
    siteVisitStore: new SiteVisitStore(),

    meetingStore: new MeetingStore(),
    calendarStore: new CalendarStore(),

    targetStore: new TargetStore(),
    campaignStore: new CampaignStore(),

    requirementStore: new RequirementStore(),
    unitStore: new UnitStore(),
    listingStore: new ListingStore(),
    inquiryStore: new InquiryStore(),
    settingVatStore: new SettingVatStore(),
    budgetAppStore: new BudgetAppStore(),

    opportunityCommercialStore: new OpportunityCommercialStore(),
    organizationUnitStore: new OrganizationUnitStore(),
    dashboardStore: new DashboardStore(),
    reportStore: new ReportStore(),

    // Master store
    customerSourceStore: new CustomerSourceStore(),
    projectFacilityStore: new ProjectFacilityStore(),
    townShipStore: new TownShipStore(),
    unitDesignStore: new UnitDesignStore(),
    unitFacilityStore: new UnitFacilityStore(),
    unitTypeStore: new UnitTypeStore(),
    projectMasterStore: new ProjectMasterStore(),
    unitMasterStore: new UnitMasterStore(),
    towerStore: new TowerStore(),
    paymentMasterStore: new PaymentMasterStore(),
    propertyTypeStore: new PropertyTypeStore(),
    viewStore: new ViewStore(),

    // work flow
    wfStatusStore: new WfStatusStore(),
    wfRoleStore: new WfRoleStore(),
    wfPriorityStore: new WfPriorityStore(),
    wfTrackerStore: new WfTrackerStore(),
    wfCustomFieldStore: new WfCustomFieldStore(),
    wfConfigurationStore: new WfConfigurationStore(),
    workflowStore: new WorkflowStore(),

    //  CRM
    filterStore: new FilterStore(),
    feedbackStore: new FeedbackStore(),
    importStore: new ImportStore(),
    saleEventStore: new SaleEventStore(),
    pinkBookStore: new PinkBookStore(),
    contractStore: new ContractStore(),
    promotionProgramStore: new PromotionProgramStore(),
    salePolicyStore: new SalePolicyStore(),
    paymentScheduleStore: new PaymentScheduleStore(),

    approvalStore: new ApprovalStore(),
    cartStore: new CartStore(),
    customerStore: new CustomerStore(),
    bookingStore: new BookingStore(),
    bookingReservationStore: new BookingReservationStore(),
    handoverStore: new HandoverStore(),
    invitationStore: new InvitationStore(),
    pricingApprovalStore: new PricingApprovalStore(),
    contractEventStore: new ContractEventStore(),

    //Trading Floor
    agencyMasterStore: new AgencyMasterStore(),

    // Floor and Staff
    tradingFloorStore: new TradingFloorStore(),
    floorStaffStore: new FloorStaffStore(),
    bussinessTargetStore: new BussinessTargetStore(),
    allocatedCustomerStore: new AllocatedCustomerStore(),

    //Configuration Payment
    configurationPaymentStore: new ConfigurationPaymentStore(),

    //feeTypeStore
    feeTypeStore: new FeeTypeStore(),

    //PhaseCodeStore
    phaseCodeStore: new PhaseCodeStore(),

    //SystemConfigurationStore
    systemConfigurationStore: new SystemConfigurationStore(),

    //ApprovalProcessStore
    approvalProcessStore: new ApprovalProcessStore(),

    //LoanProgram Store
    loanProgramStore: new LoanProgramStore(),

    //BlockUserStore
    blockUserStore: new BlockUserStore(),

    managerSyncStore: new ManagerSyncStore(),
    commissionWBSStore: new CommissionWBSStore(),

    budgetStore: new BudgetStore(),

    quotationStore: new QuotationStore(),
  }
}
