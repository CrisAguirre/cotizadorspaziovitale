// ===== MATERIAL =====
export interface Material {
  _id?: string;
  category: 'melamina' | 'canto' | 'accesorio' | 'herraje' | 'vidrio' | 'meson' | 'laminado' | 'compactslab' | 'duraopak' | 'tablero' | 'otro';
  code: string;
  description: string;
  provider: string;
  brand?: string;
  color: string;
  dimension: string;
  unit: string;
  unitPrice: number;
  pricePublic?: number;
  pricePublicVol?: number;
  priceIndustrial?: number;
  priceIndustrialVol?: number;
  volThreshold?: number;
  pricePerSheet: number;
  measure1: number;
  measure2: number;
  sqmPerSheet: number;
  pricePerSqm: number;
  active: boolean;
  laborMinutes?: number;
  // Campos específicos de CANTOS (tapacantos)
  calibre?: string;
  tipo?: string;
  rigidez?: string;
  moMinutesPerMl?: number;
  createdAt?: string;
  updatedAt?: string;
}

// ===== LABOR TIME =====
export interface LaborTime {
  _id?: string;
  code: string;
  activityName: string;
  timeHours: number;
  category: 'armado' | 'instalacion' | '';
  minutes: number;
  valorMinuto: number;
  persons: number;
  quantity: number;
  unit: string;
  isService: boolean;
  notes: string;
  active: boolean;
}


// ===== CONFIG =====
export interface WasteRange {
  minMl: number;
  maxMl: number;
  factor: number;
}

export interface AppConfig {
  _id?: string;
  laborRatePerHour: number;
  designRatePerHour: number;
  unforeseenPercent: number;
  profitPercent: number;
  indirectPercent: number;
  taxPercent: number;
  defaultDiscount: number;
  nextQuotationNumber: number;
  wasteTable: WasteRange[];
  paymentTerms: string;
  validityDays: number;
  companyName: string;
  city: string;
}

// ===== QUOTATION SUB-SCHEMAS =====
export interface SupplyItem {
  description: string;
  // Identidad estable del material (persistida). La marca y el color forman parte
  // del precio: sin ellos la cotizacion cambia al reabrirla.
  brand?: string;
  provider?: string;
  materialId?: string;
  materialCode?: string;
  color?: string;
  providerColor: string;
  dimension: string;
  unitOfMeasure: string;
  quantityMode?: 'unit' | 'sqm'; // 'sqm' para tableros (uropack, alto brillo, mdf, melaminas)
  quantity: number;
  total: number;
  unitPrice: number;
  totalPrice: number;
  // Base de mano de obra por m² (persistida)
  sqmPerSheet?: number;
  laborMinutes?: number;
  // Precio unitario efectivo congelado (material + M.O. por m²). Manda sobre unitPrice.
  effectiveUnitPrice?: number;
  // Mano de obra por m² discriminada (persistida para mostrarla al reabrir).
  laborPerSqm?: number;
  // Transitorios del dropdown de láminas (no se persisten en BD)
  _lamina?: string;
  _colorGroup?: string;
  _brand?: string;
  _laminaSearch?: string;
  _laminaOpen?: boolean;
  _materialLabel?: string;
  // Transitorios para cálculo de mano de obra por m² (regla de 3)
  _sqmPerSheet?: number;
  _laborMinutes?: number;
  _laborPerSqm?: number;
  _isManual?: boolean;
}

export interface EdgeBandItem {
  description: string;
  color: string;
  unitOfMeasure: string;
  quantity: number;
  wasteFactor: number;
  waste: number;
  total: number;
  unitPrice: number;
  totalPrice: number;
  // Atributos del tapacanto (persistidos)
  calibre?: string;
  tipo?: string;
  rigidez?: string;
  moMinutesPerMl?: number;
  moTotal?: number;
  valorMinuto?: number; // valor del minuto congelado en la cotización guardada
  // Transitorios del combobox de cantos (no se persisten en BD)
  _cantoSearch?: string;
  _cantoOpen?: boolean;
  _calibre?: string;
  _tipo?: string;
  _rigidez?: string;
  _esBrillante?: boolean;
  _isManual?: boolean;
}

