export type QuestionType = 'single' | 'multiple';

export interface OptionDef {
  label: string;
  value: string;
  recommended?: boolean;
}

export interface QuestionDef {
  id: string;
  section: string;
  text: string;
  type: QuestionType;
  options: OptionDef[];
  hint?: string;
}

export interface SectionDef {
  key: string;
  label: string;
  intro: string;
}

export const FACTORY_SECTIONS: SectionDef[] = [
  { key: 'roles', label: 'A. Roles y uso del sistema', intro: 'Quién usa el monitor, desde qué dispositivo y con qué permisos.' },
  { key: '6.1', label: 'B. 6.1 Ingreso de contrato', intro: 'Recepción de contrato y documentación en fábrica.' },
  { key: '6.2', label: 'C. 6.2 Pedidos y seguimiento', intro: 'Compras de melaminas, cantos, herrajes y mesón.' },
  { key: '6.3', label: 'D. 6.3 Fechas y programación', intro: 'Capacidad, prioridades y planos eléctricos/hidráulicos.' },
  { key: '6.4', label: 'E. 6.4 Rectificación de medidas', intro: 'Medición en obra, tolerancias y aprobación de cambios.' },
  { key: '6.5', label: 'F. 6.5 Elaboración de despiece', intro: 'Entregables, versiones y optimización de material.' },
  { key: '6.6', label: 'G. 6.6 Inicio y finalización de producción', intro: 'Corte, enchape, armado, herrajes y cierre de taller.' },
  { key: '7.1', label: 'H. 7.1 Verificación de la obra', intro: 'Confirmación de obra civil para instalación.' },
  { key: '7.2', label: 'I. 7.2 Calidad, despacho e instalación', intro: 'Control de calidad, carga, transporte e instalación.' },
  { key: '7.3', label: 'J. 7.3 Formalización de la entrega', intro: 'Acta, fecha, pago final y pendientes.' },
  { key: '7.4', label: 'K. 7.4 Seguimiento al cliente', intro: 'Manual, garantías y postventa.' },
  { key: 'logistica', label: 'L. Logística y despacho', intro: 'Coordinación de transporte y entrega en obra.' },
  { key: 'sistema', label: 'M. Sistema, datos y adopción', intro: 'Permisos, evidencias, alertas e integración.' }
];

