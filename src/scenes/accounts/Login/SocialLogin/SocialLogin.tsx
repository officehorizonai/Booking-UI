import { userLayout } from "@components/Layout/Router/router.config"
import { L } from "@lib/abpUtility"
import { firebaseConfig } from "@lib/appconst"
import AuthenticationStore from "@stores/authenticationStore"
import { Button } from "antd"
import { getApps, initializeApp } from "firebase/app"
import {
  GoogleAuthProvider,
  OAuthProvider,
  getAuth,
  signInWithPopup,
} from "firebase/auth"
import { useLocation, useNavigate } from "react-router-dom"

interface Props {
  loginMethodsAllow: {
    allowSelfRegistration: boolean
    isAppleAuthenticatorEnabled: boolean
    isEmailProviderEnabled: boolean
    isGoogleAuthenticatorEnabled: boolean
    isMicrosoftAuthenticatorEnabled: boolean
    isSmsProviderEnabled: boolean
    useCaptchaOnRegistration: boolean
  }
  authenticationStore?: AuthenticationStore
}

/**
 * SAFE Firebase init
 * - Không config → return null
 * - Tránh init nhiều lần
 */
function safeInitFirebase() {
  if (!firebaseConfig?.apiKey) {
    console.warn("Firebase config missing → skip firebase init")
    return null
  }

  try {
    const app =
      getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig)

    const auth = getAuth(app)
    auth.languageCode = "vi"
    return auth
  } catch (e) {
    console.error("Firebase init failed", e)
    return null
  }
}

const SocialLogin = (props: Props) => {
  const navigate = useNavigate()
  const location: any = useLocation()

  const handleLogin = async (body: any) => {
    const checkFirst = await props.authenticationStore!.checkSocial(body)

    if (checkFirst.state === 1) {
      await props.authenticationStore!.loginSocial(body)

      if (location?.state?.from?.pathname === "/logout") {
        window.location.href = "/"
        return
      }

      window.location =
        location.state && location.state.from.pathname !== "/"
          ? location.state.from.pathname
          : "/"
    } else if (checkFirst.state === 3) {
      navigate(userLayout.registerPhoneForSocial.path)
    }
  }

  const handleSignInWithGoogle = async () => {
    const auth = safeInitFirebase()
    if (!auth) return

    const googleProvider = new GoogleAuthProvider()

    try {
      const result: any = await signInWithPopup(auth, googleProvider)

      const credential = GoogleAuthProvider.credentialFromResult(result)

      const body = {
        authProvider: result.providerId,
        providerKey: result.user.uid,
        providerAccessCode: credential?.accessToken,
      }

      await handleLogin(body)
    } catch (error) {
      console.error("Google login failed", error)
    }
  }

  const handleAppleLogin = async () => {
    const auth = safeInitFirebase()
    if (!auth) return

    const appleProvider = new OAuthProvider("apple.com")
    appleProvider.addScope("email")
    appleProvider.addScope("name")

    try {
      const result: any = await signInWithPopup(auth, appleProvider)

      const credential = OAuthProvider.credentialFromResult(result)

      const body = {
        authProvider: result.providerId,
        providerKey: result.user.uid,
        providerAccessCode: credential?.accessToken,
      }

      await handleLogin(body)
    } catch (error) {
      console.error("Apple login failed", error)
    }
  }

  const handleMicrosoftLogin = async () => {
    const auth = safeInitFirebase()
    if (!auth) return

    const microsoftProvider = new OAuthProvider("microsoft.com")
    microsoftProvider.addScope("mail.read")
    microsoftProvider.addScope("calendars.read")

    try {
      const result: any = await signInWithPopup(auth, microsoftProvider)

      const credential = OAuthProvider.credentialFromResult(result)

      const body = {
        authProvider: result.providerId,
        providerKey: result.user.uid,
        providerAccessCode: credential?.accessToken,
      }

      await handleLogin(body)
    } catch (error) {
      console.error("Microsoft login failed", error)
    }
  }

  const GoogleIcon = (
    <img
      src="/assets/icons/GoogleIcon.svg"
      height="20"
      className="mx-3"
      alt="Google"
    />
  )

  const AppleIcon = (
    <img
      src="/assets/icons/AppleIcon.svg"
      height="20"
      className="mx-3"
      alt="Apple"
    />
  )

  const MicrosoftIcon = (
    <img
      src="/assets/icons/MicrosoftIcon.svg"
      height="20"
      className="mx-3"
      alt="Microsoft"
    />
  )

  const notAllowSocialLogin = [
    props.loginMethodsAllow.isAppleAuthenticatorEnabled,
    props.loginMethodsAllow.isGoogleAuthenticatorEnabled,
    props.loginMethodsAllow.isMicrosoftAuthenticatorEnabled,
  ].every((method) => method === false)

  return (
    <div className="text-center w-100">
      {props.loginMethodsAllow.isAppleAuthenticatorEnabled && (
        <div className="d-inline-block w-100 mx-1">
          <Button
            shape="round"
            icon={AppleIcon}
            className="w-100 my-1 text-left"
            onClick={handleAppleLogin}
          >
            {L("CONTINUE_WITH_APPLE")}
          </Button>
        </div>
      )}

      {props.loginMethodsAllow.isGoogleAuthenticatorEnabled && (
        <div className="d-inline-block w-100 mx-1">
          <Button
            shape="round"
            icon={GoogleIcon}
            className="w-100 my-1 text-left"
            onClick={handleSignInWithGoogle}
          >
            {L("CONTINUE_WITH_GOOGLE")}
          </Button>
        </div>
      )}

      {props.loginMethodsAllow.isMicrosoftAuthenticatorEnabled && (
        <div className="d-inline-block w-100 mx-1">
          <Button
            shape="round"
            icon={MicrosoftIcon}
            className="w-100 my-1 text-left"
            onClick={handleMicrosoftLogin}
          >
            {L("CONTINUE_WITH_MICROSOFT")}
          </Button>
        </div>
      )}

      {!notAllowSocialLogin && <div className="w-100 border my-3" />}
    </div>
  )
}

export default SocialLogin