export interface AccessoryItem {
  description: string;
  code: string;
  dimension: string;
  quantity: number;
  unit: string;
  timeHours: number;
  totalTime: number;
  laborRate: number;
  unitPrice: number;
  totalPrice: number;
  /** Si está activo agrega 5% adicional al precio unitario */
  apply5Percent?: boolean;
  _isManual?: boolean;
}

export interface DesignTimeItem {
  description: string;
  quantity: number;
  laborRate: number;
  unitPrice?: number;
  totalPrice: number;
}

export interface AssemblyItem {
  description: string;
  measurement: string;
  unitOfMeasure: string;
  assemblyHours: number;
  persons: number;
  totalQuantity: number;
  laborRate: number;
  totalPrice: number;
  _activitySearch?: string;
  _activity?: string;
  _activityOpen?: boolean;
  minutes?: number;
  valorMinuto?: number;
  baseQuantity?: number;
  calculatedMinutes?: number;
  _isManual?: boolean;
}

export interface InstallationItem {
  description: string;
  measurement: string;
  unitOfMeasure: string;
  installHours: number;
  persons: number;
  totalQuantity: number;
  laborRate: number;
  totalPrice: number;
  _activitySearch?: string;
  _activity?: string;
  _activityOpen?: boolean;
  minutes?: number;
  valorMinuto?: number;
  baseQuantity?: number;
  calculatedMinutes?: number;
  _isManual?: boolean;
}

export interface MesonDetails {
  materialId?: string;
  materialName?: string;
  basePricePerM2: number;
  depth: number;
  transportCost: number;
  profitPercentage: number;
  taxPercentage: number;
  linearPrice: number;
  baseCost: number;
  profitAmount: number;
  subtotal: number;
  taxAmount: number;
  finalPricePerMl: number;
}

export interface Furniture {
  _id?: string;
  name: string;
  description: string;
  measurements: string;
  /** M² del mueble para precio/M² (Excel: ej. 2.08 × 2.1 = 4.368) */
  areaSqm?: number;
  quantity: number;
  unit: string;
  type: 'standard' | 'custom' | 'meson';
  supplies: SupplyItem[];
  edgeBands: EdgeBandItem[];
  accessories: AccessoryItem[];
  designTime: DesignTimeItem[];
  clientPaidDesign: boolean;
  assembly: AssemblyItem[];
  installation: InstallationItem[];
  mesonDetails?: MesonDetails;
  totalSupplies: number;
  totalEdgeBands: number;
  totalAccessories: number;
  totalDesignTime: number;
  totalAssembly: number;
  totalInstallation: number;
  totalCost: number;
  totalBudget: number;
}

export interface SubAreaItem {
  description: string;
  measurements: string;
  quantity: number;
  unit: string;
  price: number;
}

export interface SubArea {
  _id?: string;
  name: string;
  items: SubAreaItem[];
  total: number;
}