export const FACTORY_QUESTIONNAIRE: QuestionDef[] = [
  // A. Roles
  { id: 'roles.device', section: 'roles', text: '¿Desde qué dispositivo actualizará el operario el monitor?', type: 'single', options: [
    { label: 'Tablet en fábrica (recomendado)', value: 'tablet', recommended: true },
    { label: 'PC en una estación fija', value: 'pc' },
    { label: 'Celular propio', value: 'celular' },
    { label: 'Mixto: tablet + PC', value: 'mixto' }
  ]},
  { id: 'roles.who_updates', section: 'roles', text: '¿Quién actualiza el estado de producción en tiempo real?', type: 'multiple', options: [
    { label: 'Jefe de producción', value: 'jefe', recommended: true },
    { label: 'Cada operario en su estación', value: 'operario', recommended: true },
    { label: 'Solo el auxiliar de bodega', value: 'bodega' },
    { label: 'El asesor comercial', value: 'comercial' }
  ]},
  { id: 'roles.scope', section: 'roles', text: '¿El operario debe poder editar todo el proyecto o solo su estación?', type: 'single', options: [
    { label: 'Solo su estación (recomendado)', value: 'estacion', recommended: true },
    { label: 'Todo el proyecto', value: 'todo' },
    { label: 'Solo ver, actualiza el jefe', value: 'ver' }
  ]},
  { id: 'roles.offline', section: 'roles', text: '¿Se necesita funcionar sin internet en fábrica?', type: 'single', options: [
    { label: 'No, hay conexión estable (recomendado)', value: 'online', recommended: true },
    { label: 'Sí, modo offline con sincronización', value: 'offline' }
  ]},
  { id: 'roles.confidencial', section: 'roles', text: '¿Qué NO debe ver el operario?', type: 'multiple', options: [
    { label: 'Costos y precios (recomendado)', value: 'costos', recommended: true },
    { label: 'Proveedores (recomendado)', value: 'proveedores', recommended: true },
    { label: 'Datos de contacto del cliente', value: 'cliente' },
    { label: 'Nada, puede ver todo', value: 'nada' }
  ]},

  // B. 6.1
  { id: '6.1.obligatorios', section: '6.1', text: '¿Qué documentos son obligatorios para iniciar fabricación?', type: 'multiple', options: [
    { label: 'Contrato firmado', value: 'contrato', recommended: true },
    { label: 'Planos firmados', value: 'planos', recommended: true },
    { label: 'Fichas técnicas o compra de electrodomésticos', value: 'electro', recommended: true },
    { label: 'Abono del 60% recibido', value: 'abono' }
  ]},
  { id: '6.1.evidencia', section: '6.1', text: '¿Cómo se debe evidenciar el ingreso de contrato?', type: 'single', options: [
    { label: 'Adjuntar PDF y fecha/hora de ingreso (recomendado)', value: 'pdf', recommended: true },
    { label: 'Solo checkbox de recibido', value: 'checkbox' },
    { label: 'Checkbox + nota de quién recibió', value: 'nota' }
  ]},
  { id: '6.1.orden', section: '6.1', text: '¿El ingreso debe generar una orden de producción?', type: 'single', options: [
    { label: 'Sí, número de orden interno (recomendado)', value: 'si', recommended: true },
    { label: 'No, se usa el número del proyecto', value: 'no' }
  ]},

  // C. 6.2
  { id: '6.2.responsable', section: '6.2', text: '¿Quién hace y registra los pedidos de materiales?', type: 'single', options: [
    { label: 'Contabilidad / compras (recomendado)', value: 'contabilidad', recommended: true },
    { label: 'Jefe de producción', value: 'jefe' },
    { label: 'Asesor comercial', value: 'comercial' }
  ]},
  { id: '6.2.fechas', section: '6.2', text: '¿Qué fechas debe controlar cada pedido?', type: 'multiple', options: [
    { label: 'Fecha de pedido', value: 'pedido', recommended: true },
    { label: 'Fecha prometida por proveedor', value: 'prometida', recommended: true },
    { label: 'Fecha real de llegada', value: 'real', recommended: true },
    { label: 'Solo una fecha estimada', value: 'estimada' }
  ]},
  { id: '6.2.parciales', section: '6.2', text: '¿Se deben registrar entregas parciales?', type: 'single', options: [
    { label: 'Sí, con cantidad recibida y faltante (recomendado)', value: 'si', recommended: true },
    { label: 'No, pedido completo o nada', value: 'no' }
  ]},
  { id: '6.2.alerta', section: '6.2', text: '¿Cuándo debe alertar un retraso de material?', type: 'single', options: [
    { label: 'Antes de la fecha prometida y al vencerse (recomendado)', value: 'antes_vencido', recommended: true },
    { label: 'Solo cuando ya está vencido', value: 'vencido' },
    { label: 'No se requiere alerta', value: 'no' }
  ]},
  { id: '6.2.costo', section: '6.2', text: '¿Se controla el costo real vs cotizado?', type: 'single', options: [
    { label: 'Sí, en contabilidad (recomendado)', value: 'si', recommended: true },
    { label: 'No, solo se registra el pedido', value: 'no' }
  ]},

  // D. 6.3
  { id: '6.3.quien_fecha', section: '6.3', text: '¿Quién define la fecha límite de entrega?', type: 'single', options: [
    { label: 'Comercial con producción (recomendado)', value: 'comercial_produccion', recommended: true },
    { label: 'Solo el jefe de producción', value: 'jefe' },
    { label: 'Solo el asesor comercial', value: 'comercial' }
  ]},
  { id: '6.3.programacion', section: '6.3', text: '¿Cómo se programa el trabajo de fábrica?', type: 'single', options: [
    { label: 'Por estación y persona con fechas (recomendado)', value: 'estacion', recommended: true },
    { label: 'Por proyecto sin detalle de estación', value: 'proyecto' },
    { label: 'Por turno o día', value: 'turno' }
  ]},
  { id: '6.3.mep', section: '6.3', text: '¿Quién entrega y valida los planos eléctricos/hidráulicos?', type: 'single', options: [
    { label: 'El cliente/obra los entrega y producción los valida (recomendado)', value: 'cliente_produccion', recommended: true },
    { label: 'Los elabora diseño interno', value: 'diseno' },
    { label: 'No aplican', value: 'no_aplica' }
  ]},
  { id: '6.3.hitos', section: '6.3', text: '¿Qué debe mostrar el tablero como semáforo?', type: 'multiple', options: [
    { label: 'Fecha próxima o vencida (recomendado)', value: 'fecha', recommended: true },
    { label: 'Material pendiente por llegar (recomendado)', value: 'material', recommended: true },
    { label: 'Avance de producción', value: 'avance', recommended: true },
    { label: 'Pendientes de calidad/despacho', value: 'calidad' }
  ]},

  // E. 6.4
  { id: '6.4.quien_mide', section: '6.4', text: '¿Quién realiza la rectificación final de medidas?', type: 'single', options: [
    { label: 'Producción en obra antes de corte (recomendado)', value: 'produccion', recommended: true },
    { label: 'El comercial en visita', value: 'comercial' },
    { label: 'Un contratista externo', value: 'externo' }
  ]},
  { id: '6.4.evidencia', section: '6.4', text: '¿Cómo se evidencia la medición?', type: 'multiple', options: [
    { label: 'Foto del punto medido (recomendado)', value: 'foto', recommended: true },
    { label: 'Medida registrada por mueble (recomendado)', value: 'medida', recommended: true },
    { label: 'Croquis o plano marcado', value: 'croquis' },
    { label: 'Solo una nota general', value: 'nota' }
  ]},
  { id: '6.4.cambio', section: '6.4', text: 'Si la medida no coincide con el plano, ¿quién aprueba el cambio?', type: 'single', options: [
    { label: 'Jefe de producción (recomendado)', value: 'jefe', recommended: true },
    { label: 'El asesor comercial', value: 'comercial' },
    { label: 'No se registra cambio', value: 'no' }
  ]},

  // F. 6.5
  { id: '6.5.software', section: '6.5', text: '¿Qué herramienta se usa para despiece?', type: 'single', options: [
    { label: 'Software de diseño/corte actual', value: 'software' },
    { label: 'Manual en planos', value: 'manual' },
    { label: 'Se integrará al sistema (recomendado)', value: 'sistema', recommended: true }
  ]},
  { id: '6.5.entregables', section: '6.5', text: '¿Qué entregables necesita producción?', type: 'multiple', options: [
    { label: 'Planos de corte y enchape (recomendado)', value: 'corte_enchape', recommended: true },
    { label: 'Planos de armado (recomendado)', value: 'armado', recommended: true },
    { label: 'Etiquetas por pieza', value: 'etiquetas' },
    { label: 'Archivo para máquina (DXF)', value: 'dxf' }
  ]},
  { id: '6.5.version', section: '6.5', text: '¿Cómo se controlan las versiones del despiece?', type: 'single', options: [
    { label: 'Versión numerada y aprobación antes de cortar (recomendado)', value: 'version_aprobacion', recommended: true },
    { label: 'Solo se sobreescribe el archivo', value: 'sobrescribir' }
  ]},

  // G. 6.6
  { id: '6.6.disponibilidad', section: '6.6', text: '¿Cómo se verifica la disponibilidad de material y herrajes?', type: 'single', options: [
    { label: 'Contra pedidos e inventario físico (recomendado)', value: 'pedidos_fisico', recommended: true },
    { label: 'Solo inspección física', value: 'fisico' },
    { label: 'No se verifica formalmente', value: 'no' }
  ]},
  { id: '6.6.registro', section: '6.6', text: '¿Cómo se registra el inicio y fin de cada tarea?', type: 'single', options: [
    { label: 'En el sistema al iniciar y finalizar (recomendado)', value: 'sistema', recommended: true },
    { label: 'En papel y luego se pasa', value: 'papel' },
    { label: 'Solo marca el jefe al final', value: 'jefe' }
  ]},
  { id: '6.6.completado', section: '6.6', text: '¿Qué debe cumplirse para marcar una tarea como completada?', type: 'multiple', options: [
    { label: 'Cantidad correcta y sin faltantes (recomendado)', value: 'cantidad', recommended: true },
    { label: 'Inspección de calidad aprobada (recomendado)', value: 'calidad', recommended: true },
    { label: 'Evidencia fotográfica', value: 'foto' },
    { label: 'Solo terminar la tarea', value: 'solo' }
  ]},
  { id: '6.6.incidencias', section: '6.6', text: '¿Qué incidencias se deben registrar?', type: 'multiple', options: [
    { label: 'Pieza dañada o reproceso (recomendado)', value: 'reproceso', recommended: true },
    { label: 'Material o herraje faltante (recomendado)', value: 'faltante', recommended: true },
    { label: 'Máquina parada', value: 'maquina' },
    { label: 'No se registran incidencias', value: 'no' }
  ]},
  { id: '6.6.cierre', section: '6.6', text: '¿Qué debe exigir el cierre del taller?', type: 'multiple', options: [
    { label: 'Obra finalizada y lista para despacho (recomendado)', value: 'finalizada', recommended: true },
    { label: 'Control de calidad aprobado (recomendado)', value: 'calidad', recommended: true },
    { label: 'Solo una nota de producción', value: 'nota' }
  ]},

  // H. 7.1
  { id: '7.1.checklist', section: '7.1', text: '¿Qué debe incluir la verificación de obra civil?', type: 'multiple', options: [
    { label: 'Niveles y plomos (recomendado)', value: 'niveles', recommended: true },
    { label: 'Puntos eléctricos e hidráulicos (recomendado)', value: 'mep', recommended: true },
    { label: 'Energía, acceso y limpieza (recomendado)', value: 'acceso', recommended: true },
    { label: 'Solo confirmación verbal', value: 'verbal' }
  ]},
  { id: '7.1.evidencia', section: '7.1', text: '¿Cómo se evidencia la verificación?', type: 'single', options: [
    { label: 'Fotos + check de condiciones (recomendado)', value: 'fotos_check', recommended: true },
    { label: 'Solo checkbox', value: 'checkbox' },
    { label: 'Acta firmada con el cliente', value: 'acta' }
  ]},
  { id: '7.1.no_lista', section: '7.1', text: 'Si la obra no está lista, ¿quién asume el retraso?', type: 'single', options: [
    { label: 'Se registra causa y responsable (recomendado)', value: 'registrar', recommended: true },
    { label: 'No se registra', value: 'no' }
  ]},

  // I. 7.2
  { id: '7.2.calidad_items', section: '7.2', text: '¿Qué evalúa el control de calidad?', type: 'multiple', options: [
    { label: 'Acabados y medidas (recomendado)', value: 'acabados', recommended: true },
    { label: 'Herrajes y funcionamiento (recomendado)', value: 'herrajes', recommended: true },
    { label: 'Embalaje e integridad (recomendado)', value: 'embalaje', recommended: true },
    { label: 'Solo un check general', value: 'general' }
  ]},
  { id: '7.2.momento', section: '7.2', text: '¿Cuándo se hace el control de calidad?', type: 'single', options: [
    { label: 'Antes de despacho y después de instalar (recomendado)', value: 'ambos', recommended: true },
    { label: 'Solo antes de despacho', value: 'despacho' },
    { label: 'Solo después de instalar', value: 'instalacion' }
  ]},
  { id: '7.2.firma', section: '7.2', text: '¿Quién firma el control de calidad?', type: 'single', options: [
    { label: 'Calidad y jefe de producción (recomendado)', value: 'calidad_jefe', recommended: true },
    { label: 'Solo el operario', value: 'operario' },
    { label: 'Solo el instalador', value: 'instalador' }
  ]},
  { id: '7.2.transporte', section: '7.2', text: '¿Cómo se controla la carga y el transporte?', type: 'multiple', options: [
    { label: 'Lista de despacho contra carga (recomendado)', value: 'lista', recommended: true },
    { label: 'Fotos del camión/embalaje (recomendado)', value: 'fotos', recommended: true },
    { label: 'Guía o remisión firmada', value: 'guia' },
    { label: 'No se controla', value: 'no' }
  ]},

  // J. 7.3
  { id: '7.3.documentos', section: '7.3', text: '¿Qué documentos se firman en la entrega?', type: 'multiple', options: [
    { label: 'Acta de entrega (recomendado)', value: 'acta', recommended: true },
    { label: 'Remisión (recomendado)', value: 'remision', recommended: true },
    { label: 'Garantía y manual', value: 'garantia' },
    { label: 'Solo nota', value: 'nota' }
  ]},
  { id: '7.3.pago', section: '7.3', text: '¿Quién confirma el pago final?', type: 'single', options: [
    { label: 'Contabilidad con soporte (recomendado)', value: 'contabilidad', recommended: true },
    { label: 'El asesor comercial', value: 'comercial' },
    { label: 'No se controla en este módulo', value: 'no' }
  ]},
  { id: '7.3.pendientes', section: '7.3', text: '¿Cómo se registran los pendientes (punch list)?', type: 'single', options: [
    { label: 'Lista con plazo y responsable (recomendado)', value: 'lista', recommended: true },
    { label: 'Solo una nota general', value: 'nota' },
    { label: 'No se registran pendientes', value: 'no' }
  ]},

  // K. 7.4
  { id: '7.4.manual', section: '7.4', text: '¿Cuándo se entrega el manual de mantenimiento?', type: 'single', options: [
    { label: 'En la entrega formal (recomendado)', value: 'entrega', recommended: true },
    { label: 'En visita posterior', value: 'posterior' },
    { label: 'No se entrega', value: 'no' }
  ]},
  { id: '7.4.seguimiento', section: '7.4', text: '¿Qué seguimiento post-venta se debe registrar?', type: 'multiple', options: [
    { label: 'Llamada a 7–30 días (recomendado)', value: 'llamada', recommended: true },
    { label: 'Garantías y reclamos', value: 'garantia', recommended: true },
    { label: 'Repuestos solicitados', value: 'repuestos' },
    { label: 'No se hace seguimiento', value: 'no' }
  ]},

  // L. Logística
  { id: 'logistica.despacho', section: 'logistica', text: '¿Cómo se planifica el despacho?', type: 'single', options: [
    { label: 'Fecha, vehículo y responsable por proyecto (recomendado)', value: 'detallado', recommended: true },
    { label: 'Solo fecha', value: 'fecha' },
    { label: 'No se planifica formalmente', value: 'no' }
  ]},
  { id: 'logistica.parcial', section: 'logistica', text: '¿Se despacha por partes o todo junto?', type: 'single', options: [
    { label: 'Por áreas/muebles con pendientes (recomendado)', value: 'por_areas', recommended: true },
    { label: 'Siempre todo junto', value: 'todo' },
    { label: 'Según disponibilidad', value: 'disponibilidad' }
  ]},
  { id: 'logistica.costo', section: 'logistica', text: '¿Se imputa el costo de transporte al proyecto?', type: 'single', options: [
    { label: 'Sí, se registra (recomendado)', value: 'si', recommended: true },
    { label: 'No', value: 'no' }
  ]},

  // M. Sistema
  { id: 'sistema.obligatorio', section: 'sistema', text: '¿Qué campos deben ser obligatorios para avanzar de subpaso?', type: 'multiple', options: [
    { label: 'Responsable y fecha/hora (recomendado)', value: 'responsable_fecha', recommended: true },
    { label: 'Evidencia cuando aplique (recomendado)', value: 'evidencia', recommended: true },
    { label: 'Solo el checkbox', value: 'checkbox' }
  ]},
  { id: 'sistema.notificaciones', section: 'sistema', text: '¿Qué notificaciones necesita fábrica?', type: 'multiple', options: [
    { label: 'Material próximo/vencido (recomendado)', value: 'material', recommended: true },
    { label: 'Fecha de entrega próxima (recomendado)', value: 'fecha', recommended: true },
    { label: 'Incidencias y reprocesos', value: 'incidencias' },
    { label: 'No se requieren', value: 'no' }
  ]},
  { id: 'sistema.adjuntos', section: 'sistema', text: '¿Se necesitan fotos/PDF adjuntos?', type: 'single', options: [
    { label: 'Sí, en pasos clave (recomendado)', value: 'si', recommended: true },
    { label: 'No, solo notas', value: 'no' }
  ]},
  { id: 'sistema.permisos', section: 'sistema', text: '¿El operario debe editar solo producción/instalación?', type: 'single', options: [
    { label: 'Sí, solo su etapa (recomendado)', value: 'solo_etapa', recommended: true },
    { label: 'No, puede editar todo', value: 'todo' }
  ]},
  { id: 'sistema.integracion', section: 'sistema', text: '¿Debe integrarse con inventario, compras o contabilidad?', type: 'multiple', options: [
    { label: 'Compras y proveedores (recomendado)', value: 'compras', recommended: true },
    { label: 'Inventario de material', value: 'inventario' },
    { label: 'Contabilidad / costos', value: 'contabilidad' },
    { label: 'No se integra por ahora', value: 'no' }
  ]},
  { id: 'sistema.codigo', section: 'sistema', text: '¿Se usarán códigos QR/barras para piezas o pedidos?', type: 'single', options: [
    { label: 'Sí, etiquetas por pieza (recomendado)', value: 'si', recommended: true },
    { label: 'No, se identifica por texto', value: 'no' }
  ]}
];

/** Respuestas recomendadas (precargadas) para el admin. */
export function recommendedAnswers(): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const q of FACTORY_QUESTIONNAIRE) {
    const rec = q.options.filter((o) => o.recommended).map((o) => o.value);
    if (!rec.length) continue;
    out[q.id] = q.type === 'single' ? rec[0] : rec;
  }
  return out;
}
