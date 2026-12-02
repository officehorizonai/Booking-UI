#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'

command -v jq >/dev/null 2>&1 || { echo "jq is required but was not found in PATH"; exit 1; }


: "${SENDER_EMAIL:?}"
RECIPIENT_EMAIL="${RECIPIENT_EMAIL:-}"
RECIPIENT_EMAIL_ENV="${RECIPIENT_EMAIL_ENV:-}"
: "${STATUS:?}"
: "${ENV_NAME:?}"

: "${GITHUB_REPOSITORY:?}"
: "${GITHUB_REF_NAME:?}"
: "${GITHUB_ACTOR:?}"
: "${GITHUB_SHA:?}"
: "${GITHUB_SERVER_URL:?}"
: "${GITHUB_RUN_ID:?}"

WORKFLOW_TYPE="${WORKFLOW_TYPE:-DEPLOY}"
VERSION_TAG="${VERSION_TAG:-}"
PR_URL="${PR_URL:-}"

REPO="${GITHUB_REPOSITORY}"
BRANCH="${ACTUAL_BRANCH_NAME:-$GITHUB_REF_NAME}"
ACTOR="${GITHUB_ACTOR}"
COMMIT_SHA="${ACTUAL_COMMIT_SHA:-$GITHUB_SHA}"
HASH="$(printf '%s' "${COMMIT_SHA}" | cut -c1-7)"
TIME=$(TZ='Asia/Ho_Chi_Minh' date +"%Y-%m-%d %H:%M:%S (UTC+7)")
RUN_URL="${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}"
BUTTON_TEXT="View Workflow Details"

# For READY_TO_DEPLOY: link directly to CD Pipeline page instead of CI run
if [ "${STATUS}" == "READY_TO_DEPLOY" ]; then
  RUN_URL="${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/workflows/cd.yml"
  BUTTON_TEXT="Go to CD Pipeline (Deploy)"
fi

# For PR_OPENED: link to the pull request
if [ "${STATUS}" == "PR_OPENED" ]; then
  RUN_URL="${PR_URL}"
  BUTTON_TEXT="View Merge Request"
fi

VERSION_ROW=""
if [ -n "${VERSION_TAG}" ]; then
  VERSION_ROW="
    <tr>
      <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:14px;'>Version</td>
      <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#111827;font-size:15px;font-weight:600;'>
        <span style='background-color:#eff6ff;color:#1d4ed8;padding:4px 8px;border-radius:6px;font-family:monospace;'>${VERSION_TAG}</span>
      </td>
    </tr>"
fi

# 1. Resolve Colors and Icons based on Status
case "${STATUS}" in
  SUCCESS | ROLLBACK_SUCCESS)
    BG_COLOR="#ecfdf5"
    TITLE_COLOR="#059669"
    ICON="✅"
    DISPLAY_STATUS="SUCCESSFUL"
    ;;
  FAILED | ROLLBACK_FAILED)
    BG_COLOR="#fef2f2"
    TITLE_COLOR="#dc2626"
    ICON="❌"
    DISPLAY_STATUS="FAILED"
    ;;
  READY_TO_DEPLOY)
    BG_COLOR="#fffbeb"
    TITLE_COLOR="#d97706"
    ICON="⏳"
    DISPLAY_STATUS="READY TO DEPLOY"
    ;;
  PR_OPENED)
    BG_COLOR="#eff6ff"
    TITLE_COLOR="#1d4ed8"
    ICON="🛡️"
    DISPLAY_STATUS="NEW MR TO PRODUCTION"
    ;;
  CANCELLED)
    BG_COLOR="#f3f4f6"
    TITLE_COLOR="#4b5563"
    ICON="⏹️"
    DISPLAY_STATUS="CANCELLED"
    ;;
  *)
    BG_COLOR="#f9fafb"
    TITLE_COLOR="#111827"
    ICON="ℹ️"
    DISPLAY_STATUS="${STATUS}"
    ;;
esac

# 2. Resolve Action Title
ACTION_TITLE="DEPLOYMENT"
if [[ "${WORKFLOW_TYPE}" == "ROLLBACK" || "${STATUS}" == ROLLBACK* ]]; then
  ACTION_TITLE="ROLLBACK"
elif [[ "${WORKFLOW_TYPE}" == "BUILD" ]]; then
  ACTION_TITLE="BUILD"
fi

# Compute full title
if [ "${STATUS}" == "PR_OPENED" ]; then
  FULL_TITLE="New MR to Production Branch"
else
  FULL_TITLE="${ACTION_TITLE} ${DISPLAY_STATUS}"
fi

