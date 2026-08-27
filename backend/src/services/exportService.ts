import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'
import { reportService } from './reportService.js'

export const exportService = {
  async generateCsv(storeId: string, filters: Record<string, any>): Promise<string> {
    const data = await reportService.getReportsData(storeId, filters)

    const headers = ['Date', 'Description', 'Category', 'Payment Method', 'Supplier', 'Amount (INR)', 'Notes']
    const rows = data.expenses.map((e) => [
      `"${e.date}"`,
      `"${(e.description || '').replace(/"/g, '""')}"`,
      `"${(e.categoryName || '').replace(/"/g, '""')}"`,
      `"${(e.paymentMethodName || '').replace(/"/g, '""')}"`,
      `"${(e.supplierName || '').replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      `"${(e.notes || '').replace(/"/g, '""')}"`,
    ])

    const summaryRows = [
      '',
      `"Summary"`,
      `"Total Expenses",,,,,"${data.totalExpenses.toFixed(2)}"`,
      `"Total Revenue",,,,,"${data.totalRevenue.toFixed(2)}"`,
      `"Net Profit / Loss",,,,,"${data.profitLoss.toFixed(2)}"`,
      `"Expense Records Count",,,,,"${data.count}"`,
    ]

    return [headers.join(','), ...rows.map((r) => r.join(',')), ...summaryRows].join('\r\n')
  },

  async generateXlsx(storeId: string, filters: Record<string, any>, storeName = 'Retail Store'): Promise<Buffer> {
    const data = await reportService.getReportsData(storeId, filters)

    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'Expense Tracker'
    workbook.created = new Date()

    const worksheet = workbook.addWorksheet('Expenses Report')

    // Title Block
    worksheet.mergeCells('A1:F1')
    worksheet.getCell('A1').value = `${storeName} — Expense Report`
    worksheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF1E293B' } }
    worksheet.getCell('A1').alignment = { vertical: 'middle' }
    worksheet.getRow(1).height = 30

    // Metadata Row
    worksheet.mergeCells('A2:F2')
    const rangeText = filters.dateFrom || filters.dateTo ? `Period: ${filters.dateFrom || 'Start'} to ${filters.dateTo || 'End'}` : 'Period: All Time'
    worksheet.getCell('A2').value = `${rangeText} | Generated on ${new Date().toLocaleDateString()}`
    worksheet.getCell('A2').font = { size: 10, italic: true, color: { argb: 'FF64748B' } }
    worksheet.getRow(2).height = 20

    // Table Header
    const headerRow = worksheet.getRow(4)
    headerRow.values = ['Date', 'Description', 'Category', 'Payment Method', 'Supplier', 'Amount (INR)']
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' },
    }
    headerRow.alignment = { vertical: 'middle' }
    headerRow.height = 24

    // Data rows
    let rowIndex = 5
    for (const e of data.expenses) {
      const row = worksheet.getRow(rowIndex)
      row.values = [e.date, e.description, e.categoryName, e.paymentMethodName, e.supplierName, e.amount]
      row.getCell(6).numFmt = '₹#,##0.00'
      row.getCell(6).alignment = { horizontal: 'right' }
      if (rowIndex % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        }
      }
      rowIndex++
    }

    // Summary Section
    rowIndex++
    const totalRow = worksheet.getRow(rowIndex)
    totalRow.values = ['Total Expenses', '', '', '', '', data.totalExpenses]
    totalRow.font = { bold: true }
    totalRow.getCell(6).numFmt = '₹#,##0.00'
    totalRow.getCell(6).alignment = { horizontal: 'right' }
    totalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }

    rowIndex++
    const revRow = worksheet.getRow(rowIndex)
    revRow.values = ['Total Revenue', '', '', '', '', data.totalRevenue]
    revRow.font = { bold: true }
    revRow.getCell(6).numFmt = '₹#,##0.00'
    revRow.getCell(6).alignment = { horizontal: 'right' }

    rowIndex++
    const profitRow = worksheet.getRow(rowIndex)
    profitRow.values = ['Net Profit / Loss', '', '', '', '', data.profitLoss]
    profitRow.font = { bold: true, color: { argb: data.profitLoss >= 0 ? 'FF15803D' : 'FFB91C1C' } }
    profitRow.getCell(6).numFmt = '₹#,##0.00'
    profitRow.getCell(6).alignment = { horizontal: 'right' }

    // Column widths
    worksheet.getColumn(1).width = 14
    worksheet.getColumn(2).width = 30
    worksheet.getColumn(3).width = 22
    worksheet.getColumn(4).width = 18
    worksheet.getColumn(5).width = 20
    worksheet.getColumn(6).width = 18

    const uint8Array = await workbook.xlsx.writeBuffer()
    return Buffer.from(uint8Array)
  },

  async generatePdf(storeId: string, filters: Record<string, any>, storeName = 'Retail Store'): Promise<Buffer> {
    const data = await reportService.getReportsData(storeId, filters)

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' })
      const chunks: Buffer[] = []

      doc.on('data', (chunk: Buffer) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', (err: Error) => reject(err))

      // Header
      doc.fontSize(20).fillColor('#0f766e').text(storeName, { align: 'left' })
      doc.fontSize(14).fillColor('#334155').text('Financial & Expense Statement', { align: 'left' })
      doc.moveDown(0.5)

      const rangeText = filters.dateFrom || filters.dateTo ? `Period: ${filters.dateFrom || 'Start'} to ${filters.dateTo || 'End'}` : 'Period: All Time'
      doc.fontSize(9).fillColor('#64748b').text(`${rangeText}  |  Generated on ${new Date().toLocaleDateString()}`)
      doc.moveDown(1)

      // Summary Cards
      const cardTop = doc.y
      doc.rect(40, cardTop, 160, 50).fillAndStroke('#f0fdf4', '#86efac')
      doc.fontSize(8).fillColor('#166534').text('TOTAL REVENUE', 50, cardTop + 10)
      doc.fontSize(12).fillColor('#15803d').text(`INR ${data.totalRevenue.toFixed(2)}`, 50, cardTop + 24)

      doc.rect(210, cardTop, 160, 50).fillAndStroke('#fef2f2', '#fca5a5')
      doc.fontSize(8).fillColor('#991b1b').text('TOTAL EXPENSES', 220, cardTop + 10)
      doc.fontSize(12).fillColor('#b91c1c').text(`INR ${data.totalExpenses.toFixed(2)}`, 220, cardTop + 24)

      const pnlColor = data.profitLoss >= 0 ? '#15803d' : '#b91c1c'
      const pnlBg = data.profitLoss >= 0 ? '#f0fdf4' : '#fef2f2'
      const pnlBorder = data.profitLoss >= 0 ? '#86efac' : '#fca5a5'
      doc.rect(380, cardTop, 175, 50).fillAndStroke(pnlBg, pnlBorder)
      doc.fontSize(8).fillColor('#334155').text('NET PROFIT / LOSS', 390, cardTop + 10)
      doc.fontSize(12).fillColor(pnlColor).text(`INR ${data.profitLoss.toFixed(2)}`, 390, cardTop + 24)

      doc.y = cardTop + 65
      doc.moveDown(1)

      // Table Title
      doc.fontSize(12).fillColor('#0f172a').text('Expense Records', { underline: false })
      doc.moveDown(0.5)

      // Table Header
      let y = doc.y
      doc.rect(40, y, 515, 20).fill('#0f766e')
      doc.fontSize(9).fillColor('#ffffff')
      doc.text('Date', 45, y + 5)
      doc.text('Description', 110, y + 5)
      doc.text('Category', 250, y + 5)
      doc.text('Payment', 360, y + 5)
      doc.text('Amount (INR)', 470, y + 5, { width: 80, align: 'right' })

      y += 20
      doc.fillColor('#1e293b')

      for (let i = 0; i < data.expenses.length; i++) {
        const e = data.expenses[i]

        if (y > 750) {
          doc.addPage()
          y = 40
          doc.rect(40, y, 515, 20).fill('#0f766e')
          doc.fontSize(9).fillColor('#ffffff')
          doc.text('Date', 45, y + 5)
          doc.text('Description', 110, y + 5)
          doc.text('Category', 250, y + 5)
          doc.text('Payment', 360, y + 5)
          doc.text('Amount (INR)', 470, y + 5, { width: 80, align: 'right' })
          y += 20
          doc.fillColor('#1e293b')
        }

        if (i % 2 === 1) {
          doc.rect(40, y, 515, 18).fill('#f8fafc')
        }

        doc.fontSize(8).fillColor('#1e293b')
        doc.text(e.date, 45, y + 4)
        doc.text(e.description.substring(0, 30), 110, y + 4)
        doc.text(e.categoryName.substring(0, 20), 250, y + 4)
        doc.text(e.paymentMethodName.substring(0, 16), 360, y + 4)
        doc.text(e.amount.toFixed(2), 470, y + 4, { width: 80, align: 'right' })

        y += 18
      }

      doc.end()
    })
  },
}