export interface VisibleAccessory {
  description: string;
  code: string;
  measurements: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Area {
  _id?: string;
  name: string;
  furniture: Furniture[];
  visibleAccessories: VisibleAccessory[];
  subAreas: SubArea[];
  areaTotal: number;
}

export interface QuotationTotals {
  totalCost: number;
  unforeseenPercent: number;
  unforeseenAmount: number;
  profitPercent: number;
  profitAmount: number;
  indirectPercent: number;
  indirectAmount: number;
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  totalWithTax: number;
  discountPercent: number;
  discountAmount: number;
  grandTotal: number;
  totalSqm: number;
  pricePerSqm: number;
  viaticos: number;
}

export interface QuotationClient {
  name: string;
  city: string;
  phone: string;
  email: string;
  address: string;
  viaticos?: number;
}

// Ítems de venta de productos y servicios (clientPriceMode === 'products')
export interface ProductItem {
  code?: string;
  description: string;
  unit: string;
  quantity: number;
  /** Precio unitario CON IVA incluido (precio de venta) */
  unitPriceWithTax: number;
  totalWithTax: number;
}

// ===== WIZARD CONFIG (FASE 0.5) =====
export interface WizardConfig {
  /** Modo de precio: unit_sqm = Precio unitario x M²/Lineal (básica), manual = Ingreso manual (Premium), outsource = Tercerización */
  clientPriceMode: 'unit_sqm' | 'manual' | 'outsource' | 'products' | 'design' | '';
  /** Modo herrajes — migrado al Paso 3 (Muebles) desde reunión 17-jun */
  hardwareDisplayMode: 'table' | 'included' | 'selective' | '';
  /** Modo tiempos MO — migrado al Paso 3 (Muebles) desde reunión 17-jun */
  moTimeMode: 'manual' | 'table' | 'mixed' | '';
  /** Adjuntar archivos de diseño y medidas */
  requiresDesignFiles: boolean | null;
  designFilesInternal: boolean | null;
  areaDisplayMode: 'subtotals' | 'global_only' | 'single' | '';
  /** Mesones: includes_meson = Sí (granito, quarztone, piedra sinterizada, compactos), no_meson = No */
  mesonMode: 'includes_meson' | 'no_meson' | '';
  /** Nivel de precios para materiales con esquemas escalonados (ej. Duropak) */
  pricingTier: 'industrial' | 'public' | '';
  wizardCompleted: boolean;
}

export interface DesignItem {
  description: string;
  hours: number;
  hourlyRate: number;
  total: number;
}

export interface Quotation {
  _id?: string;
  number: number;
  date: string;
  city: string;
  installationAddress: string;
  sameAddress: boolean;
  client: QuotationClient;
  title: string;
  areas: Area[];
  products?: ProductItem[];
  designs?: DesignItem[];
  totals: QuotationTotals;
  wizardConfig: WizardConfig;
  status: 'nuevo' | 'en_revision' | 'aceptada' | 'rechazada' | 'archivada_aceptada' | 'archivada_rechazada' | 'borrador' | 'auditada' | 'enviada' | 'aprobada';
  paymentTerms: string;
  validityDays: number;
  notes: string;
  createdBy?: any;
  createdByEmail?: string;
  createdAt?: string;
  updatedAt?: string;
  /** Primera presentación al cliente: desde aquí solo admin puede editar. */
  presentedAt?: string;
  presentedBy?: string;
  version?: number;
  versionHistory?: QuotationVersionEntry[];
  /** Auditoría interna de la fusión (no se imprime en el PDF). */
  mergedFrom?: any[];
}

export interface QuotationVersionEntry {
  version: number;
  changedAt: string;
  changedBy?: string;
  changedByEmail?: string;
  reason?: string;
  snapshot?: any;
}

// ===== PROYECTOS (monitor secuencial local comercial) =====
export type ProjectStage = 'inicio' | 'analisis' | 'presentacion' | 'contratacion' | 'preparacion' | 'produccion' | 'instalacion';
export type ContactSource = 'redes' | 'almacen' | 'recomendacion' | 'recurrente' | 'otro';

export interface ProjectActors {
  asesorComercial?: string;
  contadora?: string;
  /** Varios operarios asignados al proyecto (lista de correos). */
  operarios?: string[];
  disenador?: string;
  asesorDiseno?: string;
}

export interface StageHistoryEntry {
  stage: ProjectStage;
  changedBy?: any;
  changedByEmail?: string;
  changedAt?: string;
  notes?: string;
}

export type StageStateStatus = 'pendiente' | 'en_curso' | 'completado' | 'devuelto' | 'bloqueado';

export interface StageStateInfo {
  status?: StageStateStatus;
  updatedAt?: string;
  updatedByEmail?: string;
  notes?: string;
}

export interface StepUpdateEntry {
  stage?: ProjectStage;
  substep?: string;
  status?: 'pendiente' | 'en_curso' | 'completado' | 'bloqueado';
  responsible?: string;
  notes?: string;
  kind?: 'normal' | 'solicitud_ajuste' | 'ajuste_aplicado';
  reason?: string;
  byEmail?: string;
  byRole?: string;
  at?: string;
}

export interface StageDetailInfo {
  substep?: string;
  status?: 'pendiente' | 'en_curso' | 'completado' | 'bloqueado';
  responsible?: string;
  notes?: string;
  byEmail?: string;
  byRole?: string;
  updatedAt?: string;
}

export interface Project {
  _id?: string;
  title: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  clientAddress?: string;
  contactSource?: ContactSource;
  currentStage?: ProjectStage;
  stageHistory?: StageHistoryEntry[];
  stageStates?: Partial<Record<ProjectStage, StageStateInfo>>;
  stageDetails?: Record<string, Record<string, StageDetailInfo>>;
  stepUpdates?: StepUpdateEntry[];
  actors?: ProjectActors;
  quotationId?: any;
  requirement?: string;
  quotationRef?: string;
  feedback?: string;
  contractNumber?: string;
  designStatus?: 'pendiente' | 'en_proceso' | 'aprobado';
  insumosRequested?: boolean;
  insumosNotes?: string;
  productionNotes?: string;
  needType?: string;
  designBudget?: number;
  designPaymentReceived?: boolean;
  receptionNotes?: string;
  designElaborationNotes?: string;
  designPresentationNotes?: string;
  materialsConfirmed?: boolean;
  quotationSocializationNotes?: string;
  appliancesSocializationNotes?: string;
  contractElaborated?: boolean;
  plansElaborated?: boolean;
  documentsSignedClient?: boolean;
  documentsSignedAdmin?: boolean;
  payment60Received?: boolean;
  designerDocumentSent?: boolean;
  materialsOrderReady?: boolean;
  materialsChecklistDone?: boolean;

