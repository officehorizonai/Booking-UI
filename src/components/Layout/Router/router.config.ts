import LoadableComponent from "../../Loadable"

import {
  CommentOutlined,
  CompassOutlined,
  EditOutlined,
  ExceptionOutlined,
  FileSyncOutlined,
  FolderOpenOutlined,
  HomeOutlined,
  InsertRowBelowOutlined,
  LayoutOutlined,
  LogoutOutlined,
  PieChartOutlined,
  RadarChartOutlined,
  SearchOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  SmileOutlined,
  StarOutlined,
  TagsOutlined,
  ToolOutlined,
  UserOutlined,
} from "@ant-design/icons"
import { ReactComponent as Bell } from "@assets/icons/Bell.svg"
import { ReactComponent as Cannon } from "@assets/icons/Cannon.svg"
import { ReactComponent as Contract } from "@assets/icons/Contract.svg"
import { ReactComponent as HandSpeaker } from "@assets/icons/HandSpeaker.svg"
// import { ReactComponent as Headphone } from "@assets/icons/Headphone.svg" KIET BA KÊU ẨN VS NL DO CHƯA DÙNG ĐẾN
import { ReactComponent as BudgetIcon } from "@assets/icons/Budget.svg"
import { ReactComponent as CurrencyDollar } from "@assets/icons/CurrencyDollar.svg"
import { ReactComponent as Key } from "@assets/icons/Key.svg"
import { ReactComponent as MasterData } from "@assets/icons/MasterData.svg"
import { ReactComponent as Notebook } from "@assets/icons/Notebook.svg"
import { ReactComponent as Stack } from "@assets/icons/Stack.svg"
import { ReactComponent as UsersThree } from "@assets/icons/UsersThree.svg"
import { ReactComponent as UsersTwo } from "@assets/icons/UsersTwo.svg"
import { ReactComponent as hexagonal } from "@assets/icons/hexagonal.svg"



import { appPermissions } from "@lib/appconst"
const hostname = window.location.origin


export const layoutRouter: any = {
  userLayout: LoadableComponent(() => import("../UserLayout")),
  appLayout: LoadableComponent(() => import("../AppLayout")),
  publicLayout: LoadableComponent(() => import("../PublicLayout")),
}

export const publicLayout: any = {
  termAndCondition: {
    path: "/public/terms-and-conditions",
    title: "TERM_CONDITIONS",
    component: LoadableComponent(
      () => import("../../../scenes/public/term-condition")
    ),
  },
  proposalPublic: {
    path: "/public/proposal/:id",
    title: "PROPOSAL",
    component: LoadableComponent(
      () =>
        import("../../../scenes/proposal/public/proposalPublic/proposalPublic")
    ),
  },
}

export const userLayout: any = {
  accountLogin: {
    path: "/account/login",
    title: "LogIn",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/Login")
    ),
  },
  accountLoginVerify: {
    path: "/account/login-verify",
    title: "LogIn",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/Login")
    ),
  },
  forgotPassword: {
    path: "/account/forgot-password",
    title: "FORGOT_PASSWORD",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/ForgotPassword")
    ),
  },
  resetPassword: {
    path: "/account/reset-password",
    title: "RESET_PASSWORD",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/ForgotPassword")
    ),
  },
  register: {
    path: "/account/register",
    title: "REGISTER_ACCOUNT",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/Register")
    ),
  },
  registerByOTP: {
    path: "/account/register-by-otp",
    title: "REGISTER_ACCOUNT_BY_OTP",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/Register/SMSRegisterAccount")
    ),
  },
  registerPhoneForSocial: {
    path: "/account/register-phone-for-social",
    title: "REGISTER_PHONE",
    component: LoadableComponent(
      () => import("../../../scenes/accounts/Register/RegisterPhoneForSocial")
    ),
  },
}

