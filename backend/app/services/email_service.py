import html
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

try:
    import resend
except ImportError:
    resend = None

from app.config import settings


class EmailAdapter:
    def send(self, to: str, subject: str, html_body: str):
        raise NotImplementedError


class ResendAdapter(EmailAdapter):
    def send(self, to: str, subject: str, html_body: str):
        global resend
        if not settings.RESEND_API_KEY:
            print(f"[EMAIL] Resend API key not configured, skipping email to {to}: {subject}")
            return None

        if resend is None:
            try:
                import resend as _resend
                resend = _resend
            except ImportError:
                print(f"[EMAIL] resend package is not installed; skipping email to {to}: {subject}")
                return None

        from_email = settings.RESEND_FROM_EMAIL or "onboarding@resend.dev"
        try:
            resend.api_key = settings.RESEND_API_KEY
            params = {
                "from": from_email,
                "to": to,
                "subject": subject,
                "html": html_body,
            }
            response = resend.Emails.send(params)
            email_id = response.get("id") if isinstance(response, dict) else getattr(response, "id", "sent")
            print(f"[EMAIL] Sent via Resend to {to}: {subject} (ID: {email_id})")
            return response
        except Exception as e:
            err_msg = str(e)
            print(f"[EMAIL] Failed to send via Resend to {to}: {err_msg}")

            if "onboarding@resend.dev" in from_email and "only send testing emails" in err_msg.lower():
                fallback_owner = "aarnavbit@gmail.com"
                if to.lower() != fallback_owner.lower():
                    try:
                        print(
                            f"[EMAIL SANDBOX] Resend testing domain restricted. "
                            f"Forwarding notification for {to} to {fallback_owner}"
                        )
                        sandbox_notice = (
                            '<div style="padding:14px;background:#fef3c7;border:1px solid #d4962a;'
                            'border-radius:10px;margin-bottom:18px;font-family:Arial,sans-serif;'
                            'color:#78350f;font-size:13px;">'
                            f"<strong>Sandbox Copy:</strong> Addressed to <strong>{html.escape(to)}</strong>. "
                            'Verify your domain at <a href="https://resend.com/domains" style="color:#92400e;">resend.com/domains</a> '
                            "to send directly to participants."
                            "</div>"
                        )
                        fallback_params = {
                            "from": from_email,
                            "to": fallback_owner,
                            "subject": f"[Sandbox Copy for {to}] {subject}",
                            "html": sandbox_notice + html_body,
                        }
                        fb_resp = resend.Emails.send(fallback_params)
                        fb_id = fb_resp.get("id") if isinstance(fb_resp, dict) else getattr(fb_resp, "id", "sent")
                        print(f"[EMAIL] Sandbox fallback copy delivered to {fallback_owner} (ID: {fb_id})")
                        return fb_resp
                    except Exception as fb_err:
                        print(f"[EMAIL] Sandbox fallback failed: {fb_err}")

            return None


class SMTPAdapter(EmailAdapter):
    def send(self, to: str, subject: str, html_body: str):
        if not settings.ISHANYA_SMTP_USER or not settings.ISHANYA_SMTP_PASS:
            print(f"[EMAIL] SMTP not configured, skipping email to {to}: {subject}")
            return None

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = settings.ISHANYA_EMAIL_FROM
            msg["To"] = to
            msg.attach(MIMEText(html_body, "html"))

            with smtplib.SMTP(settings.ISHANYA_SMTP_HOST, settings.ISHANYA_SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.ISHANYA_SMTP_USER, settings.ISHANYA_SMTP_PASS)
                server.sendmail(settings.ISHANYA_EMAIL_FROM, to, msg.as_string())

            print(f"[EMAIL] Sent via SMTP to {to}: {subject}")
        except Exception as e:
            print(f"[EMAIL] Failed to send via SMTP to {to}: {e}")
            return None


def get_email_adapter() -> EmailAdapter:
    if settings.RESEND_API_KEY:
        return ResendAdapter()
    return SMTPAdapter()


def send_test_email(to: str = "aarnavbit@gmail.com"):
    adapter = ResendAdapter()
    subject = "Hello World"
    html_body = "<p>Congrats on sending your <strong>first email</strong>!</p>"
    return adapter.send(to=to, subject=subject, html_body=html_body)


