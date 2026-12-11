import resend from "../config/resend.js";

const fromAddress = process.env.EMAIL_FROM || "Lead CRM <onboarding@resend.dev>";

const sendEmailSafely = async ({ to, subject, html }) => {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[Email Skipped - No RESEND_API_KEY] To: ${to} | Subject: ${subject}`);
    return null;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error("Resend API error:", error);
      return null;
    }

    return data;
  } catch (err) {
    console.error("Unexpected email service error:", err.message);
    return null;
  }
};

export const sendLeadRegisteredEmail = async (lead) => {
  return sendEmailSafely({
    to: lead.email,
    subject: `Welcome ${lead.fullName} — Thanks for reaching out!`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Hello ${lead.fullName},</h2>
        <p>Thank you for connecting with us. Your inquiry has been logged in our system with status <strong>${lead.status}</strong>.</p>
        <p>A member of our team will review your details and follow up shortly.</p>
      </div>
    `,
  });
};

export const sendLeadUpdatedEmail = async (lead) => {
  return sendEmailSafely({
    to: lead.email,
    subject: `Update on your inquiry — Status: ${lead.status}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Hello ${lead.fullName},</h2>
        <p>There has been an update to your record with us.</p>
        <p><strong>Current Status:</strong> ${lead.status}</p>
        ${lead.notes ? `<p><strong>Latest Note:</strong> ${lead.notes}</p>` : ""}
      </div>
    `,
  });
};

export const sendFollowUpEmail = async (lead, customMessage = "") => {
  return sendEmailSafely({
    to: lead.email,
    subject: `Following up with you, ${lead.fullName}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Hi ${lead.fullName},</h2>
        <p>${
          customMessage ||
          "We wanted to follow up on our previous conversation and see if you have any questions we can help with."
        }</p>
        <p>Best regards,<br/>Sales & Client Relations Team</p>
      </div>
    `,
  });
};
