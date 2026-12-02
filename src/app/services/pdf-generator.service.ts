import { Injectable } from '@angular/core';
import { Quotation, AppConfig, Area, Furniture, AccessoryItem } from '../models/interfaces';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { TDocumentDefinitions, Content, TableCell, StyleDictionary } from 'pdfmake/interfaces';
import { LOGO_BASE64 } from './logo-base64';
import { ToastService } from './toast.service';
import { AuthService } from './auth.service';

// Safe assignment for vfs fonts
const fonts = (pdfFonts as any);
(pdfMake as any).vfs = fonts.pdfMake ? fonts.pdfMake.vfs : fonts.default ? fonts.default : fonts;

@Injectable({
  providedIn: 'root'
})
export class PdfGeneratorService {
  constructor(private toastService: ToastService, private authService: AuthService) {}

  /** Todas las interfaces y datos de cotizaciones son iguales para todos los roles. */
  private get canShowHardwarePrices(): boolean {
    return true;
  }

  /** Valor final con IVA de 1 ML de mesón (compatibilidad con documentos viejos). */
  private mesonFinalPricePerMl(furn: any): number {
    const md = furn?.mesonDetails;
    if (!md) return 0;
    if ((md.finalPricePerMl || 0) > 0) return md.finalPricePerMl;
    const baseCost = (md.baseCost || 0) > 0
      ? md.baseCost
      : (md.basePricePerM2 || 0) * (md.depth || 0.8) + (md.transportCost || 0);
    const subtotal = (md.subtotal || 0) > 0
      ? md.subtotal
      : baseCost * (1 + (md.profitPercentage || 68) / 100);
    const tax = (md.taxAmount || 0) > 0
      ? md.taxAmount
      : subtotal * ((md.taxPercentage || 19) / 100);
    return subtotal + tax;
  }

  /** Total del mesón = valor final con IVA por ML × metros lineales × cantidad. */
  private mesonClientPrice(furn: any): number {
    return this.mesonFinalPricePerMl(furn) * (furn?.areaSqm || 1) * (furn?.quantity || 1);
  }

  /** Suma de todos los mesones (valor final con IVA). */
  private mesonClientTotal(quotation: Quotation): number {
    let total = 0;
    for (const area of quotation.areas || []) {
      for (const furn of area.furniture || []) {
        if (furn.type === 'meson') total += this.mesonClientPrice(furn);
      }
    }
    return total;
  }

  /**
   * Factor de precio para muebles NO mesón.
   * `totals.totalCost` excluye los mesones pero `grandTotal` sí los incluye;
   * si se usa grandTotal/totalCost el valor de los mesones se reparte entre los
   * demás muebles. Se descuenta el mesón (neto de descuento) antes de dividir.
   */
  /** Total del PDF antes de descuento y viáticos = subtotal + IVA. */
  private totalBeforeDiscount(totals: any): number {
    if (Number.isFinite(totals?.totalWithTax) && totals.totalWithTax > 0) return totals.totalWithTax;
    if (Number.isFinite(totals?.subtotal) && Number.isFinite(totals?.taxAmount)) {
      return (totals.subtotal || 0) + (totals.taxAmount || 0);
    }
    return totals?.grandTotal || 0;
  }

  private nonMesonMarkupFactor(quotation: Quotation): number {
    const totals: any = quotation.totals || {};
    const totalCost = totals.totalCost || 0;
    if (totalCost <= 0) return 1;
    // Las filas se muestran antes del descuento global: la suma de filas debe
    // coincidir con subtotal + IVA. Se descuenta el mesón completo.
    const nonMesonGrand = this.totalBeforeDiscount(totals) - this.mesonClientTotal(quotation);
    return nonMesonGrand > 0 ? nonMesonGrand / totalCost : 1;
  }