BODY_HTML="
<div style='font-family:-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;background-color:#f3f4f6;padding:40px 20px;margin:0;'>
  <div style='max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);text-align:left;'>
    <!-- Status Header -->
    <div style='background-color:${BG_COLOR};padding:35px 30px;text-align:center;border-bottom:1px solid #e5e7eb;'>
      <span style='font-size:56px;display:block;margin-bottom:15px;'>${ICON}</span>
      <h1 style='margin:0;font-size:26px;color:${TITLE_COLOR};font-weight:800;letter-spacing:0.5px;'>${FULL_TITLE}</h1>
      <p style='margin:10px 0 0 0;color:#4b5563;font-size:16px;'>Environment: <strong style='color:#111827;background-color:rgba(255,255,255,0.5);padding:4px 10px;border-radius:20px;'>${ENV_NAME}</strong></p>
    </div>

    <!-- Details Table -->
    <div style='padding:35px 30px;'>
      <table style='width:100%;border-collapse:collapse;'>
        <tr>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:14px;width:35%;'>Repository</td>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#111827;font-size:15px;font-weight:600;'>${REPO}</td>
        </tr>
        <tr>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:14px;'>Branch</td>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#111827;font-size:15px;font-weight:600;'>
            <span style='background-color:#eff6ff;color:#1d4ed8;padding:4px 8px;border-radius:6px;font-family:monospace;'>${BRANCH}</span>
          </td>
        </tr>
        ${VERSION_ROW}
        <tr>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:14px;'>Commit</td>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#111827;font-size:15px;font-weight:600;'>
            <a href='https://github.com/${REPO}/commit/${COMMIT_SHA}' style='color:#3b82f6;text-decoration:none;display:inline-block;background-color:#f3f4f6;padding:4px 8px;border-radius:6px;font-family:monospace;'>${HASH}</a>
          </td>
        </tr>
        <tr>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:14px;'>Triggered By</td>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#111827;font-size:15px;font-weight:600;'>${ACTOR}</td>
        </tr>
        <tr>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:14px;'>Time</td>
          <td style='padding:16px 0;border-bottom:1px solid #f3f4f6;color:#111827;font-size:15px;font-weight:600;'>${TIME}</td>
        </tr>
      </table>

      <!-- Workflow Button -->
      <div style='text-align:center;margin:30px 0 10px 0;'>
        <a href='${RUN_URL}' style='background-color:${TITLE_COLOR};color:#ffffff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:16px;display:inline-block;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);'>${BUTTON_TEXT}</a>
      </div>

      <!-- Automated Message -->
      <div style='margin-top:20px;padding:20px;background-color:#f8fafc;border-radius:10px;'>
        <p style='margin:0;color:#374151;font-size:14px;line-height:1.6;'>This is an automated CI/CD notification from GitHub Actions.</p>
      </div>
    </div>

    <!-- Footer -->
    <div style='background-color:#f9fafb;padding:20px 30px;text-align:center;border-top:1px solid #e5e7eb;'>
      <p style='margin:0;color:#9ca3af;font-size:12px;'>Enterprise Delivery Pipeline</p>
    </div>
  </div>
</div>
"



# Determine recipient list
MAIL_APPROVERS="${MAIL_APPROVERS:-}"

if [ "$STATUS" == "READY_TO_DEPLOY" ] && [ -n "$MAIL_APPROVERS" ]; then
  # Use MAIL_APPROVERS exclusively for READY_TO_DEPLOY notifications
  ALL_EMAILS="$MAIL_APPROVERS"
else
  # Merge repo-level + env-level recipients
  ALL_EMAILS="${RECIPIENT_EMAIL},${RECIPIENT_EMAIL_ENV}"
fi

RECIPIENTS_LIST=""
for email in $(echo "$ALL_EMAILS" | tr ',; ' '\n' | grep -v '^$' | sort -uf); do
  RECIPIENTS_LIST="${RECIPIENTS_LIST} ${email}"
done
RECIPIENTS_LIST=$(echo "$RECIPIENTS_LIST" | xargs)

if [ -z "$RECIPIENTS_LIST" ]; then
  echo "Error: No valid recipient emails found."
  exit 1
fi

echo "Recipients: $RECIPIENTS_LIST"

SUBJECT="$ICON ${FULL_TITLE}: ${ENV_NAME}"

SES_PAYLOAD=$(jq -n \
  --arg subj "$SUBJECT" \
  --arg html "$BODY_HTML" \
  '{
    Subject: { Data: $subj, Charset: "UTF-8" },
    Body: { Html: { Data: $html, Charset: "UTF-8" } }
  }')

echo "Sending email via AWS SES..."
set +e

RECIPIENTS_JSON=$(printf '%s' "$RECIPIENTS_LIST" | jq -R 'split(" ")' )

DEST_FILE=$(mktemp)
echo "{\"ToAddresses\": $RECIPIENTS_JSON}" > "$DEST_FILE"

PAYLOAD_FILE=$(mktemp)
echo "$SES_PAYLOAD" > "$PAYLOAD_FILE"

aws ses send-email \
  --from "$SENDER_EMAIL" \
  --destination "file://$DEST_FILE" \
  --message "file://$PAYLOAD_FILE"
MAIL_RC=$?

rm -f "$DEST_FILE"

rm -f "$PAYLOAD_FILE"
set -e

if [ "${MAIL_RC}" -ne 0 ]; then
  echo "Failed to send email via AWS SES (exit code ${MAIL_RC})."
  exit 1
fi

echo "Email sent successfully!"
