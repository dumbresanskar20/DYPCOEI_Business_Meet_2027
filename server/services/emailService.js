const nodemailer = require('nodemailer');
const { escapeHtml } = require('../utils/normalizers');

function buildConfirmationEmailHtml({ registration, eventInfo }) {
  const safeName = escapeHtml(registration.fullName);
  const safeRegId = escapeHtml(registration.registrationId);
  const safeBusiness = escapeHtml(registration.businessName);
  const safeEventName = escapeHtml(eventInfo.eventName);
  const safeDate = escapeHtml(eventInfo.displayDate);
  const safeTime = escapeHtml(eventInfo.displayTime);
  const safeVenue = escapeHtml(eventInfo.venue);
  const safeOrgEmail = escapeHtml(eventInfo.organizerEmail);
  const safeOrgPhone = escapeHtml(eventInfo.organizerPhone);

  const organizerLines = [];
  if (safeOrgEmail) organizerLines.push(`Email: ${safeOrgEmail}`);
  if (safeOrgPhone) organizerLines.push(`Phone: ${safeOrgPhone}`);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Registration Confirmed — Business Meetup 2027</title>
</head>
<body style="margin:0;padding:0;background-color:#FFF9EC;font-family:'Segoe UI',Arial,sans-serif;color:#031B3E;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF9EC;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:2px solid #D4A52F;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background:linear-gradient(135deg,#031B3E 0%,#062657 55%,#003478 100%);padding:28px 24px;text-align:center;border-bottom:4px solid #D4A52F;">
              <p style="margin:0 0 6px;color:#F5D477;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;">DYPCOEI Incubation Centre • In Association with Tays4Business</p>
              <h1 style="margin:0;color:#FFFFFF;font-size:24px;letter-spacing:1px;">${safeEventName}</h1>
              <p style="margin:8px 0 0;color:#F5D477;font-size:13px;letter-spacing:2px;">CONNECT • COLLABORATE • GROW</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 24px;">
              <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#062657;">Dear ${safeName},</p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#1F2937;">
                Thank you for registering for <strong>${safeEventName}</strong>. We look forward to welcoming you to an exciting day of networking, collaboration and business opportunities.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF9EC;border:1px solid #D4A52F;border-radius:6px;margin-bottom:20px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#003478;font-weight:700;">Registration Summary</p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:14px;color:#031B3E;">
                      <tr>
                        <td style="width:42%;font-weight:600;">Registration ID:</td>
                        <td style="font-weight:700;color:#062657;">${safeRegId}</td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Participant Name:</td>
                        <td>${safeName}</td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Business Name:</td>
                        <td>${safeBusiness}</td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Event Date:</td>
                        <td>${safeDate}</td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Event Timing:</td>
                        <td>${safeTime}</td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Venue:</td>
                        <td>${safeVenue}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 10px;font-size:13px;line-height:1.5;color:#4B5563;">
                Please keep your Registration ID (<strong>${safeRegId}</strong>) handy at the registration desk on the day of the event.
              </p>
              ${
                organizerLines.length
                  ? `<p style="margin:14px 0 0;font-size:13px;color:#374151;"><strong>Organizer Details:</strong><br/>DYPCOEI Incubation Centre (Dr. D. Y. Patil College of Engineering &amp; Innovation, Varale, Talegaon, Pune)<br/>${organizerLines.join(' | ')}</p>`
                  : `<p style="margin:14px 0 0;font-size:13px;color:#374151;"><strong>Organizer:</strong> DYPCOEI Incubation Centre, Dr. D. Y. Patil College of Engineering &amp; Innovation, Varale, Talegaon, Pune</p>`
              }
            </td>
          </tr>
          <tr>
            <td style="background-color:#031B3E;padding:14px 24px;text-align:center;color:#F5D477;font-size:12px;">
              DYPCOEI Incubation Centre • Business Meetup 2027
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

async function sendConfirmationEmail({ registration, eventInfo, smtpConfig }) {
  if (!smtpConfig || !smtpConfig.configured) {
    return { sent: false, configured: false, reason: 'SMTP is not configured.' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.port === 465,
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.pass,
      },
    });

    const html = buildConfirmationEmailHtml({ registration, eventInfo });
    const text = [
      `Registration Confirmed — ${eventInfo.eventName}`,
      `Dear ${registration.fullName},`,
      `Registration ID: ${registration.registrationId}`,
      `Business Name: ${registration.businessName}`,
      `Event Date: ${eventInfo.displayDate}`,
      `Event Timing: ${eventInfo.displayTime}`,
      `Venue: ${eventInfo.venue}`,
      '',
      'Thank you for registering for Business Meetup 2027. We look forward to welcoming you to an exciting day of networking, collaboration and business opportunities.',
    ].join('\n');

    const info = await transporter.sendMail({
      from: smtpConfig.from,
      to: registration.email,
      subject: 'Registration Confirmed — Business Meetup 2027',
      text,
      html,
    });

    const accepted = Array.isArray(info?.accepted) ? info.accepted.length > 0 : true;
    return {
      sent: Boolean(accepted),
      configured: true,
      messageId: info?.messageId || null,
    };
  } catch (err) {
    console.error('[EmailService] Failed to send confirmation email:', err?.message);
    return {
      sent: false,
      configured: true,
      reason: 'Email delivery failed.',
    };
  }
}

module.exports = {
  buildConfirmationEmailHtml,
  sendConfirmationEmail,
};
