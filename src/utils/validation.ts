import { emailRegex, phoneRegex, websiteRegex } from "@lib/appconst"
import { L } from "@lib/abpUtility"
import {
  checkArrayEmail,
  checkArrayPhone,
  checkMultiLanguageMaxLength,
  checkMultiLanguageRequired,
  checkPasswordRetype,
  checkAddress,
  checkAddressStrict,
} from "@lib/validation"

const rules = {
  required: [{ required: true }],
  unRequired: [{ required: false }],
  normalText: [{ max: 250 }],
  normalTextX2: [{ max: 500 }],
  sortText: [{ max: 50 }],
  noteText: [{ max: 1024 }],
  longText: [{ max: 2000 }],
  maxNumber: [
    {
      pattern: /^\d{1,12}(\.\d*)?$/,
      message: L("MAX_12_DIGITS_VALIDATE"),
    },
  ],

  passCheck: [
    {
      pattern:
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>/?]).{8,}$/,
      message: L("NOTE_REQUIRED_PASSWORD"),
    },
  ],
  emailAddress: [{ pattern: emailRegex }, { max: 250 }],
  phoneNumber: [
    { max: 10 },
    { min: 10 },
    {
      pattern: phoneRegex,
      message: L("FORMAT_PHONE_NUMBER_VALIDATE"),
    },
  ],

  multilanguageRequired: [
    {
      required: true,
      validator: (rule, value) => checkMultiLanguageRequired(rule, value),
    },
    {
      max: 250,
      validator: (rule, value) => checkMultiLanguageMaxLength(rule, value),
    },
  ],

  arrayPhone: [
    { type: "array" as const },
    {
      pattern: phoneRegex,
      validator: (rule, value) => checkArrayPhone(rule, value, "PHONE", true),
      message: L("FORMAT_PHONE_NUMBER_VALIDATE"),
    },
  ],
  arrayEmail: [
    { type: "array" as const },
    {
      pattern: emailRegex,
      validator: (rule, value) => checkArrayEmail(rule, value, "EMAIL", true),
    },
  ],
  arrayEmailRequired: [
    { type: "array" as const },
    {
      pattern: emailRegex,
      validator: (rule, value) => checkArrayEmail(rule, value, "EMAIL", false),
    },
  ],
  displayName: [{ min: 6 }, { max: 250 }],

  userName: [{ min: 1 }, { max: 250 }],
  password: [{ required: true }, { min: 6 }, { max: 255 }],
  passwordRetype: [{ required: true }, { max: 255 }, checkPasswordRetype],

  resetCode: [{ required: true }, { max: 50 }],
  percent: [
    {
      pattern: /^(?:100(?:\.00?)?|\d?\d(?:\.\d\d?)?)$/,
      message: L("MAX_VALUE_{0}", 100),
    },
  ],


  website: [
    { max: 100 },
    {
      required: true,
      pattern: websiteRegex,
      message: L("FORMAT_WEBSITE_VALIDATE"),
    },
  ],

  address: [
    {
      required: true,
      validator: (rule, value) => checkAddress(rule, value),
    },
  ],

  addressOptional: [
    {
      required: false,
      validator: (rule, value) => {
        // Nếu có giá trị thì validate, nếu không thì bỏ qua
        if (value && (value.address || value.countryId || value.provinceId)) {
          return checkAddress(rule, value)
        }
        return Promise.resolve()
      },
    },
  ],

  addressStrict: [
    {
      required: true,
      validator: (rule, value) => checkAddressStrict(rule, value),
    },
  ],

  numberGreaterThan30: [
    {
      validator: (_, value) => {
        if (value !== undefined && value !== null && value < 30) {
          return Promise.reject(new Error(L("VALUE_MUST_BE_GREATER_THAN_30")))
        }
        return Promise.resolve()
      },
    },
  ],
}

export default rules
