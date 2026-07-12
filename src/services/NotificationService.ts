import nodemailer from "nodemailer";
import prisma from "../lib/prisma";

export class NotificationService {
  private static transporter = nodemailer.createTransport({
    streamTransport: true,
    newline: "windows",
    buffer: true,
  });

  public static async notifyComplianceIssue(issueTitle: string, severity: string, departmentId: string) {
    try {
      // Find Department details
      const dept = await prisma.department.findUnique({
        where: { id: departmentId },
        include: { headUser: true },
      });

      const deptName = dept?.name || "Unknown Department";
      const headEmail = dept?.headUser?.email;

      // Fetch global notification settings
      const globalSetting = await prisma.notificationSetting.findFirst({
        where: { userId: null },
      });

      const shouldSend = globalSetting?.emailAlertsForComplianceIssues ?? true;
      if (!shouldSend) {
        console.log(`[Notification STUB] Email alerts disabled globally. Skipping for issue: "${issueTitle}"`);
        return;
      }

      console.log(`[Notification STUB] Dispatching alert email for new Compliance Issue...`);
      console.log(`- Title: ${issueTitle}`);
      console.log(`- Severity: ${severity}`);
      console.log(`- Department: ${deptName}`);
      
      const recipients = ["admin@ecosphere.com"];
      if (headEmail) {
        recipients.push(headEmail);
      }

      const emailBody = `
        <h3>⚠️ ECOSPHERE COMPLIANCE ALERT</h3>
        <p>A new compliance issue has been reported in the EcoSphere platform.</p>
        <ul>
          <li><strong>Issue:</strong> ${issueTitle}</li>
          <li><strong>Severity:</strong> ${severity}</li>
          <li><strong>Department:</strong> ${deptName}</li>
          <li><strong>Reported At:</strong> ${new Date().toISOString()}</li>
        </ul>
        <p>Please review the issue and take necessary corrective actions immediately.</p>
      `;

      // Log mail details using stub transporter
      const info = await this.transporter.sendMail({
        from: '"EcoSphere System" <noreply@ecosphere.com>',
        to: recipients.join(", "),
        subject: `[EcoSphere Alert] ${severity} Severity Compliance Issue Reported`,
        html: emailBody,
      });

      console.log(`[Notification STUB] Email sent to: ${recipients.join(", ")}`);
      console.log(`[Notification STUB] Mail Message Content:\n${info.message.toString()}`);
    } catch (error) {
      console.error("Failed to dispatch compliance notification:", error);
    }
  }
}