export const portalLayouts: any =
  hostname === process.env.REACT_APP_EVENT_URL
    ? {
      // SALE EVENT WITH OTHER HOST NAME
      eventProgess: {
        path: "/event/progess",
        name: "EVENT_PROCESS",
        title: "EVENT_PROCESS",
        icon: SettingOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/customerManagement")
        ),
      },
      eventDrawLots: {
        path: "/event/draw-lots",
        name: "DRAW_LOTS",
        title: "DRAW_LOTS",
        icon: SettingOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/customerManagement")
        ),
      },
      pickUnits: {
        path: "/event/pick-units",
        name: "PICK_UNITS",
        title: "PICK_UNITS",
        icon: SettingOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/customerManagement")
        ),
      },
      stackingLand: {
        path: "/event/stacking-land",
        name: "STACKING_LAND",
        title: "STACKING_LAND",
        icon: SettingOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/customerManagement")
        ),
      },
    }
    : {
      welcome: {
        path: "/",
        title: "welcome",
        name: "welcome",

        component: LoadableComponent(
          () => import("../../../scenes/common/Welcome")
        ),
      },

      // Portal
      accountLogout: {
        path: "/logout",
        permission: "",
        title: "Logout",
        name: "LOGOUT",
        icon: LogoutOutlined,
        component: LoadableComponent(() => import("../../Logout")),
      },
      accountConfigMyProfile: {
        path: "/account-config/my-profile",
        permission: "",
        title: "My Profile",
        name: "MY_PROFILE",
        // icon: LogoutOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/accounts/")
        ),
      },
      accountConfigChangePassword: {
        path: "/account-config/change-password",
        permission: "",
        title: "Change Password",
        name: "CHANGE_PASSWORD",
        // icon: LogoutOutlined,
        component: LoadableComponent(
          () =>
            import("../../../scenes/accounts/AccountConfig/ChangePassword")
        ),
      },

      exception: {
        path: "/exception",
        permission: "",
        title: "exception",
        name: "EXCEPTION",
        icon: ExceptionOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/common/Exception")
        ),
      },

      notification: {
        path: "/user-notification",
        name: "USER_NOTIFICATION",
        permission: "",
        title: "User Notification",
        icon: RadarChartOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/common/Notification")
        ),
      },
      termCondition: {
        path: "/term-condition-form",
        name: "TERM_CONDITION_SETTING",
        permission: "",
        title: "TEM_CONDITION_SETTING",
        icon: RadarChartOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/administrator/TermConditionForm")
        ),
      },

      // Admin
      adminUser: {
        path: "/users",
        permission: appPermissions.staff.page,
        title: "Users",
        name: "ADMINISTRATION_USER",
        icon: UserOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/administrator/Users")
        ),
      },
      adminRole: {
        path: "/roles",
        permission: appPermissions.roles.page,
        title: "Roles",
        name: "ADMINISTRATION_ROLE",
        icon: TagsOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/administrator/Roles")
        ),
      },
      adminOrganizationUnit: {
        path: "/organization-unit",
        permission: appPermissions.roles.page,
        title: "OrganizationUnit",
        name: "ORGANIZATION_UNIT",
        icon: FolderOpenOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/administrator/OrganizationUnit")
        ),
      },

      settings: {
        path: "/settings",
        name: "SETTINGS",
        title: "SETTINGS",
        permission: appPermissions.setting.page,
        icon: ToolOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/settingsManagement/index")
        ),
      },
      mailSyncManager: {
        path: "/mail-sync-manager",
        name: "MAIL_SYNC_MANAGER",
        title: "MAIL_SYNC_MANAGER",
        permission: appPermissions.viewEmailSentLog.ViewEmailSentLog,
        icon: FileSyncOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/mailSyncManager")
        ),
      },
      managerSync: {
        path: "/manager-sync",
        name: "MANAGER_SYNC",
        title: "MANAGER_SYNC",
        permission: appPermissions.setting.page,
        icon: FileSyncOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/managerSync")
        ),
      },
      // SKL
      // sales
      report: {
        path: "/report",
        name: "Báo cáo",
        title: "report",
        permission: appPermissions.report.report,
        icon: PieChartOutlined,
        component: LoadableComponent(() => import("../../../scenes/reports")),
      },
      potentialCustomers: {
        path: "/potential-customers",
        name: "KH tiềm năng",
        title: "potentialCustomers",
        permission: appPermissions.report.report,
        icon: UsersThree,
        component: LoadableComponent(
          () => import("../../../scenes/customerManagement")
        ),
      },
      existingCustomers: {
        path: "/existing-customers",
        name: "KH hiện hữu",
        title: "existingCustomers",
        permission: appPermissions.customer.page,
        icon: SmileOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/customerManagement")
        ),
      },
      opportunity: {
        path: "/opportunity",
        name: "Cơ hội",
        permission: appPermissions.inquiry.page,
        title: "opportunity",
        icon: SearchOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/inquiryManagement")
        ),
      },
      productManagement: {
        path: "/product",
        name: "Sản phẩm",
        permission: appPermissions.unit.page,

        icon: Stack,
        component: LoadableComponent(
          () => import("../../../scenes/productManagement")
        ),
      },
      salePolicy: {
        path: "/sale-policy",
        name: "Chính sách BH",
        title: "salePolicy",
        permission: appPermissions.salesPolicy.page,
        icon: Notebook,
        component: LoadableComponent(
          () => import("../../../scenes/salePolicyManagement")
        ),
      },

      requestPriceAndSalePolicy: {
        path: "/request-price-&-sale-policy",
        name: "Duyệt giá và CSBH",
        title: "requestPrice&SalePolicy",
        permission: appPermissions.pricingApproval.page,
        icon: Notebook,
        component: LoadableComponent(
          () => import("../../../scenes/requestPriceAndSalePolicy")
        ),
      },
      reservation: {
        path: "/booking",
        name: "Đặt chỗ",
        title: "booking",
        permission: appPermissions.booking.page,
        icon: Bell,
        component: LoadableComponent(
          () => import("../../../scenes/bookingManagement")
        ),
      },
      saleEvent: {
        path: "/sale-event",
        name: "Sự kiện mở bán",
        title: "SaleEvent",
        permission: appPermissions.salesEvent.page,
        icon: Cannon,
        component: LoadableComponent(
          () => import("../../../scenes/saleEventManagement")
        ),
      },
      contract: {
        path: "/contract",
        name: "Hợp đồng",
        title: "contract",
        permission: appPermissions.contract.page,
        icon: Contract,
        component: LoadableComponent(
          () => import("../../../scenes/contractManagement")
        ),
      },
      commissionPolicy: {
        path: "/commision-policy",
        name: "Chính sách hoa hồng",
        title: "comminsionPolicy",
        permissions: [
          appPermissions.commission.page,
          appPermissions.commissionRequest.page,
        ],
        icon: CurrencyDollar,
        component: LoadableComponent(
          () => import("../../../scenes/commisionPolicyManagement")
        ),
      },

      budgetDashboard: {
        path: "/budget-dashboard",
        name: "BUDGET_DASHBOARD",
        title: "budgetDashboard",
        permissions: [
          appPermissions.budgetDashboard.page,
          appPermissions.budgetReport.page,
        ],
        icon: PieChartOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/budget/budgetDashboard")
        ),
      },

      budgetTownship: {
        path: "/budget-township",
        name: "BUDGET_TOWNSHIP",
        title: "budgetTownship",
        permission: appPermissions.budgetTownship.page,
        icon: BudgetIcon,
        component: LoadableComponent(
          () => import("../../../scenes/budget/budgetTownship")
        ),
      },
      budgetPhase: {
        path: "/budget-phase",
        name: "BUDGET_PHASE",
        title: "budgetPhase",
        permission: appPermissions.budgetPhase.page,
        icon: LayoutOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/budget/budgetPhase")
        ),
      },
      budgetAdjustments: {
        path: "/budget-adjustments",
        name: 'BUDGET_ADJUSTMENTS',
        title: "budgetAdjustments",
        permission: appPermissions.budgetAdjustment.page,
        icon: EditOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/budget/budgetAdjustments")
        ),
      },
      budgetAllocation: {
        path: "/budget-allocation",
        name: 'BUDGET_ALLOCATION',
        title: "budgetAllocation",
        permission: appPermissions.budgetAllocation.page,
        icon: hexagonal,
        component: LoadableComponent(
          () => import("../../../scenes/budget/budgetAllocation")
        ),
      },
      budgetPromotions: {
        path: "/budget-promotions",
        name: 'BUDGET_PROMOTIONS',
        title: "budgetPromotions",
        permission: appPermissions.budgetPromotion.page,
        icon: StarOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/budget/promotions")
        ),
      },
      budgetCommissions: {
        path: "/budget-commissions",
        name: 'BUDGET_COMMISSIONS',
        title: "budgetCommissions",
        permission: appPermissions.budgetCommission.page,
        icon: UsersTwo,
        component: LoadableComponent(
          () => import("../../../scenes/budget/commission")
        ),
      },
      floorAndStaff: {
        path: "/floor-and-staff",
        name: "Sàn & NVKD",
        title: "floorAndStaff",
        permission: appPermissions.agencyMaster.page,
        icon: UsersTwo,
        component: LoadableComponent(
          () => import("../../../scenes/floorStaff")
        ),
      },

      stackingPlan: {
        path: "/stacking-plan",
        name: "STACKING_PLAN",
        title: "stackingPlan",
        permission: appPermissions.masterData.project.stackingPlan,

        icon: CompassOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/stackingPlan")
        ),
      },
      // after sale
      notifications: {
        path: "/notifications",
        name: "Thông báo",
        title: "notifications",
        permission: appPermissions.feedback.page,

        icon: HandSpeaker,
        component: LoadableComponent(
          () => import("../../../scenes/notificationManagement")
        ),
      },
      houseOwnershipCertificate: {
        path: "/house-ownership-certificate",
        name: "Sổ hồng",
        title: "houseOwnershipCertificate",
        permission: appPermissions.pinkBook.page,
        icon: Notebook,
        component: LoadableComponent(
          () => import("../../../scenes/pinkBookManagement")
        ),
      },

      // Cart Management
      cartManagement: {
        path: "/cart-management",
        name: "Đợt mở bán",
        title: "cardManagement",
        permission: appPermissions.cart.page,
        icon: ShoppingCartOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/cartManagement")
        ),
      },

      // Feeback
      feedbacks: {
        path: "/feedbacks",
        name: "Phản hồi, góp ý",
        title: "feedbacks",
        permission: appPermissions.feedback.page,
        icon: CommentOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/feedbackManagement")
        ),
      },
      feedbackConfig: {
        path: "/feedback-config",
        name: "Cài đặt góp ý",
        title: "feedbackConfig",
        permission: appPermissions.feedback.page,
        icon: SettingOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/feedbackManagement/feedbackConfig")
        ),
      },
      handoverManagement: {
        path: "/handover-management",
        name: "Quản lý bàn giao",
        permission: appPermissions.handoverPlan.page,
        title: "handoverManagement",
        icon: Key,
        component: LoadableComponent(
          () => import("../../../scenes/handoverManagement")
        ),
      },
      // config
      masterData: {
        path: "/master-data",
        name: "MASTER_DATA",
        title: "masterData",
        permission: appPermissions.masterData.page,
        icon: MasterData,
        component: LoadableComponent(
          () => import("../../../scenes/master-data")
        ),
      },
      // Master Data

      project: {
        path: "/projects",
        name: "PROJECT",
        title: "project",
        permission: appPermissions.masterData.project.page,
        icon: InsertRowBelowOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/projects")
        ),
      },
      products: {
        path: "/products",
        name: "PRODUCTS",
        title: "products",
        permission: appPermissions.masterData.unitMasterData.page,
        icon: HomeOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/products")
        ),
      },
      administration: {
        path: "/system-settings",
        name: "SYSTEM_SETTINGS",
        title: "systemSettings",
        permission: appPermissions.masterData.page,
        // permission: appPermissions.system.page,
        icon: SettingOutlined,
        component: LoadableComponent(
          () => import("../../../scenes/systemSetting")
        ),
      },
    }

