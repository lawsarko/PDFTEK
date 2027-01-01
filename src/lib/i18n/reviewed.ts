import ES from "../../i18n/reviewed/es.json";
import ZH_CN from "../../i18n/reviewed/zh-cn.json";

/**
 * Human-reviewed translations, kept in the repository. They always win over the machine
 * translations stored in the database, and the background translator never touches them.
 *
 * Spanish (es): the public website (home, pricing, every tool page, templates, makers, the pages
 * for landlords, freelancers, accountants and small businesses, the Help Center, contact,
 * sign-in/sign-up, terms and privacy), written as natural, neutral Spanish for readers in Spain,
 * Latin America and the US, addressing the reader as "tú".
 *
 * Simplified Chinese (zh-cn): the public website (home, plans, every tool page, templates, makers,
 * the pages for landlords, freelancers, accountants and small businesses, the Help Center, sign-in,
 * contact, terms and privacy), written for readers in mainland China and Singapore.
 *
 * Both also cover the main button and menu labels of the app, so the Help Center's steps match
 * what people see on screen.
 */
export const REVIEWED: Record<string, Record<string, string>> = {
  es: ES as Record<string, string>,
  "zh-cn": ZH_CN as Record<string, string>,
};

/**
 * Per-language style guide and glossary for the machine translator, so text that isn't reviewed
 * (mostly the app's own interface) matches the reviewed pages in tone and terminology.
 * Bump `version` when the guide changes: existing machine translations of that language are then
 * redone in the background (the old text stays visible until each new one is ready).
 */
export const STYLE: Record<string, { version: number; notes: string }> = {
  "zh-cn": {
    version: 2,
    notes: `Write natural Simplified Chinese for readers in mainland China and Singapore, the way a good Chinese SaaS product would say it, never a word-for-word calque of the English. Address the reader as "你" (not "您"). Use full-width Chinese punctuation (，。：；？！“”（）), put a space between Chinese and Latin letters or numbers ("上传 PDF"，"每月 400 个 AI 点数"), and keep prices as in English ($5.99). Keep short buttons short (2–6 characters where possible).
Glossary (use exactly these terms):
- upload / download: 上传 / 下载 · file: 文件 · document: 文档 · tool: 工具 · sign up / sign in: 注册 / 登录 · account: 账号
- workspace: 工作区 · workbench: 工作台 · library: 文档库 · trash: 回收站 · version history: 版本历史 · settings: 设置
- Free plan: 免费版 · Day Pass: 一日通行证 · Pro: Pro · Team (plan): Team · free trial: 免费试用 · Upgrade: 升级
- AI credits: AI 点数 · task: 任务 · Edit PDF: 编辑 PDF · Read PDF: 朗读 PDF · Ask AI: 问 AI · Use AI: 使用 AI
- convert: 转换 ("PDF 转 Word") · merge / split / compress / rotate: 合并 / 拆分 / 压缩 / 旋转 · organize pages: 整理页面 · watermark: 水印 · page numbers: 页码 · protect / unlock: 加密（设置密码）/ 解密（去掉密码）
- redact / redaction: 涂黑 · OCR: OCR（文字识别）· scan: 扫描 / 扫描件 · searchable: 可搜索
- fill a form: 填写表单 · e-signature: 电子签名 · request signatures: 发起签名 · signer: 签署人 · signing link: 签署链接 · bulk send: 批量发送 · template: 模板 · audit trail: 审计记录 · certificate of completion: 签署完成证书
- document request: 文件收集 · one-time code: 一次性验证码 · hand off: 转交 / 工作交接 · check out (lock): 签出
- Clients (feature): 客户 · client portal: 客户门户 · landlord / tenant: 房东 / 租客 · freelancer: 自由职业者 · accountant: 会计师 · small business: 小企业
- lease: 租约 · lease builder: 租约生成器 · invoice maker: 发票生成器 · rent receipt: 租金收据 · inspection report: 验房报告 · engagement letter: 委托书 · NDA: 保密协议
- bank statement: 银行对账单 · transaction: 交易 · balance: 余额 · invoice: 发票 · line item: 明细项目 · receipt: 收据 · spreadsheet: 电子表格 · workbook: 工作簿
- Settings → Billing: 设置 → 账单 · Members: 成员`,
  },
  es: {
    version: 3,
    notes: `Write neutral international Spanish that reads naturally in Spain, Latin America and the US. Address the reader as "tú" (never "usted"), and avoid regionalisms. Prefer short, everyday wording over literal calques from English ("Se acabó volver a teclear cifras", not "No más reescribir cifras").
Glossary (use exactly these terms):
- upload / download: subir / descargar · file: archivo · tool: herramienta · sign up / sign in: registrarse / iniciar sesión
- workspace: espacio de trabajo · workbench: mesa de trabajo · library: biblioteca · trash: papelera · version history: historial de versiones
- Day Pass: Pase de un día · Free plan: Gratis · Pro: Pro · Team (plan): Team · free trial: prueba gratuita · Upgrade (button): Mejorar plan
- AI credits: créditos de IA · task: tarea · Edit PDF: Editar PDF · Read PDF: Leer PDF · Ask AI: Preguntar a la IA
- merge / split / compress / rotate / organize: unir / dividir / comprimir / girar / organizar · watermark: marca de agua · page numbers: números de página
- redact / redaction: censurar / censura · OCR: OCR ("aplicar OCR") · scan: escanear / escaneo · searchable: que se puede buscar
- fill a form: rellenar un formulario · e-signature: firma electrónica · request signature: pedir firma · signer: firmante · audit trail: registro de auditoría · certificate of completion: certificado de finalización
- document request: solicitud de documentos · one-time code: código de un solo uso · hand off: pasar a / traspaso
- bank statement: estado de cuenta (bancario) · transaction: movimiento · balance: saldo · invoice: factura · line item: concepto · receipt: recibo · spreadsheet: hoja de cálculo · workbook: libro
- Settings → Billing: Configuración → Facturación · Members: Miembros
- Phone: móvil · computer: computadora
- landlord / tenant: propietario / inquilino · lease: contrato de alquiler · rent: renta · deposit: depósito · lease builder: generador de contratos de alquiler · inspection report: informe de inspección
- freelancer: freelancer · accountant: contador · bookkeeper: tenedor de libros · small business: pequeña empresa · engagement letter: carta de encargo · NDA: acuerdo de confidencialidad
- template: plantilla · maker: generador · checklist: lista de documentos · signing link: enlace de firma · bulk send: envío masivo · Clients (feature): Clientes · client portal: portal de clientes
- Use AI: Usar la IA · Free PDF Tools: Herramientas PDF gratis · Start free: Empieza gratis`,
  },
};
