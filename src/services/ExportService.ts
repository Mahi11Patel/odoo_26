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

        // Calculate dynamic column widths to fit the 552pt printable width (612 page width - 30 margin * 2)
        const numCols = headers.length;
        const defaultWidth = Math.floor(540 / numCols);
        const colWidths = new Array(numCols).fill(defaultWidth);
        if (numCols === 6) {
          colWidths[0] = 70;
          colWidths[1] = 160;
          colWidths[2] = 100;
          colWidths[3] = 100;
          colWidths[4] = 55;
          colWidths[5] = 55;
        }

        const getColX = (index: number): number => {
          let x = 30;
          for (let i = 0; i < index; i++) {
            x += colWidths[i] || defaultWidth;
          }
          return x;
        };

        let startY = doc.y;

        // Draw Headers
        doc.font("Helvetica-Bold").fontSize(9).fillColor("#1e293b"); // Slate 800
        headers.forEach((header, index) => {
          const colWidth = colWidths[index] || defaultWidth;
          doc.text(header, getColX(index), startY, {
            width: colWidth - 8,
          });
        });
        doc.font("Helvetica");

        doc.moveDown(0.5);
        doc.moveTo(30, doc.y).lineTo(582, doc.y).strokeColor("#cbd5e1").stroke();
        doc.moveDown(0.5);

        // Draw Rows
        doc.fillColor("#475569").fontSize(8); // Slate 600
        rows.forEach((row) => {
          startY = doc.y;

          // Calculate height of the tallest cell in this row
          let maxCellHeight = 12;
          row.forEach((cell, index) => {
            const text = cell === null || cell === undefined ? "" : String(cell);
            const colWidth = colWidths[index] || defaultWidth;
            const cellHeight = doc.heightOfString(text, { width: colWidth - 8 });
            if (cellHeight > maxCellHeight) {
              maxCellHeight = cellHeight;
            }
          });

          // Check page break
          if (startY + maxCellHeight > 740) {
            doc.addPage();
            startY = doc.y;
            
            // Redraw headers on new page
            doc.font("Helvetica-Bold").fontSize(9).fillColor("#1e293b");
            headers.forEach((header, index) => {
              const colWidth = colWidths[index] || defaultWidth;
              doc.text(header, getColX(index), startY, {
                width: colWidth - 8,
              });
            });
            doc.font("Helvetica");
            
            doc.moveDown(0.5);
            doc.moveTo(30, doc.y).lineTo(582, doc.y).strokeColor("#cbd5e1").stroke();
            doc.moveDown(0.5);
            startY = doc.y;
            doc.fontSize(8).fillColor("#475569");
          }

          // Draw the cells of the current row
          row.forEach((cell, index) => {
            const text = cell === null || cell === undefined ? "" : String(cell);
            const colWidth = colWidths[index] || defaultWidth;
            doc.text(text, getColX(index), startY, {
              width: colWidth - 8,
            });
          });

          // Set doc.y below the tallest cell in the row + padding
          doc.y = startY + maxCellHeight + 6;

          // Draw row separator line
          doc.moveTo(30, doc.y).lineTo(582, doc.y).strokeColor("#f1f5f9").stroke();
          doc.y += 4;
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
