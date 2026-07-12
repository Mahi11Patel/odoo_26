import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";

export class ExportService {
  public static async generatePDF(title: string, headers: string[], rows: (string | number)[][]): Promise<Buffer> {
    return new Promise<Buffer>((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 30 });
        const chunks: Buffer[] = [];

        doc.on("data", (chunk) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", (err) => reject(err));

        // Document Title
        doc.fontSize(18).text(title, { align: "center" });
        doc.moveDown(1);
        doc.fontSize(10).text(`Exported on: ${new Date().toLocaleString()}`, { align: "right" });
        doc.moveDown(2);

        // Simple PDF Table formatting
        const pageWidth = 540; // 600 - 60 (margins)
        const colWidth = pageWidth / headers.length;
        let startY = doc.y;

        // Draw Headers
        doc.font("Helvetica-Bold").fontSize(10).fillColor("#1e293b"); // Slate 800
        headers.forEach((header, index) => {
          doc.text(header, 30 + index * colWidth, startY, {
            width: colWidth - 10,
          });
        });
        doc.font("Helvetica");

        doc.moveDown(0.5);
        doc.moveTo(30, doc.y).lineTo(570, doc.y).strokeColor("#cbd5e1").stroke();
        doc.moveDown(0.5);

        // Draw Rows
        doc.fillColor("#475569"); // Slate 600
        rows.forEach((row) => {
          startY = doc.y;
          // Check page break
          if (startY > 720) {
            doc.addPage();
            startY = doc.y;
            // Redraw headers on new page
            doc.font("Helvetica-Bold");
            headers.forEach((header, index) => {
              doc.text(header, 30 + index * colWidth, startY, {
                width: colWidth - 10,
              });
            });
            doc.font("Helvetica");
            doc.moveDown(0.5);
            doc.moveTo(30, doc.y).lineTo(570, doc.y).strokeColor("#cbd5e1").stroke();
            doc.moveDown(0.5);
            startY = doc.y;
          }

          row.forEach((cell, index) => {
            const text = cell === null || cell === undefined ? "" : String(cell);
            doc.text(text, 30 + index * colWidth, startY, {
              width: colWidth - 10,
            });
          });
          doc.moveDown(1);
        });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  public static async generateExcel(sheetName: string, headers: string[], rows: (string | number)[][]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    // Style Header Row
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "1E293B" }, // Slate 800
      };
    });

    // Add Data Rows
    rows.forEach((row) => {
      worksheet.addRow(row);
    });

    // Adjust column widths
    worksheet.columns.forEach((column) => {
      let maxLen = 10;
      column.eachCell?.({ includeEmpty: true }, (cell) => {
        const valLen = cell.value ? String(cell.value).length : 0;
        if (valLen > maxLen) maxLen = valLen;
      });
      column.width = maxLen + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  public static generateCSV(headers: string[], rows: (string | number)[][]): string {
    const csvRows: string[] = [];

    // Header row
    csvRows.push(
      headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(",")
    );

    // Data rows
    rows.forEach((row) => {
      const csvRow = row
        .map((val) => {
          const strVal = val === null || val === undefined ? "" : String(val);
          return `"${strVal.replace(/"/g, '""')}"`;
        })
        .join(",");
      csvRows.push(csvRow);
    });

    return csvRows.join("\r\n");
  }
}