  /** Metros lineales de todos los mesones (para excluirlos del precio por m²). */
  private mesonTotalSqm(quotation: Quotation): number {
    let sqm = 0;
    for (const area of quotation.areas || []) {
      for (const furn of area.furniture || []) {
        if (furn.type === 'meson') sqm += (furn.areaSqm || 0) * (furn.quantity || 1);
      }
    }
    return sqm;
  }

  /** Precio por m² para muebles NO mesón, sin el valor de los mesones. */
  private nonMesonPricePerSqm(quotation: Quotation): number {
    const totals: any = quotation.totals || {};
    const totalSqm = totals.totalSqm || 0;
    const nonMesonSqm = totalSqm - this.mesonTotalSqm(quotation);
    if (nonMesonSqm <= 0) return totals.pricePerSqm || 0;
    const nonMesonGrand = this.totalBeforeDiscount(totals) - this.mesonClientTotal(quotation);
    return nonMesonGrand > 0 ? nonMesonGrand / nonMesonSqm : (totals.pricePerSqm || 0);
  }


  generateQuotationPdf(quotation: Quotation, appConfig: AppConfig | null) {
    this.downloadPdf(quotation, appConfig, { includeBranding: true, showTax: true });
  }

  generateQuotationPdfWithoutBranding(quotation: Quotation, appConfig: AppConfig | null) {
    this.downloadPdf(quotation, appConfig, { includeBranding: false, showTax: false });
  }

  /**
   * PDF alterno de herrajes. Fuerza la tabla aunque la cotización esté en modo
   * "incluidos" o "selective". No modifica la cotización ni su modo.
   * - Admin: cada herraje con su precio y subtotal (como siempre).
   * - Otros usuarios: cada herraje solo con cantidad y un total único de herrajes.
   */
  generateHardwarePricesPdf(quotation: Quotation, appConfig: AppConfig | null) {
    const isAdmin = this.authService.getUser()?.role === 'admin';
    const copy: Quotation = JSON.parse(JSON.stringify(quotation));
    copy.wizardConfig = { ...copy.wizardConfig, hardwareDisplayMode: 'table' };
    this.downloadPdf(copy, appConfig, {
      includeBranding: true,
      showTax: true,
      hardwareSummary: !isAdmin,
      fileNameSuffix: isAdmin ? '_herrajes_con_precios' : '_herrajes'
    });
  }

  private downloadPdf(
    quotation: Quotation,
    appConfig: AppConfig | null,
    opts: { includeBranding: boolean; showTax: boolean; fileNameSuffix?: string; hardwareSummary?: boolean }
  ) {
    try {
      const docDef: TDocumentDefinitions = {
        content: this.buildContent(quotation, appConfig, opts),
        styles: this.getStyles(),
        defaultStyle: {
          fontSize: 10,
          color: '#333333'
        },
        pageMargins: [40, 60, 40, 60],
        header: (currentPage, pageCount) => {
          return {
            text: `Cotización No. ${quotation.number} - Página ${currentPage} de ${pageCount}`,
            alignment: 'right',
            margin: [0, 20, 40, 0],
            fontSize: 8,
            color: '#999999'
          };
        }
      };
      pdfMake.createPdf(docDef).download(
        `Cotizacion_${quotation.number}_${quotation.client.name.replace(/\s+/g, '_')}${opts.fileNameSuffix || ''}.pdf`
      );
    } catch (err) {
      console.error('Error al generar PDF:', err);
      this.toastService.error('Error al generar PDF', 'Verifica la consola para más detalles.');
    }
  }