def _build_acceptance_html(
    event_title: str,
    team_name: str,
    registration_id: str,
    event_date: str = "",
    event_time: str = "",
    event_venue: str = "",
    whatsapp_link: str = "",
) -> str:
    safe_event = html.escape(event_title or "AARNA Event")
    safe_team = html.escape(team_name or "Participant")
    safe_id = html.escape(registration_id or "N/A")

    meta_rows = []
    if event_date:
        meta_rows.append(("Date", html.escape(event_date)))
    if event_time:
        meta_rows.append(("Time", html.escape(event_time)))
    if event_venue:
        meta_rows.append(("Venue", html.escape(event_venue)))

    meta_html = ""
    if meta_rows:
        rows = "".join(
            f'<tr>'
            f'<td style="padding:8px 0;font-size:12px;font-weight:700;letter-spacing:0.12em;'
            f'text-transform:uppercase;color:#5A5752;width:110px;border-top:1px solid #E6E4DE;">{label}</td>'
            f'<td style="padding:8px 0;font-size:14px;font-weight:600;color:#0E0E10;border-top:1px solid #E6E4DE;">{val}</td>'
            f'</tr>'
            for label, val in meta_rows
        )
        meta_html = (
            '<div style="margin-top:20px;padding:18px 20px;background:#F3F2EE;border:1px solid #E6E4DE;border-radius:14px;">'
            '<div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#1B49A8;margin-bottom:8px;">'
            "Event Details</div>"
            f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">{rows}</table>'
            "</div>"
        )

    whatsapp_html = ""
    if whatsapp_link:
        safe_wa = html.escape(whatsapp_link, quote=True)
        whatsapp_html = (
            '<div style="margin-top:24px;text-align:center;">'
            f'<a href="{safe_wa}" target="_blank" rel="noopener noreferrer" '
            'style="display:inline-block;padding:13px 28px;border-radius:999px;background:#0F9D72;'
            'color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">'
            "Join Official WhatsApp Group &rarr;</a>"
            f'<p style="margin:10px 0 0;font-size:11px;color:#5A5752;word-break:break-all;">{safe_wa}</p>'
            "</div>"
        )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Registration Confirmed | {safe_event} — AARNA VBIT</title>
</head>
<body style="margin:0;padding:0;background-color:#F3F2EE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0E0E10;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="padding:32px 12px;background-color:#F3F2EE;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background:#FCFCFA;border:1px solid #E2DFD7;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background:#0E0E10;padding:24px 28px;">
              <div style="font-size:18px;font-weight:800;letter-spacing:-0.03em;color:#FCFCFA;">
                AARNA<span style="color:#E03E2D;">.</span>
              </div>
              <div style="font-size:11px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#9B9892;margin-top:4px;">
                Official Freelancing Club &middot; VBIT Hyderabad
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:#E8F7F1;border:1px solid #B7E7D5;color:#0B7A58;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">
                Registration Confirmed
              </span>
              <h1 style="margin:14px 0 8px;font-size:26px;line-height:1.2;letter-spacing:-0.03em;color:#0E0E10;">
                You&rsquo;re in for {safe_event}.
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#5A5752;">
                Congratulations! Your payment has been verified and your team&rsquo;s spot is confirmed. Please keep your Registration ID handy for check-in on event day.
              </p>

              <div style="margin-top:22px;padding:18px 20px;border-radius:14px;border:1px solid #0E0E10;background:#FCFCFA;">
                <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#E03E2D;">
                  Registration Pass ID
                </div>
                <div style="margin-top:6px;font-family:'Courier New',Courier,monospace;font-size:28px;font-weight:800;letter-spacing:0.06em;color:#0E0E10;">
                  {safe_id}
                </div>
                <div style="margin-top:8px;font-size:13px;color:#5A5752;">
                  Team: <strong style="color:#0E0E10;">{safe_team}</strong>
                </div>
              </div>

              {meta_html}
              {whatsapp_html}

              <div style="margin-top:24px;padding-top:18px;border-top:1px solid #E6E4DE;font-size:12px;line-height:1.6;color:#5A5752;">
                <strong style="color:#0E0E10;">Event Day Reminder:</strong> Bring your college ID card, report 15 minutes before the scheduled start, and keep your Registration ID or pass image ready at the desk.
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background:#F3F2EE;border-top:1px solid #E6E4DE;text-align:center;font-size:11px;color:#5A5752;">
              &copy; AARNA — Official Freelancing Club of VBIT &middot; aarnavbit.in
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def send_status_email(
    to: str,
    team_name: str,
    registration_id: str,
    status: str,
    whatsapp_link: str | None = None,
    event_title: str | None = None,
    event_date: str | None = None,
    event_time: str | None = None,
    event_venue: str | None = None,
):
    if status != "accepted":
        print(f"[EMAIL] Status is '{status}'. Skipping rejection email to {to}.")
        return None

    resolved_title = (event_title or "Ishanya '26").strip()
    resolved_wa = (whatsapp_link or "").strip()
    if not resolved_wa and resolved_title.lower().startswith("ishanya"):
        resolved_wa = (getattr(settings, "ISHANYA_WHATSAPP_GROUP_LINK", "") or "").strip()

    adapter = get_email_adapter()
    subject = f"Registration Confirmed for {resolved_title} | Team {team_name} — AARNA VBIT"
    html_body = _build_acceptance_html(
        event_title=resolved_title,
        team_name=team_name,
        registration_id=registration_id,
        event_date=event_date or "",
        event_time=event_time or "",
        event_venue=event_venue or "",
        whatsapp_link=resolved_wa,
    )
    return adapter.send(to, subject, html_body)
