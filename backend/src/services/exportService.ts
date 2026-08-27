import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'
import { reportService, type ReportsDataResult } from './reportService.js'
import { sanitizeCsvCell } from '../utils/sanitize.js'

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const exportService = {
  async generateCsv(storeId: string, filters: Record<string, any>, storeName = 'Retail Store'): Promise<string> {
    const data: ReportsDataResult = await reportService.getReportsData(storeId, filters)

    const dateRangeText =
      filters.dateFrom || filters.dateTo
        ? `${filters.dateFrom || 'Start'} to ${filters.dateTo || 'End'}`
        : 'All Time'
    const generatedDateText = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

    const lines: string[] = []

    // 1. Header Metadata Section
    lines.push(`"${storeName} — Financial Statement"`)
    lines.push(`"Date Range: ${dateRangeText}"`)
    lines.push(`"Generated On: ${generatedDateText}"`)
    lines.push('')

    // 2. Executive Summary Block
    lines.push('"EXECUTIVE FINANCIAL SUMMARY"')
    lines.push('"Metric","Value (INR)"')
    lines.push(`"Total Revenue","${data.totalRevenue.toFixed(2)}"`)
    lines.push(`"Total Expenses","${data.totalExpenses.toFixed(2)}"`)
    lines.push(`"Net Profit / Loss","${data.profitLoss.toFixed(2)}"`)
    lines.push(`"Total Transactions","${data.totalTransactions}"`)
    lines.push(`"Expense Records","${data.count}"`)
    lines.push(`"Revenue Records","${data.revenues.length}"`)
    lines.push('')

    // 3. Category Breakdown Block
    if (data.categoryBreakdown.length > 0) {
      lines.push('"EXPENSE BREAKDOWN BY CATEGORY"')
      lines.push('"Category","Amount (INR)","Share (%)"')
      for (const cat of data.categoryBreakdown) {
        lines.push(`${sanitizeCsvCell(cat.label)},"${cat.total.toFixed(2)}","${cat.percent}%"`)
      }
      lines.push('')
    }

    // 4. Revenue Source Breakdown Block
    if (data.revenueSourceBreakdown.length > 0) {
      lines.push('"REVENUE BREAKDOWN BY SOURCE"')
      lines.push('"Source","Amount (INR)","Share (%)"')
      for (const rev of data.revenueSourceBreakdown) {
        lines.push(`${sanitizeCsvCell(rev.label)},"${rev.total.toFixed(2)}","${rev.percent}%"`)
      }
      lines.push('')
    }

    // 5. Unified Transaction Ledger
    lines.push('"TRANSACTION DETAILS"')
    lines.push('"Date","Type","Description","Category / Source","Payment Method","Supplier","Amount (INR)","Notes"')
    for (const t of data.transactions) {
      lines.push(
        [
          sanitizeCsvCell(t.date),
          sanitizeCsvCell(t.typeLabel),
          sanitizeCsvCell(t.description),
          sanitizeCsvCell(t.categoryOrSource),
          sanitizeCsvCell(t.paymentMethod),
          sanitizeCsvCell(t.supplier),
          t.amount.toFixed(2),
          sanitizeCsvCell(t.notes || ''),
        ].join(',')
      )
    }

    return lines.join('\r\n')
  },

  async generateXlsx(storeId: string, filters: Record<string, any>, storeName = 'Retail Store'): Promise<Buffer> {
    const data: ReportsDataResult = await reportService.getReportsData(storeId, filters)

    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'Expense Tracker'
    workbook.created = new Date()

    const dateRangeText =
      filters.dateFrom || filters.dateTo
        ? `${filters.dateFrom || 'Start'} to ${filters.dateTo || 'End'}`
        : 'All Time'
    const generatedDateText = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

    const primaryColor = 'FF0F766E' // Teal
    const darkHeaderColor = 'FF1E293B' // Slate 800
    const lightZebraColor = 'FFF8FAFC' // Slate 50
    const summaryFillColor = 'FFF1F5F9' // Slate 100

    // ==========================================
    // WORKSHEET 1: EXECUTIVE SUMMARY
    // ==========================================
    const wsSummary = workbook.addWorksheet('Executive Summary', {
      views: [{ showGridLines: true }],
    })

    // Title Block
    wsSummary.mergeCells('A1:E1')
    const titleCell = wsSummary.getCell('A1')
    titleCell.value = `${storeName} — Financial Statement & Summary`
    titleCell.font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } }
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } }
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
    wsSummary.getRow(1).height = 36

    // Subtitle / Date Range
    wsSummary.mergeCells('A2:E2')
    const subCell = wsSummary.getCell('A2')
    subCell.value = `Period: ${dateRangeText}   |   Generated: ${generatedDateText}`
    subCell.font = { size: 10, italic: true, color: { argb: 'FF475569' } }
    subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
    wsSummary.getRow(2).height = 22

    // Summary KPI Header
    wsSummary.getCell('A4').value = 'EXECUTIVE FINANCIAL SUMMARY'
    wsSummary.getCell('A4').font = { size: 12, bold: true, color: { argb: darkHeaderColor } }

    const kpiHeader = wsSummary.getRow(5)
    kpiHeader.values = ['Financial Metric', 'Value (INR)', 'Share / Count', 'Notes']
    kpiHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    kpiHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkHeaderColor } }
    kpiHeader.height = 24

    const kpiRows = [
      ['Total Revenue', data.totalRevenue, `${data.revenues.length} Records`, 'All verified store sales'],
      ['Total Expenses', data.totalExpenses, `${data.count} Records`, 'All store business expenditures'],
      ['Net Profit / Loss', data.profitLoss, data.profitLoss >= 0 ? 'Profitable' : 'Deficit', 'Revenue minus Expenses'],
      ['Total Transactions', data.totalTransactions, `${data.totalTransactions} Records`, 'Combined cashflow events'],
    ]

    let currRow = 6
    for (const r of kpiRows) {
      const row = wsSummary.getRow(currRow)
      row.values = r
      row.getCell(2).numFmt = '₹#,##0.00'
      row.getCell(2).alignment = { horizontal: 'right' }
      if (r[0] === 'Net Profit / Loss') {
        row.font = { bold: true, color: { argb: data.profitLoss >= 0 ? 'FF16A34A' : 'FFDC2626' } }
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: data.profitLoss >= 0 ? 'FFF0FDF4' : 'FFFEF2F2' } }
      } else if (currRow % 2 === 0) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lightZebraColor } }
      }
      currRow++
    }

    // Category Breakdown Table
    currRow += 2
    wsSummary.getCell(`A${currRow}`).value = 'EXPENSES BY CATEGORY'
    wsSummary.getCell(`A${currRow}`).font = { size: 12, bold: true, color: { argb: darkHeaderColor } }
    currRow++

    const catHeader = wsSummary.getRow(currRow)
    catHeader.values = ['Category Name', 'Total Spend (INR)', 'Share of Spend (%)']
    catHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    catHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } }
    catHeader.height = 22
    currRow++

    for (const cat of data.categoryBreakdown) {
      const row = wsSummary.getRow(currRow)
      row.values = [cat.label, cat.total, `${cat.percent}%`]
      row.getCell(2).numFmt = '₹#,##0.00'
      row.getCell(2).alignment = { horizontal: 'right' }
      row.getCell(3).alignment = { horizontal: 'right' }
      if (currRow % 2 === 0) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lightZebraColor } }
      }
      currRow++
    }

    // Revenue Source Table
    currRow += 2
    wsSummary.getCell(`A${currRow}`).value = 'REVENUE BY SOURCE'
    wsSummary.getCell(`A${currRow}`).font = { size: 12, bold: true, color: { argb: darkHeaderColor } }
    currRow++

    const revHeader = wsSummary.getRow(currRow)
    revHeader.values = ['Revenue Source', 'Total Revenue (INR)', 'Share of Revenue (%)']
    revHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    revHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } }
    revHeader.height = 22
    currRow++

    for (const rev of data.revenueSourceBreakdown) {
      const row = wsSummary.getRow(currRow)
      row.values = [rev.label, rev.total, `${rev.percent}%`]
      row.getCell(2).numFmt = '₹#,##0.00'
      row.getCell(2).alignment = { horizontal: 'right' }
      row.getCell(3).alignment = { horizontal: 'right' }
      if (currRow % 2 === 0) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lightZebraColor } }
      }
      currRow++
    }

    wsSummary.getColumn(1).width = 30
    wsSummary.getColumn(2).width = 24
    wsSummary.getColumn(3).width = 22
    wsSummary.getColumn(4).width = 36

    // ==========================================
    // WORKSHEET 2: ALL TRANSACTIONS
    // ==========================================
    const wsAll = workbook.addWorksheet('All Transactions', {
      views: [{ state: 'frozen', ySplit: 4, showGridLines: true }],
    })

    wsAll.mergeCells('A1:H1')
    wsAll.getCell('A1').value = `${storeName} — Unified Transactions Ledger`
    wsAll.getCell('A1').font = { size: 14, bold: true, color: { argb: 'FFFFFFFF' } }
    wsAll.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } }
    wsAll.getCell('A1').alignment = { vertical: 'middle', indent: 1 }
    wsAll.getRow(1).height = 30

    wsAll.mergeCells('A2:H2')
    wsAll.getCell('A2').value = `Period: ${dateRangeText}   |   Total: ${data.totalTransactions} Records`
    wsAll.getCell('A2').font = { size: 10, italic: true, color: { argb: 'FF64748B' } }
    wsAll.getRow(2).height = 18

    const allHeader = wsAll.getRow(4)
    allHeader.values = ['Date', 'Type', 'Description', 'Category / Source', 'Payment Method', 'Supplier', 'Amount (INR)', 'Notes']
    allHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    allHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkHeaderColor } }
    allHeader.height = 24

    let rIdx = 5
    for (const t of data.transactions) {
      const row = wsAll.getRow(rIdx)
      row.values = [t.date, t.typeLabel, t.description, t.categoryOrSource, t.paymentMethod, t.supplier, t.amount, t.notes]
      row.getCell(7).numFmt = '₹#,##0.00'
      row.getCell(7).alignment = { horizontal: 'right' }

      if (t.kind === 'expense') {
        row.getCell(2).font = { color: { argb: 'FFDC2626' }, bold: true }
      } else {
        row.getCell(2).font = { color: { argb: 'FF16A34A' }, bold: true }
      }

      if (rIdx % 2 === 0) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lightZebraColor } }
      }
      rIdx++
    }

    // Summary footer rows
    rIdx++
    const totalExpRow = wsAll.getRow(rIdx)
    totalExpRow.values = ['Total Expenses', '', '', '', '', '', data.totalExpenses, '']
    totalExpRow.font = { bold: true }
    totalExpRow.getCell(7).numFmt = '₹#,##0.00'
    totalExpRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: summaryFillColor } }
    rIdx++

    const totalRevRow = wsAll.getRow(rIdx)
    totalRevRow.values = ['Total Revenue', '', '', '', '', '', data.totalRevenue, '']
    totalRevRow.font = { bold: true }
    totalRevRow.getCell(7).numFmt = '₹#,##0.00'
    totalRevRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: summaryFillColor } }
    rIdx++

    const profitRow = wsAll.getRow(rIdx)
    profitRow.values = ['Net Profit / Loss', '', '', '', '', '', data.profitLoss, '']
    profitRow.font = { bold: true, color: { argb: data.profitLoss >= 0 ? 'FF16A34A' : 'FFDC2626' } }
    profitRow.getCell(7).numFmt = '₹#,##0.00'
    profitRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: data.profitLoss >= 0 ? 'FFF0FDF4' : 'FFFEF2F2' } }

    wsAll.getColumn(1).width = 14
    wsAll.getColumn(2).width = 14
    wsAll.getColumn(3).width = 32
    wsAll.getColumn(4).width = 24
    wsAll.getColumn(5).width = 18
    wsAll.getColumn(6).width = 20
    wsAll.getColumn(7).width = 18
    wsAll.getColumn(8).width = 30

    // ==========================================
    // WORKSHEET 3: EXPENSES ONLY
    // ==========================================
    const wsExp = workbook.addWorksheet('Expenses', {
      views: [{ state: 'frozen', ySplit: 3, showGridLines: true }],
    })
    wsExp.mergeCells('A1:G1')
    wsExp.getCell('A1').value = `${storeName} — Expense Records`
    wsExp.getCell('A1').font = { size: 13, bold: true, color: { argb: 'FFFFFFFF' } }
    wsExp.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } }
    wsExp.getRow(1).height = 26

    const expHeader = wsExp.getRow(3)
    expHeader.values = ['Date', 'Description', 'Category', 'Payment Method', 'Supplier', 'Amount (INR)', 'Notes']
    expHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    expHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkHeaderColor } }

    let eIdx = 4
    for (const e of data.expenses) {
      const row = wsExp.getRow(eIdx)
      row.values = [e.date, e.description, e.categoryName, e.paymentMethodName, e.supplierName, e.amount, e.notes || '']
      row.getCell(6).numFmt = '₹#,##0.00'
      row.getCell(6).alignment = { horizontal: 'right' }
      if (eIdx % 2 === 0) row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lightZebraColor } }
      eIdx++
    }

    wsExp.getColumn(1).width = 14
    wsExp.getColumn(2).width = 32
    wsExp.getColumn(3).width = 22
    wsExp.getColumn(4).width = 18
    wsExp.getColumn(5).width = 20
    wsExp.getColumn(6).width = 18
    wsExp.getColumn(7).width = 30

    // ==========================================
    // WORKSHEET 4: REVENUE ONLY
    // ==========================================
    const wsRev = workbook.addWorksheet('Revenue', {
      views: [{ state: 'frozen', ySplit: 3, showGridLines: true }],
    })
    wsRev.mergeCells('A1:E1')
    wsRev.getCell('A1').value = `${storeName} — Revenue Records`
    wsRev.getCell('A1').font = { size: 13, bold: true, color: { argb: 'FFFFFFFF' } }
    wsRev.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } }
    wsRev.getRow(1).height = 26

    const revHead = wsRev.getRow(3)
    revHead.values = ['Date', 'Source', 'Description', 'Amount (INR)', 'Notes']
    revHead.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    revHead.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkHeaderColor } }

    let rRow = 4
    for (const r of data.revenues) {
      const row = wsRev.getRow(rRow)
      row.values = [r.date, r.source, r.description, r.amount, r.notes || '']
      row.getCell(4).numFmt = '₹#,##0.00'
      row.getCell(4).alignment = { horizontal: 'right' }
      if (rRow % 2 === 0) row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lightZebraColor } }
      rRow++
    }

    wsRev.getColumn(1).width = 14
    wsRev.getColumn(2).width = 22
    wsRev.getColumn(3).width = 32
    wsRev.getColumn(4).width = 18
    wsRev.getColumn(5).width = 30

    const uint8Array = await workbook.xlsx.writeBuffer()
    return Buffer.from(uint8Array)
  },

  async generatePdf(storeId: string, filters: Record<string, any>, storeName = 'Retail Store'): Promise<Buffer> {
    const data: ReportsDataResult = await reportService.getReportsData(storeId, filters)

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        margin: 36,
        size: 'A4',
        bufferPages: true,
      })
      const chunks: Buffer[] = []

      doc.on('data', (chunk: Buffer) => chunks.push(chunk))
      doc.on('end', () => {
        // Multi-page page numbering footer
        const range = doc.bufferedPageRange()
        for (let i = 0; i < range.count; i++) {
          doc.switchToPage(i)
          doc.fontSize(8).fillColor('#94a3b8')
          doc.text(
            `Generated by Expense Tracker   |   Confidential Financial Record   |   Page ${i + 1} of ${range.count}`,
            36,
            792 - 30,
            { align: 'center', width: 523 }
          )
        }
        resolve(Buffer.concat(chunks))
      })
      doc.on('error', (err: Error) => reject(err))

      const dateRangeText =
        filters.dateFrom || filters.dateTo
          ? `${filters.dateFrom || 'Start'} — ${filters.dateTo || 'End'}`
          : 'All Time'
      const generatedDateText = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

      // ==========================================
      // PAGE HEADER
      // ==========================================
      doc.rect(36, 36, 523, 4).fill('#0f766e') // Top accent bar
      doc.moveDown(0.6)

      doc.fontSize(18).fillColor('#0f172a').text(storeName, 36, 48, { bold: true } as any)
      doc.fontSize(12).fillColor('#0f766e').text('Financial Statement & Expense Summary', 36, 70)

      doc.fontSize(8.5).fillColor('#64748b').text(`Date Range: ${dateRangeText}`, 340, 50, { align: 'right', width: 219 })
      doc.fontSize(8.5).fillColor('#64748b').text(`Generated: ${generatedDateText}`, 340, 65, { align: 'right', width: 219 })

      doc.moveTo(36, 88).lineTo(559, 88).strokeColor('#e2e8f0').lineWidth(1).stroke()

      // ==========================================
      // SUMMARY METRIC CARDS (4-Card Grid)
      // ==========================================
      const cardY = 98
      const cardW = 124
      const cardH = 46
      const gap = 9

      // Card 1: Total Revenue
      doc.rect(36, cardY, cardW, cardH).fillAndStroke('#f0fdf4', '#bbf7d0')
      doc.fontSize(7.5).fillColor('#166534').text('TOTAL REVENUE', 44, cardY + 8)
      doc.fontSize(11).fillColor('#15803d').text(formatInr(data.totalRevenue), 44, cardY + 22, { bold: true } as any)

      // Card 2: Total Expenses
      const c2X = 36 + cardW + gap
      doc.rect(c2X, cardY, cardW, cardH).fillAndStroke('#fef2f2', '#fecaca')
      doc.fontSize(7.5).fillColor('#991b1b').text('TOTAL EXPENSES', c2X + 8, cardY + 8)
      doc.fontSize(11).fillColor('#b91c1c').text(formatInr(data.totalExpenses), c2X + 8, cardY + 22, { bold: true } as any)

      // Card 3: Net Profit / Loss
      const c3X = c2X + cardW + gap
      const isProfitable = data.profitLoss >= 0
      doc.rect(c3X, cardY, cardW, cardH).fillAndStroke(isProfitable ? '#f0fdf4' : '#fef2f2', isProfitable ? '#bbf7d0' : '#fecaca')
      doc.fontSize(7.5).fillColor(isProfitable ? '#166534' : '#991b1b').text('NET PROFIT / LOSS', c3X + 8, cardY + 8)
      doc.fontSize(11).fillColor(isProfitable ? '#15803d' : '#b91c1c').text(formatInr(data.profitLoss), c3X + 8, cardY + 22, { bold: true } as any)

      // Card 4: Total Transactions
      const c4X = c3X + cardW + gap
      doc.rect(c4X, cardY, cardW, cardH).fillAndStroke('#f8fafc', '#e2e8f0')
      doc.fontSize(7.5).fillColor('#334155').text('TRANSACTIONS', c4X + 8, cardY + 8)
      doc.fontSize(11).fillColor('#0f172a').text(`${data.totalTransactions} total`, c4X + 8, cardY + 22, { bold: true } as any)

      // ==========================================
      // BREAKDOWN SECTION (Side-by-Side Mini Tables)
      // ==========================================
      const breakdownY = 154
      const breakColW = 256

      // Expense Breakdown Table
      doc.fontSize(10).fillColor('#0f172a').text('Expense Breakdown', 36, breakdownY, { bold: true } as any)
      doc.rect(36, breakdownY + 14, breakColW, 16).fill('#0f766e')
      doc.fontSize(7.5).fillColor('#ffffff')
      doc.text('Category', 42, breakdownY + 18)
      doc.text('Share', 180, breakdownY + 18, { width: 35, align: 'right' })
      doc.text('Amount', 220, breakdownY + 18, { width: 66, align: 'right' })

      let bExpY = breakdownY + 30
      const topCategories = data.categoryBreakdown.slice(0, 5)
      topCategories.forEach((cat, idx) => {
        if (idx % 2 === 1) doc.rect(36, bExpY, breakColW, 14).fill('#f8fafc')
        doc.fontSize(7.5).fillColor('#334155')
        doc.text(cat.label.substring(0, 24), 42, bExpY + 3)
        doc.text(`${cat.percent}%`, 180, bExpY + 3, { width: 35, align: 'right' })
        doc.text(formatInr(cat.total), 220, bExpY + 3, { width: 66, align: 'right' })
        bExpY += 14
      })

      // Revenue Breakdown Table
      const revColX = 36 + breakColW + 11
      doc.fontSize(10).fillColor('#0f172a').text('Revenue Breakdown', revColX, breakdownY, { bold: true } as any)
      doc.rect(revColX, breakdownY + 14, breakColW, 16).fill('#0f766e')
      doc.fontSize(7.5).fillColor('#ffffff')
      doc.text('Source', revColX + 6, breakdownY + 18)
      doc.text('Share', revColX + 145, breakdownY + 18, { width: 35, align: 'right' })
      doc.text('Amount', revColX + 185, breakdownY + 18, { width: 66, align: 'right' })

      let bRevY = breakdownY + 30
      const topRevenue = data.revenueSourceBreakdown.slice(0, 5)
      topRevenue.forEach((rev, idx) => {
        if (idx % 2 === 1) doc.rect(revColX, bRevY, breakColW, 14).fill('#f8fafc')
        doc.fontSize(7.5).fillColor('#334155')
        doc.text(rev.label.substring(0, 24), revColX + 6, bRevY + 3)
        doc.text(`${rev.percent}%`, revColX + 145, bRevY + 3, { width: 35, align: 'right' })
        doc.text(formatInr(rev.total), revColX + 185, bRevY + 3, { width: 66, align: 'right' })
        bRevY += 14
      })

      const maxBreakY = Math.max(bExpY, bRevY) + 12

      // ==========================================
      // TRANSACTION DETAILS TABLE
      // ==========================================
      let y = maxBreakY
      doc.fontSize(11).fillColor('#0f172a').text('Transaction Details & Records', 36, y, { bold: true } as any)
      y += 16

      function printTableHeader(curY: number) {
        doc.rect(36, curY, 523, 18).fill('#0f766e')
        doc.fontSize(8).fillColor('#ffffff')
        doc.text('Date', 42, curY + 5)
        doc.text('Type', 95, curY + 5)
        doc.text('Description', 145, curY + 5)
        doc.text('Category / Source', 295, curY + 5)
        doc.text('Payment', 415, curY + 5)
        doc.text('Amount (INR)', 470, curY + 5, { width: 83, align: 'right' })
      }

      printTableHeader(y)
      y += 18

      for (let i = 0; i < data.transactions.length; i++) {
        const t = data.transactions[i]

        // Page break check (leave room for footer & bottom summary)
        if (y > 720) {
          doc.addPage()
          y = 36
          doc.rect(36, y, 523, 3).fill('#0f766e')
          y += 10
          doc.fontSize(9).fillColor('#64748b').text(`${storeName} — Continued Transaction Records`, 36, y)
          y += 14
          printTableHeader(y)
          y += 18
        }

        if (i % 2 === 1) {
          doc.rect(36, y, 523, 16).fill('#f8fafc')
        }

        doc.fontSize(7.5).fillColor('#1e293b')
        doc.text(t.date, 42, y + 4)

        // Colored Type indicator
        if (t.kind === 'expense') {
          doc.fillColor('#b91c1c').text('Expense', 95, y + 4, { bold: true } as any)
        } else {
          doc.fillColor('#15803d').text('Revenue', 95, y + 4, { bold: true } as any)
        }

        doc.fillColor('#1e293b')
        doc.text(t.description.substring(0, 26), 145, y + 4)
        doc.text(t.categoryOrSource.substring(0, 20), 295, y + 4)
        doc.text(t.paymentMethod.substring(0, 12), 415, y + 4)

        if (t.kind === 'expense') {
          doc.fillColor('#b91c1c').text(formatInr(t.amount), 470, y + 4, { width: 83, align: 'right' })
        } else {
          doc.fillColor('#15803d').text(formatInr(t.amount), 470, y + 4, { width: 83, align: 'right' })
        }

        y += 16
      }

      // Bottom Statement Calculation Box
      if (y > 690) {
        doc.addPage()
        y = 36
      } else {
        y += 10
      }

      const pnlBoxBg = isProfitable ? '#f0fdf4' : '#fef2f2'
      const pnlBoxBorder = isProfitable ? '#86efac' : '#fca5a5'
      doc.rect(36, y, 523, 26).fillAndStroke(pnlBoxBg, pnlBoxBorder)
      doc.fontSize(8).fillColor('#334155')
      doc.text(
        `Statement Summary: Total Revenue (${formatInr(data.totalRevenue)}) − Total Expenses (${formatInr(data.totalExpenses)}) = Net ${isProfitable ? 'Profit' : 'Loss'} of ${formatInr(data.profitLoss)}`,
        44,
        y + 8,
        { width: 507, align: 'center', bold: true } as any
      )

      doc.end()
    })
  },
}