  private buildContent(
    quotation: Quotation,
    appConfig: AppConfig | null,
    opts: { includeBranding: boolean; showTax: boolean; hardwareSummary?: boolean }
  ): Content[] {
    const content: Content[] = [];

    // Header: logo y datos de Spazio Vitale solo en la versión con marca
    const headerInfo: { text: Content; alignment: 'right'; width: '*' } = {
      text: [
        { text: `Cotización No. ${quotation.number}\n`, style: 'headerTitle' },
        { text: `Fecha: ${quotation.date}\n` },
        { text: `Ciudad: ${quotation.city}` }
      ],
      alignment: 'right',
      width: '*'
    };
    if (opts.includeBranding) {
      content.push({
        columns: [
          {
            image: LOGO_BASE64,
            width: 120,
            margin: [0, 0, 0, 0]
          },
          headerInfo
        ],
        margin: [0, 0, 0, 20]
      });
    } else {
      content.push({
        columns: [
          { width: '*', text: '' },
          headerInfo
        ],
        margin: [0, 0, 0, 20]
      });
    }

    // Client Info
    content.push({
      style: 'clientBox',
      table: {
        widths: ['25%', '75%'],
        body: [
          [{ text: 'Cliente:', bold: true }, quotation.client.name],
          [{ text: 'Ciudad:', bold: true }, quotation.client.city || 'N/A'],
          [{ text: 'Dirección:', bold: true }, quotation.client.address || 'N/A'],
          [{ text: 'Teléfono:', bold: true }, quotation.client.phone || 'N/A'],
          [{ text: 'Email:', bold: true }, quotation.client.email || 'N/A'],
          [{ text: 'Dir. Instalación:', bold: true }, quotation.sameAddress ? (quotation.client.address || 'N/A') : (quotation.installationAddress || 'N/A')]
        ]
      },
      layout: 'lightHorizontalLines',
      margin: [0, 0, 0, 20]
    });

    // Title
    content.push({
      text: quotation.title,
      style: 'projectTitle',
      margin: [0, 0, 0, 20]
    });

    // Modo "Venta de productos y servicios": documento simplificado
    if (quotation.wizardConfig?.clientPriceMode === 'products') {
      const ptotals = quotation.totals || { subtotal: 0, taxAmount: 0, taxPercent: 19, viaticos: 0, grandTotal: 0 };

      const prodBody: any[][] = [
        [{ text: 'Código', bold: true }, { text: 'Descripción', bold: true }, { text: 'Unidad', bold: true },
         { text: 'Cant.', bold: true }, { text: 'Precio Unit. (c/ IVA)', bold: true, alignment: 'right' as 'right' }, { text: 'Total c/ IVA', bold: true, alignment: 'right' as 'right' }]
      ];
      (quotation.products || []).forEach((p) => {
        prodBody.push([
          p.code || '',
          p.description || '',
          p.unit || '',
          p.quantity ?? 0,
          { text: this.formatCurrency(p.unitPriceWithTax || 0), alignment: 'right' as 'right' },
          { text: this.formatCurrency((p.quantity || 0) * (p.unitPriceWithTax || 0)), alignment: 'right' as 'right' }
        ]);
      });

      content.push({ text: 'Productos y Servicios', style: 'sectionTitle' });
      content.push({
        table: { widths: ['12%', '*', '12%', '8%', '20%', '20%'], body: prodBody },
        layout: 'lightHorizontalLines',
        margin: [0, 5, 0, 0]
      });

      const prodTotalBody: any[][] = [
        [{ text: opts.showTax ? 'SUBTOTAL (sin IVA):' : 'SUBTOTAL:', bold: true }, { text: this.formatCurrency(ptotals.subtotal), alignment: 'right' as 'right', bold: true }],
        ...(opts.showTax ? [[`IVA (${ptotals.taxPercent}%):`, { text: this.formatCurrency(ptotals.taxAmount), alignment: 'right' as 'right' }]] : []),
        ...((ptotals.viaticos || 0) > 0 ? [['Viáticos (sin %):', { text: this.formatCurrency(ptotals.viaticos), alignment: 'right' as 'right' }]] : []),
        [{ text: 'VALOR TOTAL:', style: 'grandTotalLabel' }, { text: this.formatCurrency(ptotals.grandTotal), style: 'grandTotalValue', alignment: 'right' as 'right' }]
      ];

      content.push({
        columns: [
          { width: '*', text: '' },
          {
            width: '40%',
            table: {
              widths: ['*', 'auto'],
              body: prodTotalBody
            },
            layout: 'noBorders'
          }
        ],
        margin: [0, 20, 0, 40]
      });

      content.push({ text: 'Condiciones Comerciales', style: 'sectionTitle' });
      content.push({
        ul: [
          `Forma de pago: ${quotation.paymentTerms || 'No especificada'}`,
          `Validez de la oferta: ${quotation.validityDays || 15} días`,
          ...(quotation.notes ? [`Notas adicionales: ${quotation.notes}`] : [])
        ],
        margin: [0, 5, 0, 0]
      });
      return content;
    }

    // Modo "Cotización de diseños": documento simplificado de diseño por horas
    if (quotation.wizardConfig?.clientPriceMode === 'design') {
      const dtotals = quotation.totals || { subtotal: 0, discountPercent: 0, discountAmount: 0, taxAmount: 0, taxPercent: 19, viaticos: 0, grandTotal: 0 };

      const designBody: any[][] = [
        [{ text: '#', bold: true }, { text: 'Descripción del Diseño', bold: true }, { text: 'Horas', bold: true, alignment: 'center' as 'center' },
         { text: 'Tarifa / Hora', bold: true, alignment: 'right' as 'right' }, { text: 'Total', bold: true, alignment: 'right' as 'right' }]
      ];
      (quotation.designs || []).forEach((d, idx) => {
        designBody.push([
          (idx + 1).toString(),
          d.description || '',
          { text: `${d.hours ?? 0} h`, alignment: 'center' as 'center' },
          { text: this.formatCurrency(d.hourlyRate || 0), alignment: 'right' as 'right' },
          { text: this.formatCurrency(d.total || 0), alignment: 'right' as 'right' }
        ]);
      });

      content.push({ text: 'Servicios de Diseño', style: 'sectionTitle' });
      content.push({
        table: { widths: ['8%', '*', '14%', '22%', '22%'], body: designBody },
        layout: 'lightHorizontalLines',
        margin: [0, 5, 0, 0]
      });

      const designTotalBody: any[][] = [
        [{ text: opts.showTax ? 'SUBTOTAL (sin IVA):' : 'SUBTOTAL:', bold: true }, { text: this.formatCurrency(dtotals.subtotal), alignment: 'right' as 'right', bold: true }],
        ...((dtotals.discountPercent || 0) > 0 ? [[`Descuento (${dtotals.discountPercent}%):`, { text: `- ${this.formatCurrency(dtotals.discountAmount || 0)}`, alignment: 'right' as 'right' }]] : []),
        ...(opts.showTax ? [[`IVA (${dtotals.taxPercent ?? 19}%):`, { text: this.formatCurrency(dtotals.taxAmount), alignment: 'right' as 'right' }]] : []),
        ...((dtotals.viaticos || 0) > 0 ? [['Viáticos (sin %):', { text: this.formatCurrency(dtotals.viaticos), alignment: 'right' as 'right' }]] : []),
        [{ text: 'VALOR TOTAL:', style: 'grandTotalLabel' }, { text: this.formatCurrency(dtotals.grandTotal), style: 'grandTotalValue', alignment: 'right' as 'right' }]
      ];

      content.push({
        columns: [
          { width: '*', text: '' },
          {
            width: '42%',
            table: {
              widths: ['*', 'auto'],
              body: designTotalBody
            },
            layout: 'noBorders'
          }
        ],
        margin: [0, 20, 0, 40]
      });

      content.push({ text: 'Condiciones Comerciales', style: 'sectionTitle' });
      content.push({
        ul: [
          `Forma de pago: ${quotation.paymentTerms || 'No especificada'}`,
          `Validez de la oferta: ${quotation.validityDays || 15} días`,
          ...(quotation.notes ? [`Notas adicionales: ${quotation.notes}`] : [])
        ],
        margin: [0, 5, 0, 0]
      });
      return content;
    }

    // Mapeo lógico de configuración con fallback
    const wConfig = quotation.wizardConfig || {
      clientPriceMode: 'unit_sqm',
      hardwareDisplayMode: 'table',
      areaDisplayMode: 'subtotals'
    };
    
    // Totales fallback
    const totals = quotation.totals || {
      totalCost: 0, grandTotal: 0, subtotal: 0, taxAmount: 0, discountAmount: 0, pricePerSqm: 0, viaticos: 0
    };
    // No usar grandTotal/totalCost ni pricePerSqm directos: los mesones están
    // incluidos en esos valores y se redistribuirían entre los demás muebles.
    const markupFactor = this.nonMesonMarkupFactor(quotation);
    const nonMesonPricePerSqm = this.nonMesonPricePerSqm(quotation);
    const allAccessories: { furnName: string, acc: AccessoryItem, clientPrice: number }[] = [];

    // Muebles y Áreas
    const areas = quotation.areas || [];
    areas.forEach(area => {
      if (wConfig.areaDisplayMode !== 'single') {
        content.push({ text: `Área: ${area.name}`, style: 'areaTitle', margin: [0, 10, 0, 10] });
      }

      let areaSubtotal = 0;

      const tableBody: TableCell[][] = [
        [{ text: 'Ítem', style: 'tableHeader' }, { text: 'Descripción / Medidas', style: 'tableHeader' }, { text: 'Cant', style: 'tableHeader' }, { text: 'Valor Unit.', style: 'tableHeader', alignment: 'right' as 'right' }, { text: 'Valor Total', style: 'tableHeader', alignment: 'right' as 'right' }]
      ];

      const furnitureList = area.furniture || [];
      const mesonBreakdowns: Content[] = [];
      furnitureList.forEach((furn, index) => {
        let furnBaseCost = furn.totalCost;

        // Q2: Herrajes
        if (wConfig.hardwareDisplayMode === 'table') {
          furnBaseCost -= (furn.totalAccessories || 0);
          if (furn.accessories && Array.isArray(furn.accessories)) {
            const fQty = furn.quantity || 1;
            furn.accessories.forEach(acc => {
              allAccessories.push({
                furnName: furn.name,
                acc: { ...acc, quantity: (acc.quantity || 1) * fQty },
                clientPrice: (acc.totalPrice || 0) * markupFactor * fQty
              });
            });
          }
        }

        // Q1: Precio Cliente. Los mesones se liquidan aparte: valor final con
        // IVA por ML × metraje × cantidad (no el costo con transporte × AIU).
        let unitPrice = 0;
        let furnClientPrice = 0;
        if (furn.type === 'meson') {
          unitPrice = this.mesonFinalPricePerMl(furn) * (furn.areaSqm || 1);
          furnClientPrice = this.mesonClientPrice(furn);
        } else if (wConfig.clientPriceMode === 'unit_sqm') {
          unitPrice = (furn.areaSqm || 0) * nonMesonPricePerSqm;
          furnClientPrice = unitPrice * (furn.quantity || 1);
        } else {
          unitPrice = furnBaseCost * markupFactor;
          furnClientPrice = unitPrice * (furn.quantity || 1);
        }
        areaSubtotal += furnClientPrice;

        // Mesones: solo título (sin descripción, medidas ni desglose) – datos sensibles
        if (furn.type === 'meson') {
          tableBody.push([
            { text: (index + 1).toString() },
            { text: furn.name, bold: true },
            { text: (furn.quantity || 1).toString() },
            { text: this.formatCurrency(unitPrice), alignment: 'right' as 'right' },
            { text: this.formatCurrency(furnClientPrice), alignment: 'right' as 'right' }
          ]);
          // No se agrega desglose de mesón al PDF del cliente
        } else {
          tableBody.push([
            { text: (index + 1).toString() },
            { text: [
                { text: `${furn.name}\n`, bold: true },
                { text: furn.description ? `${furn.description}\n` : '' },
                { text: `Medidas: ${furn.measurements || 'N/A'}`, fontSize: 9, color: '#666' }
              ] 
            },
            { text: (furn.quantity || 1).toString() },
            { text: this.formatCurrency(unitPrice), alignment: 'right' as 'right' },
            { text: this.formatCurrency(furnClientPrice), alignment: 'right' as 'right' }
          ]);
        }
      });

      // Sub-Áreas
      if (area.subAreas && Array.isArray(area.subAreas)) {
        area.subAreas.forEach((subArea) => {
          if (subArea.items && Array.isArray(subArea.items)) {
            subArea.items.forEach((item, index) => {
              const itemClientPrice = (item.price || 0) * (item.quantity || 0) * markupFactor;
              const unitClientPrice = (item.price || 0) * markupFactor;
              areaSubtotal += itemClientPrice;

              tableBody.push([
                { text: `*` },
                { text: [
                    { text: `${subArea.name} - ${item.description}\n`, bold: true },
                    { text: `Medidas: ${item.measurements || 'N/A'}`, fontSize: 9, color: '#666' }
                  ] 
                },
                { text: (item.quantity || 1).toString() },
                { text: this.formatCurrency(unitClientPrice), alignment: 'right' as 'right' },
                { text: this.formatCurrency(itemClientPrice), alignment: 'right' as 'right' }
              ]);
            });
          }
        });
      }

      // Accesorios Visibles
      if (area.visibleAccessories && Array.isArray(area.visibleAccessories)) {
        area.visibleAccessories.forEach((acc, index) => {
          const accClientPrice = (acc.unitPrice || 0) * (acc.quantity || 0) * markupFactor;
          const unitClientPrice = (acc.unitPrice || 0) * markupFactor;
          areaSubtotal += accClientPrice;

          tableBody.push([
            { text: `+` },
            { text: [
                { text: `${acc.description}\n`, bold: true },
                { text: `Código: ${acc.code || 'N/A'}, Medidas: ${acc.measurements || 'N/A'}`, fontSize: 9, color: '#666' }
              ] 
            },
            { text: (acc.quantity || 1).toString() },
            { text: this.formatCurrency(unitClientPrice), alignment: 'right' as 'right' },
            { text: this.formatCurrency(accClientPrice), alignment: 'right' as 'right' }
          ]);
        });
      }

      content.push({
        table: {
          headerRows: 1,
          widths: ['auto', '*', 'auto', 'auto', 'auto'],
          body: tableBody
        },
        layout: {
          hLineWidth: (i: number, node: any) => (i === 0 || i === node.table.body.length) ? 2 : 1,
          vLineWidth: () => 0,
          hLineColor: (i: number) => i === 1 ? '#cccccc' : '#eeeeee',
          paddingTop: () => 8,
          paddingBottom: () => 8
        },
        margin: [0, 0, 0, 5]
      });

      if (mesonBreakdowns.length > 0) {
        content.push(...mesonBreakdowns);
      }

      // Q5: Subtotales por área
      if (wConfig.areaDisplayMode === 'subtotals') {
        content.push({
          text: `Subtotal ${area.name}: ${this.formatCurrency(areaSubtotal)}`,
          style: 'areaSubtotal',
          alignment: 'right' as 'right',
          margin: [0, 0, 0, 20]
        });
      } else {
        content.push({ text: '', margin: [0, 0, 0, 20] });
      }
    });

    // Q2: Tabla de herrajes (si aplica)
    if (wConfig.hardwareDisplayMode === 'table' && allAccessories.length > 0) {
      content.push({ text: 'Herrajes y Accesorios Adicionales', style: 'areaTitle', margin: [0, 10, 0, 10] });
      // Admin: precio por herraje + subtotal. Otros: solo cantidades + total único.
      const summaryOnly = !!opts.hardwareSummary;
      const showPrices = !summaryOnly;
      const accBody: TableCell[][] = [
        [
          { text: 'Mueble', style: 'tableHeader' },
          { text: 'Descripción', style: 'tableHeader' },
          { text: 'Cant', style: 'tableHeader' },
          ...(showPrices ? [{ text: 'Total', style: 'tableHeader', alignment: 'right' as 'right' }] : [])
        ]
      ];

      let accTotal = 0;
      allAccessories.forEach(item => {
        accTotal += item.clientPrice;
        accBody.push([
          { text: item.furnName, fontSize: 9 },
          { text: item.acc.description || 'Accesorio / Herraje' },
          { text: (item.acc.quantity || 1).toString() },
          ...(showPrices ? [{ text: this.formatCurrency(item.clientPrice), alignment: 'right' as 'right' }] : [])
        ]);
      });

      content.push({
        table: {
          headerRows: 1,
          widths: showPrices ? ['auto', '*', 'auto', 'auto'] : ['auto', '*', 'auto'],
          body: accBody
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 10]
      });
      content.push({
        text: `${summaryOnly ? 'Total Herrajes' : 'Subtotal Herrajes'}: ${this.formatCurrency(accTotal)}`,
        style: 'areaSubtotal',
        alignment: 'right' as 'right',
        margin: [0, 0, 0, 20]
      });
    }

    // Totales
    content.push({
      columns: [
        { width: '*', text: '' },
        {
          width: '40%',
          table: {
            widths: ['*', 'auto'],
            body: [
              ...(opts.showTax ? [[{ text: 'SUBTOTAL ANTES DE IVA:', bold: true }, { text: this.formatCurrency(totals.subtotal), alignment: 'right' as 'right', bold: true }]] : []),
              ...(opts.showTax ? [['IVA:', { text: this.formatCurrency(totals.taxAmount), alignment: 'right' as 'right' }]] : []),
              ...(totals.discountAmount > 0 ? [['Descuentos:', { text: this.formatCurrency(totals.discountAmount), alignment: 'right' as 'right' }]] : []),
              ...((totals.viaticos || 0) > 0 ? [['Viáticos (sin %):', { text: this.formatCurrency(totals.viaticos), alignment: 'right' as 'right' }]] : []),
              [{ text: 'VALOR TOTAL:', style: 'grandTotalLabel' }, { text: this.formatCurrency(totals.grandTotal), style: 'grandTotalValue', alignment: 'right' as 'right' }]
            ]
          },
          layout: 'noBorders'
        }
      ],
      margin: [0, 20, 0, 40]
    });

    // Notas y condiciones
    content.push({ text: 'Condiciones Comerciales', style: 'sectionTitle' });
    content.push({
      ul: [
        `Forma de pago: ${quotation.paymentTerms || 'No especificada'}`,
        `Validez de la oferta: ${quotation.validityDays || 15} días`,
        ...(quotation.notes ? [`Notas adicionales: ${quotation.notes}`] : [])
      ],
      margin: [0, 5, 0, 0]
    });

    return content;
  }