  // Etapa 6 Fabricación / Producción
  contractPlansSigned?: boolean;
  contractSigned?: boolean;
  appliancesConfirmed?: boolean;
  appliancesNotes?: string;
  orderMelamines?: boolean;
  orderEdges?: boolean;
  orderFittings?: boolean;
  orderCountertop?: boolean;
  orderEstimatedArrival?: string;
  orderFollowupNotes?: string;
  targetDeliveryDate?: string;
  measurementsRectificationDate?: string;
  mepPlansReady?: boolean;
  cuttingListScheduled?: boolean;
  productionTasksScheduled?: boolean;
  estimatedCompletionDate?: string;
  mepPlansVerifiedOnSite?: boolean;
  rectificationNotes?: string;
  cutAndEdgePlansDone?: boolean;
  assemblyPlansDone?: boolean;
  materialsAvailabilityVerified?: boolean;
  cuttingDone?: boolean;
  edgingDone?: boolean;
  assemblyDone?: boolean;
  fittingsInstalled?: boolean;
  workshopCompletionDone?: boolean;

  // Etapa 7 Entrega e Instalación
  civilWorkFinished?: boolean;
  civilWorkNotes?: string;
  qualityControlFormSigned?: boolean;
  qualityControlNotes?: string;
  deliveryFormSigned?: boolean;
  maintenanceManualDelivered?: boolean;
  customerFollowupNotes?: string;

  deliveryDate?: string;
  finalAmount?: number;
  finalPaymentReceived?: boolean;
  deliveryNotes?: string;
  priority?: 'baja' | 'media' | 'alta' | 'urgente';
  notes?: string;
  active?: boolean;
  createdBy?: any;
  createdByEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ===== API RESPONSES =====
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface DashboardStats {
  totalQuotations: number;
  monthQuotations: number;
  statusCounts: { [key: string]: number };
  monthTotal: number;
  allTimeTotal: number;
}