export const routers: any = {
  ...userLayout,
  ...portalLayouts,
}

export const appMenuGroups: any =
  hostname === process.env.REACT_APP_EVENT_URL
    ? [
      routers.eventProgess,
      routers.eventDrawLots,
      routers.pickUnits,
      routers.stackingLand,
    ]
    : [
      {
        name: "SALES",
        // type: "group",
        icon: ShoppingCartOutlined,
        permissions:
          [appPermissions.report.report,
          appPermissions.customer.page,
          appPermissions.cart.page,
          appPermissions.unit.page,
          appPermissions.salesEvent.page,
          appPermissions.salesPolicy.page,
          appPermissions.contact.page,
          appPermissions.agencyMaster.page,
          appPermissions.inquiry.page,
          appPermissions.commission.page,
          appPermissions.booking.page,
          appPermissions.masterData.project.page,
          appPermissions.masterData.project.stackingPlan,
          appPermissions.masterData.unitMasterData.page],
        children: [
          routers.report,
          routers.project,
          routers.products,
          routers.existingCustomers,
          // routers.potentialCustomers,
          // routers.opportunity,   KIET BA KÊU ẨN VS NL DO CHƯA DÙNG ĐẾN
          routers.cartManagement,
          // routers.productManagement,
          routers.stackingPlan,

          routers.salePolicy,
          // routers.requestPriceAndSalePolicy, KIET BA KÊU ẨN VS NL DO CHƯA DÙNG ĐẾN
          routers.reservation,
          routers.commissionPolicy,

          // routers.saleEvent,  KIET BA KÊU ẨN VS NL DO CHƯA DÙNG ĐẾN
          // routers.contract,   KIET BA KÊU ẨN VS NL DO CHƯA DÙNG ĐẾN
          routers.floorAndStaff,
          // routers.tradingFloor,
        ],
      },
      {
        name: "BUDGET_MANAGER",
        // type: "group",
        icon: SettingOutlined,
        permissions: [
          // appPermissions.commission.page,
          // appPermissions.commissionRequest.page,
        ],
        children: [routers.budgetDashboard, routers.budgetTownship, routers.budgetPhase, routers.budgetAdjustments, routers.budgetAllocation, routers.budgetPromotions, routers.budgetCommissions],
      },
      // { KIET BA KÊU ẨN VS NL DO CHƯA DÙNG ĐẾN
      //   name: "AFTER_SALES",
      //   // type: "group",
      //   icon: Headphone,
      //   permission: appPermissions.feedback.page,
      //   children: [
      //     routers.notifications,
      //     routers.houseOwnershipCertificate,
      //     {
      //       name: "Phản hồi",
      //       icon: Headphone,
      //       permission: appPermissions.feedback.page,
      //       children: [routers.feedbacks, routers.feedbackConfig],
      //     },

      //     ,
      //     routers.handoverManagement,
      //   ],
      // },
      {
        name: "CONFIG",
        // type: "group",
        icon: SettingOutlined,
        permissions:
          [appPermissions.masterData.page,
          appPermissions.system.page,
          appPermissions.setting.page],
        title: "CONFIG",
        children: [
          routers.masterData,

          // routers.administration,
          routers.managerSync,
          routers.mailSyncManager,
          routers.settings,
        ],
      },
    ]