  private getStyles(): StyleDictionary {
    return {
      headerCompany: {
        fontSize: 24,
        bold: true,
        color: '#0B4249'
      },
      headerTitle: {
        fontSize: 16,
        bold: true,
        color: '#0B4249'
      },
      clientBox: {
        fillColor: '#f0f4f5',
        margin: [0, 5, 0, 5]
      },
      projectTitle: {
        fontSize: 18,
        bold: true,
        alignment: 'center',
        color: '#D5A052'
      },
      areaTitle: {
        fontSize: 14,
        bold: true,
        color: '#0B4249',
        decoration: 'underline'
      },
      tableHeader: {
        bold: true,
        color: '#FFFFFF',
        fillColor: '#0B4249'
      },
      areaSubtotal: {
        fontSize: 11,
        bold: true,
        color: '#0B4249'
      },
      grandTotalLabel: {
        fontSize: 14,
        bold: true,
        color: '#0B4249',
        margin: [0, 10, 0, 0]
      },
      grandTotalValue: {
        fontSize: 14,
        bold: true,
        color: '#D5A052',
        margin: [0, 10, 0, 0]
      },
      sectionTitle: {
        fontSize: 12,
        bold: true,
        color: '#0B4249',
        margin: [0, 10, 0, 5]
      }
    };
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }
}
