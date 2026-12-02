import { Provider } from "mobx-react"
import * as ReactDOM from "react-dom/client" // Import from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App"
import initializeStores from "./stores/storeInitializer"
import Utils from "./utils/utils"
// import registerServiceWorker from "./registerServiceWorker"
import { ErrorBoundary } from "@components/ErrorBoundary"
import appDataService from "@services/appDataService"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ConfigProvider, ThemeConfig } from "antd"
import dayjs from "dayjs"
import localeData from "dayjs/plugin/localeData"
import updateLocale from "dayjs/plugin/updateLocale"
import "./index.css"
import "./styles/app.less"
import "./styles/custom-ant.less"
import "./styles/custom-bootstrap.less"

// Cấu hình dayjs
dayjs.extend(updateLocale)
dayjs.extend(localeData)
dayjs.updateLocale("en", {
  weekStart: 1, // Thứ 2 = 1, Chủ nhật = 0
})
const isMobile = window.innerWidth <= 768

const theme: ThemeConfig = {
  token: {
    colorPrimary: "#961212",
    colorLink: "#961212",
    // fontFamily: "'Inter', sans-serif",
    ...(isMobile && {
      fontSize: 16,
      fontSizeSM: 16,
      fontSizeLG: 16,
    }),
  },
  components: {
    ...(isMobile && {
      Input: {
        fontSize: 16,
        fontSizeSM: 16,
        fontSizeLG: 16,
      },
      Select: {
        fontSize: 16,
        fontSizeSM: 16,
        fontSizeLG: 16,
        optionFontSize: 16,
      },
      InputNumber: {
        fontSize: 16,
        fontSizeSM: 16,
        fontSizeLG: 16,
      },
      DatePicker: {
        fontSize: 16,
        fontSizeSM: 16,
        fontSizeLG: 16,
      },
      TimePicker: {
        fontSize: 16,
        fontSizeSM: 16,
        fontSizeLG: 16,
      },
      TextArea: {
        fontSize: 16,
        fontSizeSM: 16,
        fontSizeLG: 16,
      },
    }),
  },
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      retry: 1,
      refetchOnReconnect: false,
      staleTime: 0,
      gcTime: 0,
    },
  },
})

Utils.setLocalization()
appDataService.getAppConfiguration().then(async () => {
  const stores = initializeStores()
  const root = ReactDOM.createRoot(
    document.getElementById("root") as HTMLElement
  )
  root.render(
    <Provider {...stores}>
      <ConfigProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
          </BrowserRouter>
        </QueryClientProvider>
      </ConfigProvider>
    </Provider>
  )

  // registerServiceWorker()
})
