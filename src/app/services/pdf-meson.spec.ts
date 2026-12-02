import { PdfGeneratorService } from './pdf-generator.service';

describe('PdfGeneratorService - liquidación de mesones', () => {
  const svc = new PdfGeneratorService({ error: jasmine.createSpy('error') } as any, {} as any);
  const getFinal = (svc as any).mesonFinalPricePerMl.bind(svc);
  const getTotal = (svc as any).mesonClientPrice.bind(svc);

  it('usa el valor final con IVA por ML', () => {
    const furn = {
      type: 'meson',
      areaSqm: 3,
      quantity: 2,
      mesonDetails: {
        basePricePerM2: 100000,
        depth: 0.8,
        transportCost: 20000,
        profitPercentage: 50,
        taxPercentage: 19,
        subtotal: 150000,
        taxAmount: 28500,
        finalPricePerMl: 178500
      }
    };
    // 178.500 (final c/IVA por ML) × 3 ML × 2 und
    expect(getFinal(furn)).toBe(178500);
    expect(getTotal(furn)).toBe(1071000);
  });

  it('no reparte el valor del mesón entre los demás muebles', () => {
    const quotation: any = {
      totals: { totalCost: 100000, totalWithTax: 230000, grandTotal: 230000, discountPercent: 0 },
      areas: [{
        furniture: [
          { type: 'meson', areaSqm: 1, quantity: 1, mesonDetails: { finalPricePerMl: 50000 } },
          { type: 'mueble', totalCost: 100000, quantity: 1 }
        ]
      }]
    };
    // (230.000 - 50.000 mesón) / 100.000 = 1,8 (antes daba 2,3)
    expect((svc as any).nonMesonMarkupFactor(quotation)).toBeCloseTo(1.8, 6);
  });

  it('la suma de filas coincide con subtotal + IVA antes del descuento', () => {
    const quotation: any = {
      totals: {
        totalCost: 100000, subtotal: 180000, taxAmount: 50000,
        totalWithTax: 230000, grandTotal: 207000, discountPercent: 10
      },
      areas: [{
        furniture: [
          { type: 'mueble', totalCost: 100000, quantity: 1 },
          { type: 'meson', areaSqm: 1, quantity: 1, mesonDetails: { finalPricePerMl: 50000 } }
        ]
      }]
    };
    const markup = (svc as any).nonMesonMarkupFactor(quotation);
    // (230.000 - 50.000) / 100.000 = 1,8; no-mesón 180.000 + mesón 50.000 = 230.000
    expect(markup).toBeCloseTo(1.8, 6);
    const sumRows = 100000 * markup + (svc as any).mesonClientTotal(quotation);
    expect(sumRows).toBeCloseTo(quotation.totals.totalWithTax, 6);
    // El descuento se aplica después, en el resumen final.
    expect(quotation.totals.totalWithTax - quotation.totals.grandTotal).toBe(23000);
  });

  it('excluye los mesones del precio por m² de los demás muebles', () => {
    const quotation: any = {
      totals: { totalCost: 100000, totalSqm: 100, pricePerSqm: 2300, grandTotal: 230000, discountPercent: 0 },
      areas: [{
        furniture: [
          { type: 'meson', areaSqm: 20, quantity: 1, mesonDetails: { finalPricePerMl: 2500 } }
        ]
      }]
    };
    // 50.000 de mesón; quedan 180.000 para 80 m² → 2.250/m² (antes 2.300)
    expect((svc as any).nonMesonPricePerSqm(quotation)).toBeCloseTo(2250, 6);
  });

  it('en modo por m² la suma de filas también coincide con el total', () => {
    const quotation: any = {
      totals: {
        totalCost: 100000, totalSqm: 100, pricePerSqm: 2300,
        subtotal: 180000, taxAmount: 50000, totalWithTax: 230000,
        grandTotal: 207000, discountPercent: 10
      },
      areas: [{
        furniture: [
          { type: 'meson', areaSqm: 20, quantity: 1, mesonDetails: { finalPricePerMl: 2500 } }
        ]
      }]
    };
    const perSqm = (svc as any).nonMesonPricePerSqm(quotation);
    // 80 m² no-mesón × 2.250 + 50.000 de mesón = 230.000 (subtotal + IVA)
    expect(perSqm).toBeCloseTo(2250, 6);
    expect(80 * perSqm + (svc as any).mesonClientTotal(quotation)).toBeCloseTo(230000, 6);
  });

  it('sin mesones conserva el markup global', () => {
    const quotation: any = {
      totals: { totalCost: 100000, totalWithTax: 230000, grandTotal: 230000, discountPercent: 0 },
      areas: [{ furniture: [{ type: 'mueble', totalCost: 100000, quantity: 1 }] }]
    };
    expect((svc as any).nonMesonMarkupFactor(quotation)).toBeCloseTo(2.3, 6);
  });

  it('recalcula el valor final si el documento es legacy', () => {
    const furn = {
      type: 'meson',
      areaSqm: 1,
      quantity: 1,
      mesonDetails: {
        basePricePerM2: 100000,
        depth: 0.8,
        transportCost: 20000,
        profitPercentage: 50,
        taxPercentage: 19
      }
    };
    // baseCost 100.000 → subtotal 150.000 → IVA 28.500 → 178.500
    expect(getFinal(furn)).toBe(178500);
    expect(getTotal(furn)).toBe(178500);
  });
});

describe('PdfGeneratorService - PDF alterno de herrajes', () => {
  const quotation: any = {
    number: 1,
    client: { name: 'Cliente' },
    areas: [],
    wizardConfig: { hardwareDisplayMode: 'included' }
  };

  function setup(role: string) {
    const authService = { getUser: () => ({ role }) };
    const svc = new PdfGeneratorService({ error: jasmine.createSpy('error') } as any, authService as any);
    const spy = spyOn<any>(svc, 'downloadPdf').and.stub();
    svc.generateHardwarePricesPdf(quotation, null);
    return spy.calls.mostRecent().args[2];
  }

  it('admin: descarga detalle con precios por herraje', () => {
    const opts = setup('admin');
    expect(opts.hardwareSummary).toBeFalse();
    expect(opts.fileNameSuffix).toBe('_herrajes_con_precios');
  });

  it('otros perfiles: descarga cantidades y total único de herrajes', () => {
    const opts = setup('comercial');
    expect(opts.hardwareSummary).toBeTrue();
    expect(opts.fileNameSuffix).toBe('_herrajes');
  });
});
