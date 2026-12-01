/**
 * 准入王朝 · 医疗福利版 (MAD3-v1) — 纯逻辑核心引擎 (engine.js)
 * 无 DOM / 无外部 npm 依赖，浏览器 ES Module 与 Node.js 共用。
 * 所有名称、机构、价格、患者数与市场份额均为虚构或游戏化估算，仅用于研究与模拟。
 */

export const MAX_QUARTERS = 12;

export const SCORING_CONFIG = Object.freeze({
  version: 'MAD3-v1',
  score_scale: [0, 100],
  tie_band_points: 1.0,
  weights: {
    operating_profit: 0.35,
    patient_share: 0.25,
    clinic_economics: 0.20,
    no_st_access: 0.20,
  },
  normalization_bounds: {
    operating_profit_usd: [0, 260000000],
    q12_patient_share_pct: [0, 32],
    clinic_margin_per_injection_usd: [0, 160],
    clinic_satisfaction: [0, 100],
    q12_no_st_pct: [0, 100],
  },
  contract_execution_base_cost_per_quarter_usd: {
    gpo_per_contract: 1500000,
    mso_per_contract: 1200000,
    payer_per_contract: 700000,
  },
});

export const PUBLIC_MARKETS = Object.freeze([
  { id: 'M0', commercial_pct: 45, gpo_reach_pct: 60, mso_reach_pct: 35, implementation_cost_mult: 1.00 },
  { id: 'M1', commercial_pct: 30, gpo_reach_pct: 85, mso_reach_pct: 20, implementation_cost_mult: 0.90 },
  { id: 'M2', commercial_pct: 35, gpo_reach_pct: 55, mso_reach_pct: 65, implementation_cost_mult: 1.00 },
  { id: 'M3', commercial_pct: 65, gpo_reach_pct: 50, mso_reach_pct: 20, implementation_cost_mult: 1.25 },
  { id: 'M4', commercial_pct: 40, gpo_reach_pct: 40, mso_reach_pct: 20, implementation_cost_mult: 1.60 },
]);

export const EVIDENCE_TAGS = Object.freeze({
  OBSERVED: 'Observed',
  DERIVED: 'Derived',
  SIMULATED: 'Simulated',
  ASSUMPTION: 'Assumption',
  UNKNOWN: 'Unknown',
});

export const ALLOWED_LOBS = Object.freeze([
  'Commercial',
  'Medicare Advantage',
  'Managed Medicaid',
  'Traditional Medicare FFS',
]);

export const ALLOWED_ARCHETYPES = Object.freeze([
  'PERSP-01',
  'PERSP-02',
  'PERSP-03',
  'PERSP-04',
  'PERSP-05',
  'PERSP-06',
]);

export const CANONICAL_STATUSES = Object.freeze([
  'preferred_no_st',
  'pa_only',
  'step_bev',
  'step_aflibercept_any',
  'step_aflibercept_all',
  'launch_review',
  'exception_only',
  'coding_review_only',
  'not_dme_indicated',
  'Unknown',
]);

export const STATUS_LABELS = Object.freeze({
  preferred_no_st: '优选无 ST',
  pa_only: '仅需 PA',
  step_bev: '须先用分装贝伐',
  step_aflibercept_any: '须先用优选 aflibercept（任一）',
  step_aflibercept_all: '须先用优选 aflibercept（全部）',
  launch_review: '上市审查期',
  exception_only: '仅限例外',
  coding_review_only: '仅编码审单（零 PA/ST）',
  not_dme_indicated: '不可用（无 DME 适应症）',
  Unknown: 'Unknown（信息不足无法判定）',
});

export const DRUG_CATEGORY_ALIASES = Object.freeze({
  novel_long_acting: 'novel_long_acting',
  compounded_bevacizumab: 'compounded_bevacizumab',
  repackaged_bevacizumab: 'compounded_bevacizumab',
  aflibercept_2mg: 'aflibercept_2mg',
  aflibercept_2mg_reference: 'aflibercept_2mg',
  aflibercept_high_dose: 'aflibercept_high_dose',
  dual_target_antibody: 'dual_target_antibody',
  bispecific_antibody: 'dual_target_antibody',
  aflibercept_biosimilar_a: 'aflibercept_biosimilar_a',
  aflibercept_biosimilar_contracted: 'aflibercept_biosimilar_a',
  aflibercept_biosimilar_b: 'aflibercept_biosimilar_b',
  aflibercept_biosimilar_c: 'aflibercept_biosimilar_c',
  aflibercept_biosimilar_late: 'aflibercept_biosimilar_b',
  ranibizumab: 'ranibizumab',
  ranibizumab_class: 'ranibizumab',
  ranibizumab_biosimilar: 'ranibizumab_biosimilar',
});

/**
 * 内部药品目录：明确区分“获批 DME 适应症”与“超说明书前置治疗资格”，且标明玩家药总体非劣效、亚组优效设定
 */
export const DRUGS = Object.freeze({
  OCULONG_16: {
    id: 'OCULONG_16',
    name: 'OcuLong-16（长视宁 · 虚构新分子）',
    category: 'novel_long_acting',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    overall_efficacy: 'non_inferior_to_aflibercept_2mg',
    subgroup_advantage: 'BCVA <= 20/50 亚组优效且长效 Q12W–Q16W 减负',
    launch_quarter: 1,
    wac: 2150,
    doses_per_year: 5.2,
  },
  COMPOUNDED_BEV: {
    id: 'COMPOUNDED_BEV',
    name: '分装贝伐珠单抗',
    category: 'compounded_bevacizumab',
    has_dme_indication: false,
    off_label_dme_prerequisite_eligible: true,
    launch_quarter: 1,
    wac: 55,
    doses_per_year: 9.5,
  },
  AFLIBERCEPT_2MG: {
    id: 'AFLIBERCEPT_2MG',
    name: 'aflibercept 2 mg 参照药',
    category: 'aflibercept_2mg',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 1,
    wac: 1850,
    doses_per_year: 8.5,
  },
  AFLIBERCEPT_HD: {
    id: 'AFLIBERCEPT_HD',
    name: 'aflibercept 高剂量版',
    category: 'aflibercept_high_dose',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 1,
    wac: 2625,
    doses_per_year: 5.0,
  },
  DUAL_TARGET_AB: {
    id: 'DUAL_TARGET_AB',
    name: '双靶点抗体',
    category: 'dual_target_antibody',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 1,
    wac: 2190,
    doses_per_year: 5.2,
  },
  AFLIBERCEPT_BIOSIM_A: {
    id: 'AFLIBERCEPT_BIOSIM_A',
    name: 'aflibercept 生物类似药 A',
    category: 'aflibercept_biosimilar_a',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 1,
    first_asp_quarter: 3,
    first_asp_date: '2026-07-01',
    wac: 1490,
    doses_per_year: 8.5,
    ira_eligible: true,
  },
  AFLIBERCEPT_BIOSIM_B: {
    id: 'AFLIBERCEPT_BIOSIM_B',
    name: 'aflibercept 生物类似药 B',
    category: 'aflibercept_biosimilar_b',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 4,
    first_asp_quarter: 6,
    first_asp_date: '2027-04-01',
    wac: 1180,
    doses_per_year: 8.5,
    ira_eligible: true,
  },
  AFLIBERCEPT_BIOSIM_C: {
    id: 'AFLIBERCEPT_BIOSIM_C',
    name: 'aflibercept 生物类似药 C',
    category: 'aflibercept_biosimilar_c',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 7,
    first_asp_quarter: 9,
    first_asp_date: '2028-01-01', // 超出 2027-12-31 截止日，展示不适用 IRA 8% 情形
    wac: 980,
    doses_per_year: 8.5,
    ira_eligible: false,
  },
  RANIBIZUMAB: {
    id: 'RANIBIZUMAB',
    name: 'ranibizumab 参照药',
    category: 'ranibizumab',
    has_dme_indication: true,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 1,
    wac: 1130,
    doses_per_year: 9.2,
  },
  RANIBIZUMAB_BIOSIM_NODME: {
    id: 'RANIBIZUMAB_BIOSIM_NODME',
    name: 'ranibizumab 生物类似药（无 DME 适应症）',
    category: 'ranibizumab_biosimilar',
    has_dme_indication: false,
    off_label_dme_prerequisite_eligible: false,
    launch_quarter: 1,
    wac: 890,
    doses_per_year: 9.2,
  },
});

export const CONSTANTS = Object.freeze({
  INITIAL_WAC: 2150,
  INITIAL_CASH_RESERVE: 45000000, // $45M 初始商业化周转资金（游戏化估算）
  MIN_WAC: 1400,
  MAX_WAC: 2700,
  MAX_WAC_CHANGE_PCT: 0.12,
  MEDICARE_STATUTORY_ADDON: 0.06,
  MEDICARE_SEQUESTER_RATE: 0.02, // 2% 作用于 80% 联邦支付份额 => 1.06 * (1 - 0.016) = 1.04304
  MEDICARE_SEQUESTER_EFFECTIVE: 0.02 * 0.8,
  IRA_BIOSIMILAR_ADDON: 0.08,
  IRA_DURATION_QUARTERS: 20, // 5 年
  IRA_START_DATE: '2022-10-01',
  IRA_END_DATE: '2027-12-31',
  MEDICAID_STATUTORY_REBATE: 0.231,
  WHOLESALER_FEE_RATE: 0.015,
  ASP_LAG_QUARTERS: 2,
  TOTAL_DME_TREATED_PATIENTS: 120000, // 全市场当季需要治疗的 DME 患者统一单一分母（去重）
  PLAYER_DOSES_PER_QUARTER: 1.30, // Q12W-Q16W 长效：约 5.2 针/年
  COMPETITOR_AVG_DOSES_PER_QUARTER: 2.02, // 竞品均值：约 8.08 针/年
  JCODE_PERMANENT_QUARTER: 3, // Q1-Q2 临时杂项码 J3590，Q3 获批永久 J-code
  MA_LOOKBACK_DAYS: 365, // 42 CFR §422.136 法定至少 365 天回溯
  BCVA_WAIVER_RATIO: 20 / 50,
  SCORE_TARGETS: {
    operatingProfitUsd: SCORING_CONFIG.normalization_bounds.operating_profit_usd[1],
    patientShare: SCORING_CONFIG.normalization_bounds.q12_patient_share_pct[1] / 100,
    clinicProfitPerDose: SCORING_CONFIG.normalization_bounds.clinic_margin_per_injection_usd[1],
  },
});

/**
 * 六大虚构 Payer 原型（基础占比权重用于非商业/商业内部分配，患者数由当前市场 commercial_pct 动态算出并严格合计 120,000）
 */
export const PAYER_PROFILES = Object.freeze([
  {
    id: 'PAYER-01',
    name: '星辰全国商保 (虚构)',
    archetype: 'PERSP-01',
    line_of_business: 'Commercial',
    within_group_weight: 210 / 505,
    commercial_markup: 1.14, // 游戏化估算：Commercial 买赠合同价常高于 Medicare ASP+6%
    base_review_quarters: 2,
    description: '成本最小化型：默认强制先用分装贝伐珠单抗；有商业返利时降为仅需 PA，但无循证头对头+亚组证据不能获优选无 ST。',
  },
  {
    id: 'PAYER-03',
    name: '寰宇企业商业健保 (虚构)',
    archetype: 'PERSP-03',
    line_of_business: 'Commercial',
    within_group_weight: 185 / 505,
    commercial_markup: 1.135,
    base_review_quarters: 2,
    description: '广覆盖+年剂量上限+上市审查期管控型：审查期后若签约或定价合理可享优选无 ST，限 <=12 针/年/眼。',
  },
  {
    id: 'PAYER-04',
    name: '远景专科商业健康 (虚构)',
    archetype: 'PERSP-04',
    line_of_business: 'Commercial',
    within_group_weight: 110 / 505,
    commercial_markup: 1.15,
    base_review_quarters: 1,
    description: '长效与解剖学指标驱动型：认可 Q12W–Q16W，签约或有长效证据即可优选无 ST。',
  },
  {
    id: 'PAYER-02',
    name: '蓝盾社区医疗补助 (虚构)',
    archetype: 'PERSP-02',
    line_of_business: 'Managed Medicaid',
    within_group_weight: 145 / 695,
    commercial_markup: 0.99,
    base_review_quarters: 2,
    description: '参照药+选定生物类似药签约型：未签约新分子须先试优选 aflibercept（任一）。',
  },
  {
    id: 'PAYER-05',
    name: '金盾银发优享计划 (虚构)',
    archetype: 'PERSP-05',
    line_of_business: 'Medicare Advantage',
    within_group_weight: 240 / 695,
    commercial_markup: 1.04304, // 游戏化估算：假设签约 MA 诊所参照 FFS 基准结算（非法定强制）
    base_review_quarters: 1,
    description: 'MA 合规护栏型：严格遵守 42 CFR §422.136，ST 仅限新启用患者且保留 365 天付费理赔回溯。',
  },
  {
    id: 'PAYER-06',
    name: '联邦传统医保区域管理方 (虚构)',
    archetype: 'PERSP-06',
    line_of_business: 'Traditional Medicare FFS',
    within_group_weight: 310 / 695,
    commercial_markup: 1.04304, // 法定 ASP+6% 对 80% 联邦部分扣减 2% sequester
    base_review_quarters: 0,
    description: '传统 Medicare FFS (MAC)：法定零 PA、零 ST，仅核验 DME 适应症与 HCPCS/侧别/浪费编码。',
  },
]);

export const GPO_CATALOG = Object.freeze([
  {
    id: 'GPO-1',
    name: '全美视网膜采购联盟 (虚构 GPO-1)',
    gpo_internal_weight: 0.56,
    rule_type: 'share',
    description: '按该 GPO 内部实际在治患者份额达标兑现折扣。',
    tiers: [
      { tier: 0, label: '未签约（标准进货）', discount: 0.01, min_share: 0, share_bonus: 0 },
      { tier: 1, label: '基础准入档 (需 GPO-1 内份额 >= 6%)', discount: 0.06, min_share: 0.06, share_bonus: 0.03 },
      { tier: 2, label: '优选推进档 (需 GPO-1 内份额 >= 11%)', discount: 0.11, min_share: 0.11, share_bonus: 0.07 },
      { tier: 3, label: '核心排他深折扣档 (需 GPO-1 内份额 >= 16%)', discount: 0.17, min_share: 0.16, share_bonus: 0.13 },
    ],
  },
  {
    id: 'GPO-2',
    name: '聚星眼科供应链协会 (虚构 GPO-2)',
    gpo_internal_weight: 0.44,
    rule_type: 'volume',
    description: '按该 GPO 内部实际采购针数达标兑现折扣。',
    tiers: [
      { tier: 0, label: '未签约（标准进货）', discount: 0.01, min_units: 0, share_bonus: 0 },
      { tier: 1, label: '入门量级档 (需实际 >= 2,000 针)', discount: 0.05, min_units: 2000, share_bonus: 0.025 },
      { tier: 2, label: '区域放量档 (需实际 >= 4,000 针)', discount: 0.10, min_units: 4000, share_bonus: 0.06 },
      { tier: 3, label: '全国深折扣档 (需实际 >= 6,200 针)', discount: 0.16, min_units: 6200, share_bonus: 0.11 },
    ],
  },
]);

export const MSO_CATALOG = Object.freeze([
  {
    id: 'MSO-1',
    name: '顶峰视网膜医疗集团 (虚构 PE 背景 MSO-1)',
    mso_internal_weight: 14 / 35,
    pe_backed: true,
    description: '私募控股扩张型集团，按实际集团内治疗患者份额达标兑现返利（集团外患者不享此增益）。',
    tiers: [
      { tier: 0, label: '未签约', rebate: 0.0, min_share: 0, protocol_preferred: false, share_lift: 0 },
      { tier: 1, label: '协议准入档 (需 MSO 内份额 >= 10%)', rebate: 0.06, min_share: 0.10, protocol_preferred: false, share_lift: 0.055 },
      { tier: 2, label: '集团协议首选档 (需 MSO 内份额 >= 17%)', rebate: 0.11, min_share: 0.17, protocol_preferred: true, share_lift: 0.135 },
    ],
  },
  {
    id: 'MSO-2',
    name: '太平洋眼科管理网络 (虚构 MSO-2)',
    mso_internal_weight: 11 / 35,
    pe_backed: false,
    description: '偏重循证的区域眼科联盟，按实际集团内份额达标兑现返利。',
    tiers: [
      { tier: 0, label: '未签约', rebate: 0.0, min_share: 0, protocol_preferred: false, share_lift: 0 },
      { tier: 1, label: '临床协作档 (需 MSO 内份额 >= 10%)', rebate: 0.05, min_share: 0.10, protocol_preferred: false, share_lift: 0.05 },
      { tier: 2, label: '集团协议首选档 (需 MSO 内份额 >= 17%)', rebate: 0.09, min_share: 0.17, protocol_preferred: true, share_lift: 0.12 },
    ],
  },
  {
    id: 'MSO-3',
    name: '阳光地带眼科联盟 (虚构 PE 背景 MSO-3)',
    mso_internal_weight: 10 / 35,
    pe_backed: true,
    description: '高流转诊所网络，按实际集团内份额达标兑现返利。',
    tiers: [
      { tier: 0, label: '未签约', rebate: 0.0, min_share: 0, protocol_preferred: false, share_lift: 0 },
      { tier: 1, label: '区域优选档 (需 MSO 内份额 >= 10%)', rebate: 0.06, min_share: 0.10, protocol_preferred: false, share_lift: 0.05 },
      { tier: 2, label: '集团协议首选档 (需 MSO 内份额 >= 17%)', rebate: 0.10, min_share: 0.17, protocol_preferred: true, share_lift: 0.125 },
    ],
  },
]);

export const PAYER_REBATE_TIERS = Object.freeze([
  { tier: 0, label: '不签医疗福利返利', rebate: 0.0 },
  { tier: 1, label: '温和返利 (6%)', rebate: 0.06 },
  { tier: 2, label: '强力优选返利 (12%)', rebate: 0.12 },
]);

export const HUB_LEVELS = Object.freeze([
  { level: 0, label: '基础热线（无专职支持）', quarterly_cost: 0, pa_retention_bonus: 0, denial_reduction: 0, dso_reduction: 0 },
  { level: 1, label: '标准报销支持中心', quarterly_cost: 1200000, pa_retention_bonus: 0.10, denial_reduction: 0.03, dso_reduction: 7 },
  { level: 2, label: '全流程电子 PA 与理赔护航中心', quarterly_cost: 2400000, pa_retention_bonus: 0.20, denial_reduction: 0.06, dso_reduction: 14 },
  { level: 3, label: '现场驻点账务与申诉专家组', quarterly_cost: 3800000, pa_retention_bonus: 0.28, denial_reduction: 0.08, dso_reduction: 20 },
]);

export const REP_LEVELS = Object.freeze([
  { level: 1, label: '精干医学联络团队 (15人)', quarterly_cost: 1500000, pull_through_bonus: 0.0 },
  { level: 2, label: '重点区域学术推广队 (35人)', quarterly_cost: 3200000, pull_through_bonus: 0.04 },
  { level: 3, label: '全国视网膜商业化团队 (60人)', quarterly_cost: 5200000, pull_through_bonus: 0.08 },
  { level: 4, label: '全渠道饱和覆盖团队 (90人)', quarterly_cost: 7600000, pull_through_bonus: 0.11 },
]);

export const EVIDENCE_CATALOG = Object.freeze([
  {
    id: 'EV_DURABILITY',
    name: 'Q12W–Q16W 长效维持扩展分析',
    cost: 4000000,
    duration_quarters: 1,
    description: '立项扣减现金 $4.0M，1 季后生效：强化长效给药间隔真实持久性，加快 PERSP-03/04 认可。',
  },
  {
    id: 'EV_SUBGROUP',
    name: 'BCVA <= 20/50 亚组优效临床研究',
    cost: 5500000,
    duration_quarters: 1,
    description: '立项扣减现金 $5.5M，1 季后生效：支持向 PERSP-01 申请严重基线视力损伤豁免。',
  },
  {
    id: 'EV_HEAD_TO_HEAD',
    name: '对比 aflibercept 参照药头对头试验',
    cost: 9000000,
    duration_quarters: 2,
    description: '立项扣减现金 $9.0M，2 季后生效：完成后显著提升摆脱“先用分装贝伐/优选 aflibercept”能力。',
  },
  {
    id: 'EV_RWD',
    name: '真实世界安全性与双侧依从性队列',
    cost: 3500000,
    duration_quarters: 1,
    description: '立项扣减现金 $3.5M，1 季后生效：降低临床疑虑并缩短上市审查期。',
  },
]);

export const EVENTS_CATALOG = Object.freeze([
  {
    id: 'EVT_JCODE_MILESTONE',
    title: '永久 J-code 获批与编码切换',
    min_quarter: 3,
    max_quarter: 3,
    priority: 100,
    description: 'CMS 季度 HCPCS 周期正式核发本品永久 J-code（替代上市初期杂项编码 J3590），部分商保系统切换需磨合。',
    choices: [
      { id: 'A', label: '投入 $1.5M 开展全国账务编码切换培训（压低拒付率，提升诊所满意度）', cost: 1500000, effects: { denial_mod: -0.02, satisfaction_delta: 6 } },
      { id: 'B', label: '常规发布编码通告（零额外预算，自然消化切换期）', cost: 0, effects: { denial_mod: 0.0, satisfaction_delta: 2 } },
    ],
  },
  {
    id: 'EVT_BEVACIZUMAB_SHORTAGE',
    title: '503B 无菌分装厂停产导致分装贝伐断供',
    min_quarter: 2,
    max_quarter: 5,
    description: '多家 503B 机构因 USP <797> 检查暂停供货，部分地区分装贝伐珠单抗出现 2 个季度短缺。',
    choices: [
      { id: 'A', label: '启动紧急供应短缺豁免外呼，协助诊所提交 PA 豁免（花费 $2.0M）', cost: 2000000, effects: { bevacizumab_shortage_quarters: 2, satisfaction_delta: 5 } },
      { id: 'B', label: '不额外花钱也无临时补折，仅依靠系统短缺豁免自然承接', cost: 0, effects: { bevacizumab_shortage_quarters: 2, satisfaction_delta: 1 } },
      { id: 'C', label: '提供限时 GPO 补充采购折让 (+3% 1季)，抢占断供替代份额（2季后压低 ASP）', cost: 0, effects: { bevacizumab_shortage_quarters: 2, temp_gpo_discount: 0.03 } },
    ],
  },
  {
    id: 'EVT_MSO_MERGER',
    title: 'PE 背景 MSO 并购扩张',
    min_quarter: 4,
    max_quarter: 7,
    description: 'MSO-1（顶峰视网膜医疗集团）获私募增资并购区域眼科集团，市场 MSO 覆盖触达占比提升 +5%！',
    choices: [
      { id: 'A', label: '投入 $1.2M 配合新并入诊所完成协议对接', cost: 1200000, effects: { mso_merger_boost_pct: 5, satisfaction_delta: 4 } },
      { id: 'B', label: '保持既有合同架构不动，自然吸收并购后的诊所权重扩张', cost: 0, effects: { mso_merger_boost_pct: 5, satisfaction_delta: 0 } },
      { id: 'C', label: '投入 $0.8M 巩固独立 GPO-2 诊所阵地', cost: 800000, effects: { mso_merger_boost_pct: 5, gpo2_bonus: 0.015, satisfaction_delta: 2 } },
    ],
  },
  {
    id: 'EVT_PAYER_STEP_SHIFT',
    title: '商业 Payer 将 Step 1 从分装贝伐改组为指定 aflibercept',
    min_quarter: 5,
    max_quarter: 8,
    description: '随着生物类似药降价，星辰商保 (PAYER-01) 收紧条款，未豁免品种须先试用优选 aflibercept 阵营。',
    choices: [
      { id: 'A', label: '投入 $2.5M 强化医学证据与 PA 申诉支持包', cost: 2500000, effects: { payer_step_shift: true, pa_override_boost: 0.08, satisfaction_delta: 3 } },
      { id: 'B', label: '维持现行合同与报价结构，不主动变更签约或追加费用', cost: 0, effects: { payer_step_shift: true, satisfaction_delta: 0 } },
    ],
  },
  {
    id: 'EVT_COMPETITOR_SAFETY',
    title: '竞品长效药曝出罕见眼内炎症安全信号',
    min_quarter: 6,
    max_quarter: 9,
    description: '市场传出双靶点抗体真实世界玻璃体炎病例报告，视网膜专家重新评估安全与长效平衡。',
    choices: [
      { id: 'A', label: '投入 $1.8M 发布本品上市后安全监测教育，放大临床信任', cost: 1800000, effects: { competitor_safety_hit: 0.032, satisfaction_delta: 5 } },
      { id: 'B', label: '常规医学沟通（零额外预算）', cost: 0, effects: { competitor_safety_hit: 0.02, satisfaction_delta: 1 } },
    ],
  },
  {
    id: 'EVT_GUIDELINE_UPDATE',
    title: '眼科学会更新 DME 临床实践指南',
    min_quarter: 7,
    max_quarter: 10,
    description: '新版指南明确建议对 BCVA <= 20/50 患者优先考虑长效抗 VEGF 疗法以减少注射负担。',
    choices: [
      { id: 'A', label: '资助 $1.5M 指南宣贯与 PA 模板更新工具包（提高临床例外豁免率）', cost: 1500000, effects: { pa_override_boost: 0.09 } },
      { id: 'B', label: '仅靠现有团队宣贯（零额外预算）', cost: 0, effects: { pa_override_boost: 0.02 } },
    ],
  },
  {
    id: 'EVT_ASP_EROSION_BACKLASH',
    title: 'ASP 下滑叠加生物类似药降价引发诊所利润抱怨',
    min_quarter: 8,
    max_quarter: 11,
    description: '两季 ASP 滞后叠加 aflibercept 生物类似药价格战，诊所反映高价药进销差价承压。',
    choices: [
      { id: 'A', label: '向 GPO 提供 1 季临时进货补贴 (+4% 折扣，短期救诊所但 2 季后拉低 ASP)', cost: 0, effects: { temp_gpo_discount: 0.04, satisfaction_delta: 6 } },
      { id: 'B', label: '保持价格纪律不发补贴，靠现有机制消化诊所反馈', cost: 0, effects: { satisfaction_delta: -4 } },
      { id: 'C', label: '投入 $1.8M 优化账务现金流与拒付申诉支持', cost: 1800000, effects: { denial_mod: -0.015, satisfaction_delta: 3 } },
    ],
  },
  {
    id: 'EVT_MAC_AUDIT_SCRUTINY',
    title: 'MAC 发起眼内注射侧别与 JW/JZ 浪费修饰符合规抽查',
    min_quarter: 9,
    max_quarter: 11,
    description: '传统 Medicare FFS 区域管理方加强 CPT 67028 与 RT/LT/50、JW/JZ 编码核验。',
    choices: [
      { id: 'A', label: '投入 $1.0M 发布单支预充装与 JW/JZ 合规核对清单', cost: 1000000, effects: { denial_mod: -0.01, satisfaction_delta: 4 } },
      { id: 'B', label: '常规发布编码提示文档（零额外预算）', cost: 0, effects: { satisfaction_delta: -1 } },
    ],
  },
]);

/**
 * 纯 JS 同步 SHA-256（零依赖且浏览器与 Node 完全一致），用于 MAD3-market|<seed> 统一市场生成
 */
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256Bytes(str) {
  const utf8 = new TextEncoder().encode(str);
  const bitLen = utf8.length * 8;
  const padLen = ((utf8.length + 8) >> 6) + 1;
  const blocks = new Uint8Array(padLen * 64);
  blocks.set(utf8);
  blocks[utf8.length] = 0x80;
  const view = new DataView(blocks.buffer);
  view.setUint32(blocks.length - 4, bitLen >>> 0, false);
  view.setUint32(blocks.length - 8, Math.floor(bitLen / 0x100000000), false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const W = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < blocks.length; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) outView.setUint32(i * 4, H[i], false);
  return out;
}

/**
 * 统一市场生成器：对 UTF-8 字符串 "MAD3-market|" + 十进制种子求 SHA-256
 * 取前 5 个不重叠 16 位大端无符号整数 / 65536 得 u0..u4
 */
export function generateMarketFromSeed(seed) {
  const decSeed = String(Math.trunc(Number(seed)));
  const digest = sha256Bytes(`MAD3-market|${decSeed}`);
  const dv = new DataView(digest.buffer);
  const u0 = dv.getUint16(0, false) / 65536;
  const u1 = dv.getUint16(2, false) / 65536;
  const u2 = dv.getUint16(4, false) / 65536;
  const u3 = dv.getUint16(6, false) / 65536;
  const u4 = dv.getUint16(8, false) / 65536;

  const baseIdx = Math.floor(5 * u0);
  const base = PUBLIC_MARKETS[baseIdx];
  return {
    id: `${base.id}-S${decSeed}`,
    base_market_id: base.id,
    commercial_pct: clamp(base.commercial_pct + (Math.floor(11 * u1) - 5), 5, 95),
    gpo_reach_pct: clamp(base.gpo_reach_pct + (Math.floor(11 * u2) - 5), 5, 95),
    mso_reach_pct: clamp(base.mso_reach_pct + (Math.floor(11 * u3) - 5), 5, 95),
    implementation_cost_mult: round2(clamp(base.implementation_cost_mult + (Math.floor(21 * u4) - 10) / 100, 0.5, 2.5)),
    source: 'seed_generated',
  };
}

export function validateMarketScenario(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('市场对象无效');
  const commercial = Number(raw.commercial_pct);
  const gpo = Number(raw.gpo_reach_pct);
  const mso = Number(raw.mso_reach_pct);
  const mult = Number(raw.implementation_cost_mult);
  if (
    !Number.isFinite(commercial) || commercial < 0 || commercial > 100 ||
    !Number.isFinite(gpo) || gpo < 0 || gpo > 100 ||
    !Number.isFinite(mso) || mso < 0 || mso > 100 ||
    !Number.isFinite(mult) || mult <= 0
  ) {
    throw new Error(`市场参数不合法: ${JSON.stringify(raw)}`);
  }
  return {
    id: String(raw.id || 'CUSTOM'),
    commercial_pct: commercial,
    gpo_reach_pct: gpo,
    mso_reach_pct: mso,
    implementation_cost_mult: round2(mult),
    source: 'fixed_scenario',
  };
}

/**
 * 为玩家生成开局市场简报（含四项信号及各自一句中文决策含义，不显示预测冠军）
 */
export function buildMarketBrief(market) {
  const g = market.gpo_reach_pct / 100;
  const m = market.mso_reach_pct / 100;
  const overlapPct = round2(Math.min(g, m) * 0.5 * 100);
  const unionPct = round2((g + m) * 100 - overlapPct);
  const execBase = SCORING_CONFIG.contract_execution_base_cost_per_quarter_usd;

  return {
    market_id: market.id,
    commercial_pct: market.commercial_pct,
    gpo_reach_pct: market.gpo_reach_pct,
    mso_reach_pct: market.mso_reach_pct,
    gpo_mso_overlap_pct: overlapPct,
    channel_union_pct: unionPct,
    implementation_cost_mult: market.implementation_cost_mult,
    estimated_exec_costs_per_quarter: {
      two_gpo: Math.round(2 * execBase.gpo_per_contract * market.implementation_cost_mult),
      three_mso: Math.round(3 * execBase.mso_per_contract * market.implementation_cost_mult),
      three_commercial_payers: Math.round(3 * execBase.payer_per_contract * market.implementation_cost_mult),
    },
    signals: [
      {
        label: `商业患者占比 ${market.commercial_pct}%`,
        meaning: '商业渠道买赠报销加成更高；商业患者占比高时，放开商业限制与 Payer 返利的影响力上升，反之 Medicare/Medicaid 对进货低价更敏感。',
      },
      {
        label: `GPO 可触达人群 ${market.gpo_reach_pct}%（与 MSO 重叠约 ${overlapPct}%，去重并集 ${unionPct}%）`,
        meaning: 'GPO 覆盖面越广，深折扣越容易覆盖多数诊所并跨过放量门槛，但两季后对全盘 ASP 的下拉也更明显。',
      },
      {
        label: `MSO 实际控制人群 ${market.mso_reach_pct}%`,
        meaning: 'MSO 协议首选仅拉动集团内患者，集团外无法享受；控制度越高越值得承担集团份额合同与执行成本。',
      },
      {
        label: `合同执行成本倍率 ${market.implementation_cost_mult.toFixed(2)}×（基准：GPO $1.5M/家·季、MSO $1.2M/家·季、Payer $0.7M/家·季）`,
        meaning: '倍率越高，多头签约越吞噬现金流与扣费后净收益；低覆盖叠加高执行成本时，少签或精简签约反而能保住资金周转。',
      },
    ],
  };
}

export function nextRandom(state) {
  let t = (state.rngState += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeTriBool(val) {
  if (val === true || val === false) return val;
  if (val === null || val === undefined || val === '') return null;
  const s = String(val).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'no') return false;
  if (s === 'unknown') return 'Unknown';
  return 'Invalid';
}

function parseBcvaSnellen(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return null;
  const s = String(raw).trim();
  if (s.toLowerCase() === 'unknown') return 'Unknown';
  const m = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (!m) return 'Unknown';
  const num = Number(m[1]);
  const den = Number(m[2]);
  if (!Number.isFinite(num) || !Number.isFinite(den) || num <= 0 || den <= 0) return 'Unknown';
  return { raw: s, num, den, ratio: num / den };
}

function parseDaysAgo(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return null;
  const s = String(raw).trim();
  if (s.toLowerCase() === 'unknown') return 'Unknown';
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return 'Unknown';
  return n;
}

function normalizeShortage(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return null;
  if (raw === true) return 'compounded_bevacizumab';
  if (raw === false) return 'none';
  const s = String(raw).trim().toLowerCase();
  if (s === 'unknown') return 'Unknown';
  if (s === 'none' || s === 'false' || s === '0') return 'none';
  return DRUG_CATEGORY_ALIASES[s] || s;
}

function unknownDecision(reason) {
  return {
    status: 'Unknown',
    pa: 'Unknown',
    st: 'Unknown',
    prerequisites: [],
    logic: reason,
    exceptions: [],
    confidence: 'Unknown',
    evidence_tag: EVIDENCE_TAGS.UNKNOWN,
  };
}

/**
 * 单独导出的 Payer 决策函数 (MAD3-v1：修复 D02 MA 缺失病史、D03 单药短缺不误清多药清单)
 */
export function decide(payer, drug, quarter, context = {}) {
  const ctx = context || {};
  const archetype = payer && payer.archetype;
  const lob = payer && payer.line_of_business;
  const rawCat = drug && (drug.category || drug.drug_category);
  const drugCat = DRUG_CATEGORY_ALIASES[String(rawCat || '').trim()] || null;
  const hasDme = normalizeTriBool(drug && drug.has_dme_indication);
  const contractedRaw = ctx.contracted === undefined ? false : normalizeTriBool(ctx.contracted);
  const q = Number(quarter);

  if (
    !payer ||
    !drug ||
    !ALLOWED_ARCHETYPES.includes(archetype) ||
    !ALLOWED_LOBS.includes(lob) ||
    !drugCat ||
    hasDme === null ||
    hasDme === 'Unknown' ||
    hasDme === 'Invalid' ||
    contractedRaw === 'Invalid' ||
    !Number.isInteger(q) ||
    q < 1
  ) {
    return unknownDecision('输入原型、业务线、药品类别、DME 适应症或季度缺失/超出范围，保留 Unknown。');
  }

  if (archetype === 'PERSP-06' && lob !== 'Traditional Medicare FFS') {
    return unknownDecision('PERSP-06 仅适用于 Traditional Medicare FFS (MAC)，与传入业务线矛盾，保留 Unknown。');
  }
  if (lob === 'Traditional Medicare FFS' && archetype !== 'PERSP-06') {
    return unknownDecision('Traditional Medicare FFS 仅对应 MAC 原型 PERSP-06，与其他原型矛盾，保留 Unknown。');
  }

  const allowOffLabelBev =
    drugCat === 'compounded_bevacizumab' &&
    (drug.off_label_dme_prerequisite_eligible === true || ctx.allow_off_label_compounded_bev === true);

  if (hasDme === false && !allowOffLabelBev) {
    return {
      status: 'not_dme_indicated',
      pa: false,
      st: false,
      prerequisites: [],
      logic: '硬规则拦截：候选药无 FDA 获批 DME 适应症（禁止将湿性 AMD 或肿瘤适应症条款外推至 DME）。',
      exceptions: [],
      confidence: 0.98,
      evidence_tag: EVIDENCE_TAGS.DERIVED,
    };
  }

  if (hasDme === false && allowOffLabelBev) {
    if (lob === 'Traditional Medicare FFS') {
      return {
        status: 'coding_review_only',
        pa: false,
        st: false,
        prerequisites: [],
        logic: '传统 Medicare FFS (MAC)：无 FDA DME 标签，但分装贝伐属药典/文献支持的眼科超说明书前置对照，零 PA/零 ST，仅编码审单。',
        exceptions: [],
        confidence: 0.92,
        evidence_tag: EVIDENCE_TAGS.DERIVED,
      };
    }
    return {
      status: 'preferred_no_st',
      pa: false,
      st: false,
      prerequisites: [],
      logic: `${archetype} (${lob})：虽无 FDA DME 适应症，但依据眼科临床与 P&T 超说明书前置政策，分装贝伐可作 Step-1 前置治疗（不等同于获批 DME 适应症）。`,
      exceptions: [],
      confidence: 0.90,
      evidence_tag: EVIDENCE_TAGS.DERIVED,
    };
  }

  if (lob === 'Traditional Medicare FFS') {
    return {
      status: 'coding_review_only',
      pa: false,
      st: false,
      prerequisites: [],
      logic: '传统 Medicare FFS (MAC) 规则：零 PA、零 Step Therapy；仅核验 DME 适应症及 CPT 67028、RT/LT/50、JW/JZ 编码合规性，按 ASP+6%（含 2% 联邦扣减）支付。',
      exceptions: [],
      confidence: 0.96,
      evidence_tag: EVIDENCE_TAGS.DERIVED,
    };
  }

  const contractedUnknown = contractedRaw === 'Unknown';
  const contracted = contractedRaw === true;

  const evDur = Boolean(ctx.evidence_durability);
  const evSub = Boolean(ctx.evidence_subgroup);
  const evH2H = Boolean(ctx.evidence_head_to_head);
  const evRwd = Boolean(ctx.evidence_rwd);
  const bevShortageFlag = Boolean(ctx.bevacizumab_shortage);
  const stepShift = Boolean(ctx.payer_step_shift);
  const wac = Number.isFinite(drug.wac) ? drug.wac : CONSTANTS.INITIAL_WAC;
  const isMa = lob === 'Medicare Advantage';
  const maExceptions = isMa
    ? [
        'MA 365天连续性回溯豁免（42 CFR §422.136，需合法付费理赔记录）',
        '对优选药物不耐受或临床禁忌',
        'MAC LCD 覆盖底线优先条款',
      ]
    : [];

  function resolvePlanLevel(assumedContracted) {
    if (drugCat === 'compounded_bevacizumab') {
      return {
        status: 'preferred_no_st',
        pa: false,
        st: false,
        prerequisites: [],
        logic: `${archetype} (${lob})：低成本分装贝伐作为 DME 认可一线前置选择，无 PA、无 ST。`,
        exceptions: [],
        confidence: 0.92,
        evidence_tag: EVIDENCE_TAGS.DERIVED,
      };
    }

    if (
      drugCat === 'aflibercept_2mg' ||
      drugCat === 'aflibercept_high_dose' ||
      drugCat === 'aflibercept_biosimilar_a'
    ) {
      if (archetype === 'PERSP-01') {
        return {
          status: 'step_bev',
          pa: true,
          st: true,
          prerequisites: ['compounded_bevacizumab'],
          logic: `${archetype} (${lob})：成本最小化路径，默认须先试用分装贝伐；BCVA <= 20/50 或供应短缺可豁免，上限 <=12 针/年/眼；续用需病历疗效改善。`,
          exceptions: ['BCVA <= 20/50', '显著视网膜增厚', '分装无菌供应短缺', ...maExceptions],
          confidence: 0.88,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'preferred_no_st',
        pa: archetype === 'PERSP-03' || archetype === 'PERSP-04',
        st: false,
        prerequisites: [],
        logic: `${archetype} (${lob})：属于优选 aflibercept 阵营，无需前置 Step；年度续用需视力/OCT 疗效记录，上限 <=12 针/年/眼。`,
        exceptions: [],
        confidence: 0.88,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (drugCat === 'aflibercept_biosimilar_b' || drugCat === 'aflibercept_biosimilar_c') {
      if (q <= 2 && (archetype === 'PERSP-01' || archetype === 'PERSP-02' || archetype === 'PERSP-03')) {
        return {
          status: 'launch_review',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `${archetype} (${lob})：新上市后期生物类似药处于 Review at Launch 上市审查期。`,
          exceptions: ['既往已用患者延续例外'],
          confidence: 0.85,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (assumedContracted) {
        return {
          status: 'pa_only',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `${archetype} (${lob})：签约降价后给予单药 PA 通道；续用需病历记录临床改善，<=12 针/年/眼。`,
          exceptions: [],
          confidence: 0.78,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (archetype === 'PERSP-03') {
        return {
          status: 'step_aflibercept_all',
          pa: true,
          st: true,
          prerequisites: ['aflibercept_2mg', 'aflibercept_high_dose', 'aflibercept_biosimilar_a', 'compounded_bevacizumab'],
          logic: 'PERSP-03 (Commercial)：未签约后期生物类似药须试败全部优选药物，且受 <=12 针/年/眼限制。',
          exceptions: ['对全部优选药物存在禁忌症'],
          confidence: 0.86,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'exception_only',
        pa: true,
        st: true,
        prerequisites: ['aflibercept_2mg', 'aflibercept_biosimilar_a'],
        logic: `${archetype} (${lob})：未签约后期生物类似药列入 Targeted Non-Preferred / 仅限例外；<=12 针/年/眼。`,
        exceptions: ['对优选 aflibercept 治疗失败或禁忌', ...maExceptions],
        confidence: 0.86,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (drugCat === 'dual_target_antibody' || drugCat === 'ranibizumab' || drugCat === 'ranibizumab_biosimilar') {
      if (archetype === 'PERSP-03') {
        return {
          status: 'preferred_no_st',
          pa: true,
          st: false,
          prerequisites: [],
          logic: 'PERSP-03 (Commercial)：已纳入广覆盖优选清单，需 PA 核验诊断及 <=12 针/年/眼上限。',
          exceptions: [],
          confidence: 0.86,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (archetype === 'PERSP-01') {
        return {
          status: 'step_bev',
          pa: true,
          st: true,
          prerequisites: ['compounded_bevacizumab'],
          logic: `${archetype} (${lob})：须先用分装贝伐，BCVA <= 20/50 或供应短缺可豁免，<=12 针/年/眼。`,
          exceptions: ['BCVA <= 20/50', '显著视网膜增厚', '分装无菌供应短缺', ...maExceptions],
          confidence: 0.86,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (assumedContracted) {
        return {
          status: 'pa_only',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `${archetype} (${lob})：凭医疗福利返利免除 Step Therapy，保留 PA 审核，<=12 针/年/眼。`,
          exceptions: [],
          confidence: 0.78,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'step_aflibercept_any',
        pa: true,
        st: true,
        prerequisites: ['aflibercept_2mg', 'aflibercept_high_dose', 'aflibercept_biosimilar_a'],
        logic: `${archetype} (${lob})：非签约竞品须先用优选 aflibercept 任一品种；<=12 针/年/眼。`,
        exceptions: ['既往优选药物失败或禁忌', ...maExceptions],
        confidence: 0.85,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    // 玩家虚构新分子: novel_long_acting
    let reviewQuarters = (archetype === 'PERSP-01' || archetype === 'PERSP-02' || archetype === 'PERSP-03') ? 2 : 1;
    if (assumedContracted || evRwd || (archetype === 'PERSP-04' && evDur)) {
      reviewQuarters = Math.max(0, reviewQuarters - 1);
    }
    if (q <= reviewQuarters) {
      return {
        status: 'launch_review',
        pa: true,
        st: false,
        prerequisites: [],
        logic: `${archetype} (${lob})：新分子处于上市审查期 (Review at Launch，持续至 Q${reviewQuarters})，等待 P&T 准入决议，仅接受个案医学例外；<=12 针/年/眼。`,
        exceptions: ['医学例外审批（既往临床试验延续或严重禁忌）', ...maExceptions],
        confidence: 0.80,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (archetype === 'PERSP-01') {
      const ex = ['BCVA <= 20/50', '显著视网膜增厚 (OCT)', '分装贝伐无菌安全/供应短缺', ...maExceptions];
      if (assumedContracted && evH2H && evSub) {
        return {
          status: 'preferred_no_st',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `PERSP-01 (${lob})：凭返利+头对头与 BCVA 亚组双证据取得优选无 ST（PA 核验 <=12 针/年/眼与年度续用疗效）。`,
          exceptions: ex,
          confidence: 0.78,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (assumedContracted || (evH2H && evSub && wac <= 2150)) {
        return {
          status: 'pa_only',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `PERSP-01 (${lob})：签约返利或双临床证据豁免前置 Step，降为仅需 PA（未达双核心证据前，单纯返利无法跳过循证获优选无 ST）；<=12 针/年/眼。`,
          exceptions: ex,
          confidence: 0.78,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (stepShift) {
        return {
          status: 'step_aflibercept_any',
          pa: true,
          st: true,
          prerequisites: ['aflibercept_2mg', 'aflibercept_biosimilar_a'],
          logic: `PERSP-01 (${lob})：条款切换后要求先用优选 aflibercept（任一），满足 BCVA <= 20/50 可豁免；<=12 针/年/眼。`,
          exceptions: ex,
          confidence: 0.80,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'step_bev',
        pa: true,
        st: true,
        prerequisites: ['compounded_bevacizumab'],
        logic: `PERSP-01 (${lob})：默认强制先试分装贝伐 >=3 针；BCVA <= 20/50、显著视网膜增厚或供应短缺可豁免；<=12 针/年/眼，续用需视力/OCT改善。`,
        exceptions: ex,
        confidence: 0.88,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (archetype === 'PERSP-02') {
      const ex = ['既往优选 aflibercept 失败或禁忌', ...maExceptions];
      if (assumedContracted) {
        return {
          status: 'preferred_no_st',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `PERSP-02 (${lob})：已签署医疗福利返利协议，纳入优选队列（无 ST，需 PA 核验诊断及年度续用，<=12 针/年/眼）。`,
          exceptions: ex,
          confidence: 0.80,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (evH2H && wac <= 2050) {
        return {
          status: 'pa_only',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `PERSP-02 (${lob})：头对头证据结合具竞争力定价获得仅需 PA 待遇，免除 aflibercept Step；<=12 针/年/眼。`,
          exceptions: ex,
          confidence: 0.76,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'step_aflibercept_any',
        pa: true,
        st: true,
        prerequisites: ['aflibercept_2mg', 'aflibercept_high_dose', 'aflibercept_biosimilar_a'],
        logic: `PERSP-02 (${lob})：未签约品种须先试用优选 aflibercept 任一产品；<=12 针/年/眼。`,
        exceptions: ex,
        confidence: 0.88,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (archetype === 'PERSP-03') {
      if (assumedContracted || evDur || wac <= 1950) {
        return {
          status: 'preferred_no_st',
          pa: true,
          st: false,
          prerequisites: [],
          logic: 'PERSP-03 (Commercial)：审查期后纳入广覆盖优选清单，免 Step Therapy，保留 PA 核验 <=12 针/年/眼及年度临床应答续用。',
          exceptions: ['双侧同步注射与复发缩短间隔需附 OCT 记录'],
          confidence: 0.86,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'step_aflibercept_all',
        pa: true,
        st: true,
        prerequisites: ['compounded_bevacizumab', 'aflibercept_2mg', 'aflibercept_high_dose', 'dual_target_antibody', 'aflibercept_biosimilar_a'],
        logic: 'PERSP-03 (Commercial)：未签约且无长效证据或低价让步，归入非优选队列，须先试败全部优选品种；<=12 针/年/眼。',
        exceptions: ['对全部优选品种存在明确禁忌症'],
        confidence: 0.82,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (archetype === 'PERSP-04') {
      const ex = ['BCVA <= 20/50 优先救援', 'OCT 积液复发允许 >=21 天弹性再注', ...maExceptions];
      if (assumedContracted || evDur || evSub) {
        return {
          status: 'preferred_no_st',
          pa: true,
          st: false,
          prerequisites: [],
          logic: `PERSP-04 (${lob})：长效 Q12W–Q16W 与亚组定位契合临床委员会偏好，授予优选无 ST（PA 留存基线 BCVA 与 OCT CST）。`,
          exceptions: ex,
          confidence: 0.86,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'pa_only',
        pa: true,
        st: false,
        prerequisites: [],
        logic: `PERSP-04 (${lob})：认可长效机制，免除前置 Step，仅需 PA 审核基线 BCVA 与 OCT 病历及续用应答。`,
        exceptions: ex,
        confidence: 0.85,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    if (archetype === 'PERSP-05') {
      if (assumedContracted && evH2H) {
        return {
          status: 'preferred_no_st',
          pa: true,
          st: false,
          prerequisites: [],
          logic: 'PERSP-05 (Medicare Advantage)：签约返利+头对头证据达成优选无 ST，保留 PA 及 MAC LCD 诊断核验。',
          exceptions: maExceptions,
          confidence: 0.80,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      if (assumedContracted || (evH2H && wac <= 2050)) {
        return {
          status: 'pa_only',
          pa: true,
          st: false,
          prerequisites: [],
          logic: 'PERSP-05 (Medicare Advantage)：豁免 Step Therapy，仅需 PA；保障 365 天付费理赔回溯与 LCD 一致性。',
          exceptions: maExceptions,
          confidence: 0.80,
          evidence_tag: EVIDENCE_TAGS.SIMULATED,
        };
      }
      return {
        status: 'step_aflibercept_any',
        pa: true,
        st: true,
        prerequisites: ['aflibercept_2mg', 'aflibercept_biosimilar_a'],
        logic: 'PERSP-05 (Medicare Advantage)：MA 新启治疗患者须先试用优选 aflibercept（任一）；严格执行 365 天回溯与 LCD 优先规则；<=12 针/年/眼。',
        exceptions: maExceptions,
        confidence: 0.88,
        evidence_tag: EVIDENCE_TAGS.SIMULATED,
      };
    }

    return unknownDecision('未匹配的原型决策路径。');
  }

  if (contractedUnknown) {
    const rFalse = resolvePlanLevel(false);
    const rTrue = resolvePlanLevel(true);
    if (rFalse.status !== rTrue.status || rFalse.pa !== rTrue.pa || rFalse.st !== rTrue.st) {
      return unknownDecision('contracted 为 Unknown 且是否签约会直接改变准入限制结论，按规则保留 Unknown。');
    }
  }

  const base = resolvePlanLevel(contracted);
  const daysAgo = parseDaysAgo(ctx.same_drug_days_ago);
  const histComplete = normalizeTriBool(ctx.history_complete);
  const bcva = parseBcvaSnellen(ctx.bcva_snellen);
  const shortage = normalizeShortage(ctx.prerequisite_shortage);

  let out = { ...base, prerequisites: [...base.prerequisites], exceptions: [...base.exceptions] };

  if (bevShortageFlag && out.status === 'step_bev') {
    out.status = 'pa_only';
    out.st = false;
    out.prerequisites = [];
    out.logic += ' [系统事件：当前处于 503B 分装贝伐断供期，前置 Step 豁免为仅需 PA。]';
  }

  // 修复 D02：MA 365 天回溯逻辑与缺失病史处理
  if (isMa && out.st === true) {
    if (daysAgo === 'Unknown') {
      return unknownDecision('MA 病例 same_drug_days_ago 为 Unknown，无法区分新启用或 365 天内续用患者，保留 Unknown。');
    }
    if (daysAgo !== null) {
      if (daysAgo <= CONSTANTS.MA_LOOKBACK_DAYS) {
        if (histComplete === true) {
          out.status = 'pa_only';
          out.st = false;
          out.prerequisites = [];
          out.confidence = 0.92;
          out.evidence_tag = EVIDENCE_TAGS.DERIVED;
          out.logic += ` [MA 365天回溯豁免触发：同药距今 ${daysAgo} 天 <= 365 天且回溯病史完整，依据 42 CFR §422.136 免除 Step Therapy，仅留连续性 PA 核验。]`;
          return out;
        }
        // 病史缺失 (false / Unknown / null) 且在 365 天窗口内，无法确定是否为合法既往续用，保留 Unknown
        return unknownDecision(`MA 病例同药距今 ${daysAgo} 天 <= 365 天，但 history_complete 为 ${String(histComplete)}（病史缺失/未证实），无法确认是否触发 365 天连续性豁免，保留 Unknown。`);
      }
      // daysAgo > 365
      if (histComplete === false || histComplete === 'Unknown') {
        return unknownDecision(`MA 病例虽记录同药距今 ${daysAgo} 天 > 365 天，但 history_complete 为 ${String(histComplete)}（回溯记录不完整），无法排除近 365 天内存在未记录的理赔给药，保留 Unknown。`);
      }
      out.logic += ` [MA 新启患者判定：同药距今 ${daysAgo} 天 > 365 天回溯窗口且病史完整，适用 Step Therapy。]`;
    } else if (histComplete === false || histComplete === 'Unknown') {
      return unknownDecision(`MA 病例缺少同药使用日期且 history_complete 为 ${String(histComplete)}，无法判定新启治疗或 365 天回溯豁免，保留 Unknown。`);
    }
  }

  // 修复 D03：针对具体前置药的短缺判定（多前置药清单仅一种短缺时不全部豁免）
  if (out.st === true && shortage !== null) {
    if (shortage === 'Unknown') {
      if (out.prerequisites.length <= 1) {
        return unknownDecision('prerequisite_shortage 为 Unknown 且单前置药断供会豁免当前 Step Therapy，保留 Unknown。');
      }
    } else if (shortage !== 'none') {
      if (out.status === 'step_bev' && shortage === 'compounded_bevacizumab') {
        out.status = 'pa_only';
        out.st = false;
        out.prerequisites = [];
        out.confidence = 0.90;
        out.logic += ' [供应短缺豁免：compounded_bevacizumab 断供，免除分装贝伐前置，转为仅需 PA。]';
        return out;
      }
      if (out.status === 'step_aflibercept_all') {
        if (shortage === 'aflibercept_all') {
          out.status = 'pa_only';
          out.st = false;
          out.prerequisites = [];
          out.confidence = 0.85;
          out.logic += ' [供应短缺豁免：全部优选前置药均断供，豁免为仅需 PA。]';
          return out;
        }
        if (out.prerequisites.includes(shortage)) {
          out.prerequisites = out.prerequisites.filter((p) => p !== shortage);
          if (out.prerequisites.length === 0) {
            out.status = 'pa_only';
            out.st = false;
            out.confidence = 0.85;
            out.logic += ` [供应短缺豁免：全部前置药 (${shortage}) 均已短缺，豁免为仅需 PA。]`;
          } else {
            out.logic += ` [单药短缺部分剔除：${shortage} 断供故豁免该药，仍须试败清单中其余前置药 (${out.prerequisites.join(', ')})。]`;
          }
          return out;
        }
      }
      if (out.status === 'step_aflibercept_any') {
        if (shortage === 'aflibercept_all') {
          out.status = 'pa_only';
          out.st = false;
          out.prerequisites = [];
          out.confidence = 0.85;
          out.logic += ' [供应短缺豁免：全部优选 aflibercept 均断供，豁免为仅需 PA。]';
          return out;
        }
        if (out.prerequisites.includes(shortage)) {
          out.prerequisites = out.prerequisites.filter((p) => p !== shortage);
          if (out.prerequisites.length === 0) {
            out.status = 'pa_only';
            out.st = false;
            out.confidence = 0.85;
            out.logic += ` [供应短缺豁免：候选前置药全部断供，转为仅需 PA。]`;
          } else {
            out.logic += ` [单药短缺提示：${shortage} 断供已从前置剔除，但仍有其余优选 aflibercept (${out.prerequisites.join(', ')}) 可用，Step Therapy 继续有效。]`;
          }
          return out;
        }
      }
    }
  }

  // BCVA 临床豁免字段 (bcva_snellen <= 20/50 豁免 step_bev)
  if (out.status === 'step_bev' && bcva !== null) {
    if (bcva === 'Unknown') {
      return unknownDecision('bcva_snellen 为 Unknown，而 BCVA <= 20/50 将豁免分装贝伐 Step Therapy，保留 Unknown。');
    }
    if (bcva.ratio <= CONSTANTS.BCVA_WAIVER_RATIO + 1e-9) {
      out.status = 'pa_only';
      out.st = false;
      out.prerequisites = [];
      out.confidence = 0.90;
      out.logic += ` [临床亚组豁免：BCVA=${bcva.raw} (<=20/50)，符合豁免分装贝伐条件，转为仅需 PA。]`;
      return out;
    }
    out.logic += ` [未达 BCVA 豁免：BCVA=${bcva.raw} (>20/50)，继续要求先用分装贝伐。]`;
  }

  return out;
}

export function getEffectiveAsp(state, quarter = state.quarter) {
  const q = Number(quarter);
  if (q <= CONSTANTS.ASP_LAG_QUARTERS) {
    return { asp: state.launchInitialAsp, sourceQuarter: null, isWacProxy: true };
  }
  const sourceQ = q - CONSTANTS.ASP_LAG_QUARTERS;
  const hist = state.netPriceHistory[sourceQ - 1];
  if (Number.isFinite(hist)) {
    return { asp: hist, sourceQuarter: sourceQ, isWacProxy: false };
  }
  return { asp: state.launchInitialAsp, sourceQuarter: null, isWacProxy: true };
}

export function getCompetitorAsps(quarter) {
  const q = Number(quarter);
  let refAsp = 1487;
  if (q >= 4 && q < 7) {
    refAsp = 1487 * (1 - 0.045 * (q - 3));
  } else if (q >= 7) {
    refAsp = 1487 * (1 - 0.135 - 0.055 * (q - 6));
  }
  refAsp = Math.max(820, round2(refAsp));

  const bioA = Math.min(refAsp - 20, round2(1380 * Math.pow(0.96, Math.max(0, q - 1))));
  const bioB = q >= 4 ? Math.min(refAsp - 60, round2(1120 * Math.pow(0.955, q - 4))) : null;
  const bioC = q >= 7 ? Math.min(refAsp - 90, round2(930 * Math.pow(0.95, q - 7))) : null;

  return {
    COMPOUNDED_BEV: 55,
    AFLIBERCEPT_2MG: refAsp,
    AFLIBERCEPT_HD: round2(2389 * Math.pow(0.985, Math.max(0, q - 3))),
    DUAL_TARGET_AB: round2(1943 * Math.pow(0.988, Math.max(0, q - 3))),
    AFLIBERCEPT_BIOSIM_A: bioA,
    AFLIBERCEPT_BIOSIM_B: bioB,
    AFLIBERCEPT_BIOSIM_C: bioC,
    RANIBIZUMAB: round2(980 * Math.pow(0.975, q - 1)),
  };
}

/**
 * 修复 D09：生物类似药 IRA §11403 8% 加成核对（含首次按 ASP 支付起点、2022-10-01..2027-12-31 适用窗口、5年/20季期限、biosimAsp <= refAsp）
 */
export function calcBiosimilarMedicareReimbursement(
  biosimAsp,
  referenceAsp,
  currentQuarter,
  firstAspQuarter = 3,
  firstAspDate = '2026-07-01'
) {
  if (!Number.isFinite(biosimAsp) || !Number.isFinite(referenceAsp)) {
    return null;
  }
  const aspEstablished = currentQuarter >= firstAspQuarter;
  const quartersSinceFirstAsp = aspEstablished ? currentQuarter - firstAspQuarter : -1;
  const dateInIraWindow = firstAspDate >= CONSTANTS.IRA_START_DATE && firstAspDate <= CONSTANTS.IRA_END_DATE;
  const within5Years = quartersSinceFirstAsp >= 0 && quartersSinceFirstAsp < CONSTANTS.IRA_DURATION_QUARTERS;
  const priceNotMoreThanRef = biosimAsp <= referenceAsp;

  const qualifiesIra = aspEstablished && dateInIraWindow && within5Years && priceNotMoreThanRef;
  const addonRate = qualifiesIra ? CONSTANTS.IRA_BIOSIMILAR_ADDON : CONSTANTS.MEDICARE_STATUTORY_ADDON;
  const statutoryAllowed = biosimAsp + addonRate * referenceAsp;

  return {
    aspEstablished,
    firstAspQuarter,
    firstAspDate,
    quartersSinceFirstAsp,
    qualifiesIra8Pct: qualifiesIra,
    addonRate,
    statutoryAllowed: round2(statutoryAllowed),
    netReimbursementAfterSequester: round2(statutoryAllowed * (1 - CONSTANTS.MEDICARE_SEQUESTER_EFFECTIVE)),
  };
}

export function createGame(seed = 2026, options = {}) {
  const numericSeed = Number.isFinite(Number(seed)) ? Math.trunc(Number(seed)) : 2026;
  const rngInit = (numericSeed >>> 0) || 1;
  const market = options.market
    ? validateMarketScenario(options.market)
    : generateMarketFromSeed(numericSeed);

  const initialWac = Number.isFinite(options.initialWac)
    ? clamp(options.initialWac, CONSTANTS.MIN_WAC, CONSTANTS.MAX_WAC)
    : CONSTANTS.INITIAL_WAC;

  const g = market.gpo_reach_pct / 100;
  const m = market.mso_reach_pct / 100;
  const overlap = round4(Math.min(g, m) * 0.5);

  return {
    version: '3.0.0',
    seed: numericSeed,
    rngState: rngInit,
    market,
    quarter: 1,
    finished: false,
    wac: initialWac,
    launchInitialAsp: initialWac,
    includePayerRebateInAsp: options.includePayerRebateInAsp !== undefined ? Boolean(options.includePayerRebateInAsp) : true,
    cashBalance: options.initialCash !== undefined ? Number(options.initialCash) : CONSTANTS.INITIAL_CASH_RESERVE,
    gpoContracts: { 'GPO-1': 0, 'GPO-2': 0 },
    msoContracts: { 'MSO-1': 0, 'MSO-2': 0, 'MSO-3': 0 },
    payerRebates: { 'PAYER-01': 0, 'PAYER-02': 0, 'PAYER-03': 0, 'PAYER-04': 0, 'PAYER-05': 0 },
    // 动态渠道结构权重（含 GPO ∩ MSO 交集与去重患者分布）
    channelReach: {
      gpoTotal: round4(g),
      msoTotal: round4(m),
      overlap: overlap,
      gpoOnly: round4(g - overlap),
      msoOnly: round4(m - overlap),
      independent: round4(Math.max(0, 1 - g - m + overlap)),
    },
    // 上一季实际兑现的渠道折扣与协议首选（避免本季先签后算的循环代理，严格按实际历史/当前状态流转）
    prevChannelState: {
      gpoDiscountById: { 'GPO-1': 0.01, 'GPO-2': 0.01 },
      msoRebateById: { 'MSO-1': 0, 'MSO-2': 0, 'MSO-3': 0 },
      msoPreferredById: { 'MSO-1': false, 'MSO-2': false, 'MSO-3': false },
      maContinuityPoolShare: 0,
    },
    hubLevel: options.hubLevel !== undefined ? Number(options.hubLevel) : 1,
    repLevel: options.repLevel !== undefined ? Number(options.repLevel) : 2,
    evidence: {
      EV_DURABILITY: { status: 'none', startedQuarter: null, effectiveQuarter: null, remainingQuarters: 0 },
      EV_SUBGROUP: { status: 'none', startedQuarter: null, effectiveQuarter: null, remainingQuarters: 0 },
      EV_HEAD_TO_HEAD: { status: 'none', startedQuarter: null, effectiveQuarter: null, remainingQuarters: 0 },
      EV_RWD: { status: 'none', startedQuarter: null, effectiveQuarter: null, remainingQuarters: 0 },
    },
    clinicSatisfaction: 62,
    bevacizumabShortageQuarters: 0,
    payerStepShift: false,
    competitorSafetyHit: 0,
    paOverrideBoost: 0,
    tempGpoDiscount: 0,
    tempDenialMod: 0,
    netPriceHistory: [],
    history: [],
    triggeredEvents: [],
    pendingEvent: null,
    cumulativeGrossRevenue: 0,
    cumulativeDiscounts: 0,
    cumulativeNetRevenue: 0,
    cumulativeOperatingSpend: 0,
    cumulativeContractExecutionSpend: 0,
    cumulativeEvidenceSpend: 0,
    cumulativeEventSpend: 0,
    cumulativeDoses: 0,
    lastActionLog: [`游戏初始化完成：Q1 市场 [${market.id}] (Commercial=${market.commercial_pct}%, GPO=${market.gpo_reach_pct}%, MSO=${market.mso_reach_pct}%, 执行费率=${market.implementation_cost_mult}×)`],
  };
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function serializeSave(state) {
  return JSON.stringify(state, null, 2);
}

export function deserializeSave(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new Error(`存档 JSON 解析失败: ${err.message}`);
  }
  if (!parsed || typeof parsed !== 'object' || !Number.isInteger(parsed.seed) || !Number.isInteger(parsed.quarter)) {
    throw new Error('存档格式无效：缺少 seed 或 quarter 字段。');
  }
  if (!parsed.market || !parsed.gpoContracts || !parsed.msoContracts || !parsed.payerRebates) {
    throw new Error('存档格式无效：缺少市场或合同状态。');
  }
  return parsed;
}

export function buildPayerContext(state, payerId) {
  const payer = PAYER_PROFILES.find((p) => p.id === payerId);
  const rebateTier = payer && payer.line_of_business !== 'Traditional Medicare FFS'
    ? (state.payerRebates[payerId] || 0)
    : 0;
  return {
    contracted: rebateTier >= 1,
    rebate_tier: rebateTier,
    evidence_durability: state.evidence.EV_DURABILITY.status === 'done',
    evidence_subgroup: state.evidence.EV_SUBGROUP.status === 'done',
    evidence_head_to_head: state.evidence.EV_HEAD_TO_HEAD.status === 'done',
    evidence_rwd: state.evidence.EV_RWD.status === 'done',
    bevacizumab_shortage: state.bevacizumabShortageQuarters > 0,
    payer_step_shift: state.payerStepShift,
    jcode_active: state.quarter >= CONSTANTS.JCODE_PERMANENT_QUARTER,
    is_simulation: true,
  };
}

function getDynamicPayers(market) {
  const total = CONSTANTS.TOTAL_DME_TREATED_PATIENTS;
  const commTotal = total * (market.commercial_pct / 100);
  const nonCommTotal = total - commTotal;
  const list = PAYER_PROFILES.map((p) => {
    const exact = p.line_of_business === 'Commercial'
      ? commTotal * p.within_group_weight
      : nonCommTotal * p.within_group_weight;
    return { ...p, dme_patients: Math.floor(exact), _frac: exact - Math.floor(exact) };
  });
  let diff = total - list.reduce((s, p) => s + p.dme_patients, 0);
  const byFrac = [...list].sort((a, b) => b._frac - a._frac);
  for (let i = 0; i < diff; i++) {
    byFrac[i].dme_patients += 1;
  }
  return list.map(({ _frac, ...rest }) => rest);
}

export function evaluateAllPayers(state, quarter = state.quarter) {
  const playerDrug = { ...DRUGS.OCULONG_16, wac: state.wac };
  const dynamicPayers = getDynamicPayers(state.market);
  return dynamicPayers.map((payer) => {
    const decision = decide(payer, playerDrug, quarter, buildPayerContext(state, payer.id));
    return {
      payer_id: payer.id,
      payer_name: payer.name,
      archetype: payer.archetype,
      line_of_business: payer.line_of_business,
      commercial_markup: payer.commercial_markup,
      dme_patients: payer.dme_patients,
      ...decision,
    };
  });
}

/**
 * 计算单 Payer 下严格去重的患者准入状态（区分期初 MA 续用、临床豁免与剩余受限人群）
 */
function getPayerPatientAccessBreakdown(pd, state, hubLevel, paOverrideBoost) {
  const hubBonus = HUB_LEVELS[hubLevel]?.pa_retention_bonus || 0;
  const overrideExtra = paOverrideBoost || 0;
  const isMa = pd.line_of_business === 'Medicare Advantage';
  const total = pd.dme_patients;

  // MA 续用池（仅当该 MA 计划仍处于 ST 限制时才需要通过 365 天回溯豁免，且人数不超过该计划总患者并按去重处理）
  const maContinuingRatio = isMa ? clamp((state.quarter - 1) * 0.025, 0, 0.28) : 0;
  const continuingPatients = total * maContinuingRatio;
  const newStartPatients = total - continuingPatients;

  if (pd.status === 'coding_review_only' || pd.status === 'preferred_no_st') {
    const access = pd.pa ? clamp(0.92 + hubBonus * 0.25, 0, 1) : 1.0;
    return {
      access,
      continuingNoSt: continuingPatients,
      newPlanNoSt: newStartPatients,
      waivedNoSt: 0,
      totalNoSt: total,
    };
  }
  if (pd.status === 'pa_only') {
    const access = clamp(0.76 + hubBonus * 0.55 + overrideExtra * 0.3, 0, 0.96);
    return {
      access,
      continuingNoSt: continuingPatients,
      newPlanNoSt: newStartPatients,
      waivedNoSt: 0,
      totalNoSt: total,
    };
  }
  if (pd.status === 'step_bev') {
    const waiverFrac = clamp(0.24 + (state.evidence.EV_SUBGROUP.status === 'done' ? 0.14 : 0) + overrideExtra * 0.6, 0, 0.45);
    const waivedNoSt = newStartPatients * waiverFrac;
    const access = clamp(0.26 + hubBonus * 0.50 + waiverFrac * 0.42, 0, 0.68);
    return {
      access,
      continuingNoSt: continuingPatients,
      newPlanNoSt: 0,
      waivedNoSt,
      totalNoSt: continuingPatients + waivedNoSt,
    };
  }
  if (pd.status === 'step_aflibercept_any') {
    const access = clamp(0.28 + hubBonus * 0.48 + overrideExtra * 0.5 + maContinuingRatio * 0.35, 0, 0.72);
    return {
      access,
      continuingNoSt: continuingPatients,
      newPlanNoSt: 0,
      waivedNoSt: 0,
      totalNoSt: continuingPatients,
    };
  }
  if (pd.status === 'step_aflibercept_all' || pd.status === 'exception_only') {
    const access = clamp(0.08 + hubBonus * 0.20, 0, 0.24);
    return {
      access,
      continuingNoSt: continuingPatients * 0.5,
      newPlanNoSt: 0,
      waivedNoSt: 0,
      totalNoSt: continuingPatients * 0.5,
    };
  }
  // launch_review / not_dme_indicated / Unknown
  const access = pd.status === 'launch_review' ? clamp(0.06 + hubBonus * 0.15, 0, 0.18) : 0;
  return {
    access,
    continuingNoSt: 0,
    newPlanNoSt: 0,
    waivedNoSt: 0,
    totalNoSt: 0,
  };
}

/**
 * 基于真实渠道网格 (GPO-1/2 × MSO-1/2/3/None + Independent) 自底向上结算（彻底修复 D11、D12、D15）
 */
export function previewQuarter(state, overrides = {}, noiseFactor = 1.0) {
  const sim = {
    ...state,
    wac: overrides.wac ?? state.wac,
    gpoContracts: { ...state.gpoContracts, ...(overrides.gpoContracts || {}) },
    msoContracts: { ...state.msoContracts, ...(overrides.msoContracts || {}) },
    payerRebates: { ...state.payerRebates, ...(overrides.payerRebates || {}) },
    hubLevel: overrides.hubLevel ?? state.hubLevel,
    repLevel: overrides.repLevel ?? state.repLevel,
  };

  const q = sim.quarter;
  const aspInfo = getEffectiveAsp(sim, q);
  const effectiveAsp = aspInfo.asp;
  const compAsps = getCompetitorAsps(q);
  const jcodeActive = q >= CONSTANTS.JCODE_PERMANENT_QUARTER;

  const baseDenial = jcodeActive ? 0.045 : 0.165;
  const hubInfo = HUB_LEVELS[sim.hubLevel] || HUB_LEVELS[0];
  const denialRate = clamp(baseDenial - hubInfo.denial_reduction + (sim.tempDenialMod || 0), 0.015, 0.25);
  const dsoDays = Math.round(clamp((jcodeActive ? 28 : 56) - hubInfo.dso_reduction, 14, 70));

  // 1) 评估各 Payer 决策与全市场去重患者分布（单一统一分母 TOTAL_DME_TREATED_PATIENTS = 120,000）
  const payerDecisions = evaluateAllPayers(sim, q);
  let totalTreatedPatients = 0;
  let continuingNoStTotal = 0;
  let newPlanNoStTotal = 0;
  let waivedNoStTotal = 0;
  let totalNoStPatients = 0;
  let weightedReimbursement = 0;
  let weightedPayerRebateRate = 0;

  const payerStats = payerDecisions.map((pd) => {
    const ab = getPayerPatientAccessBreakdown(pd, sim, sim.hubLevel, sim.paOverrideBoost);
    const reimbursement = round2(effectiveAsp * pd.commercial_markup);
    const rebateTierIdx = pd.line_of_business !== 'Traditional Medicare FFS'
      ? (sim.payerRebates[pd.payer_id] || 0)
      : 0;
    const payerRebateRate = (PAYER_REBATE_TIERS[rebateTierIdx] || PAYER_REBATE_TIERS[0]).rebate;

    totalTreatedPatients += pd.dme_patients;
    continuingNoStTotal += ab.continuingNoSt;
    newPlanNoStTotal += ab.newPlanNoSt;
    waivedNoStTotal += ab.waivedNoSt;
    totalNoStPatients += ab.totalNoSt;
    weightedReimbursement += pd.dme_patients * reimbursement;
    weightedPayerRebateRate += pd.dme_patients * payerRebateRate;

    return {
      ...pd,
      reimbursement,
      access: ab.access,
      noStCount: ab.totalNoSt,
      payerRebateRate,
    };
  });

  const noStPatientRatio = totalTreatedPatients > 0 ? totalNoStPatients / totalTreatedPatients : 0;
  const avgPayerRebateRate = totalTreatedPatients > 0 ? weightedPayerRebateRate / totalTreatedPatients : 0;

  // 2) 构建互不重叠的渠道单元矩阵（GPO 与 MSO 可重叠，交集单列，全部单元患者严格合计 = totalTreatedPatients）
  const cr = sim.channelReach;
  const tempGpo = sim.tempGpoDiscount || 0;
  const repBonus = (REP_LEVELS[sim.repLevel - 1] || REP_LEVELS[0]).pull_through_bonus;
  const evidencePull =
    (sim.evidence.EV_DURABILITY.status === 'done' ? 0.025 : 0) +
    (sim.evidence.EV_SUBGROUP.status === 'done' ? 0.022 : 0) +
    (sim.evidence.EV_HEAD_TO_HEAD.status === 'done' ? 0.045 : 0) +
    (sim.evidence.EV_RWD.status === 'done' ? 0.015 : 0);
  const biosimWaveDrag = q >= 7 ? 0.055 : q >= 4 ? 0.03 : 0;
  const safetyTailwind = sim.competitorSafetyHit || 0;
  const jcodePenalty = jcodeActive ? 1.0 : 0.72;
  const baseSatisfactionMod = clamp(0.45 + (sim.clinicSatisfaction / 100) * 0.65, 0.3, 1.12);

  const gpoUnits = [];
  for (const gpo of GPO_CATALOG) gpoUnits.push({ id: gpo.id, weight: gpo.gpo_internal_weight });
  const msoUnits = [];
  for (const mso of MSO_CATALOG) msoUnits.push({ id: mso.id, weight: mso.mso_internal_weight });

  // 生成所有互斥渠道单元（GPO-1/2/None × MSO-1/2/3/None）
  const cells = [];
  for (const gChoice of [...gpoUnits.map((g) => ({ id: g.id, frac: cr.gpoOnly * g.weight, inGpo: true, inOverlap: false })),
                         ...gpoUnits.map((g) => ({ id: g.id, frac: cr.overlap * g.weight, inGpo: true, inOverlap: true })),
                         { id: null, frac: cr.msoOnly, inGpo: false, inOverlap: false },
                         { id: null, frac: cr.independent, inGpo: false, inOverlap: false }]) {
    if (gChoice.frac <= 0) continue;
    if (gChoice.inGpo && !gChoice.inOverlap) {
      cells.push({ gpoId: gChoice.id, msoId: null, marketFrac: gChoice.frac });
    } else if (gChoice.inOverlap || (!gChoice.inGpo && gChoice.frac === cr.msoOnly)) {
      for (const mChoice of msoUnits) {
        cells.push({ gpoId: gChoice.id, msoId: mChoice.id, marketFrac: gChoice.frac * mChoice.weight });
      }
    } else {
      cells.push({ gpoId: null, msoId: null, marketFrac: gChoice.frac });
    }
  }

  // 3) 自底向上：对每个渠道单元 × 每个 Payer 计算**实际处方患者数与实际注射针数**
  //    处方决策基于：上季已兑现的进货折扣（或 Q1 标准进货）+ 当前签约带来的合理预期信号 + 报销加成与满意度
  const gpoActual = { 'GPO-1': { totalPatients: 0, playerPatients: 0, playerUnits: 0 }, 'GPO-2': { totalPatients: 0, playerPatients: 0, playerUnits: 0 } };
  const msoActual = { 'MSO-1': { totalPatients: 0, playerPatients: 0, playerUnits: 0 }, 'MSO-2': { totalPatients: 0, playerPatients: 0, playerUnits: 0 }, 'MSO-3': { totalPatients: 0, playerPatients: 0, playerUnits: 0 } };

  const cellRecords = [];
  let totalPlayerPatients = 0;
  let totalPlayerUnits = 0;

  for (const cell of cells) {
    const gpoTierContracted = cell.gpoId ? (sim.gpoContracts[cell.gpoId] || 0) : 0;
    const msoTierContracted = cell.msoId ? (sim.msoContracts[cell.msoId] || 0) : 0;

    // 上季已实际兑现的折扣作为当季诊所处方参考采购成本（Q1 使用标准进货 1% + 轻微签约意图信号）
    const prevGpoDisc = cell.gpoId ? (sim.prevChannelState.gpoDiscountById[cell.gpoId] ?? 0.01) : 0.01;
    const prevMsoReb = cell.msoId ? (sim.prevChannelState.msoRebateById[cell.msoId] ?? 0) : 0;
    const prevMsoPref = cell.msoId ? Boolean(sim.prevChannelState.msoPreferredById[cell.msoId]) : false;

    const gpoContractedObj = cell.gpoId ? GPO_CATALOG.find((g) => g.id === cell.gpoId).tiers[gpoTierContracted] : null;
    const msoContractedObj = cell.msoId ? MSO_CATALOG.find((m) => m.id === cell.msoId).tiers[msoTierContracted] : null;

    // 签约带来的合规推广拉动（GPO 推介仅限 GPO 内诊所，MSO 协议仅限 MSO 内患者）
    const gpoSignalBonus = gpoContractedObj ? gpoContractedObj.share_bonus * 0.72 : 0;
    const msoLift = msoContractedObj ? (prevMsoPref ? msoContractedObj.share_lift : msoContractedObj.share_lift * 0.75) : 0;
    const refEffectiveDisc = clamp(prevGpoDisc + prevMsoReb + tempGpo, 0, 0.35);
    const refAcqCost = sim.wac * (1 - refEffectiveDisc);

    for (const p of payerStats) {
      const cellPatients = p.dme_patients * cell.marketFrac;
      const cellClinicMargin = p.reimbursement - refAcqCost;
      const profitPull = cellClinicMargin <= -20
        ? 0.16
        : cellClinicMargin < 40
          ? 0.42 + (cellClinicMargin + 20) * 0.004
          : clamp(0.68 + (cellClinicMargin - 40) / 230, 0.68, 1.34);

      const rawCellShare =
        (0.135 * p.access + gpoSignalBonus + msoLift + repBonus * 0.65 + evidencePull + safetyTailwind - biosimWaveDrag) *
        profitPull *
        baseSatisfactionMod *
        jcodePenalty *
        noiseFactor;

      const cellShare = clamp(rawCellShare, 0.005, 0.56);
      const cellPlayerPatients = cellPatients * cellShare;
      const cellPlayerUnits = cellPlayerPatients * CONSTANTS.PLAYER_DOSES_PER_QUARTER;

      totalPlayerPatients += cellPlayerPatients;
      totalPlayerUnits += cellPlayerUnits;

      if (cell.gpoId) {
        gpoActual[cell.gpoId].totalPatients += cellPatients;
        gpoActual[cell.gpoId].playerPatients += cellPlayerPatients;
        gpoActual[cell.gpoId].playerUnits += cellPlayerUnits;
      }
      if (cell.msoId) {
        msoActual[cell.msoId].totalPatients += cellPatients;
        msoActual[cell.msoId].playerPatients += cellPlayerPatients;
        msoActual[cell.msoId].playerUnits += cellPlayerUnits;
      }

      cellRecords.push({
        gpoId: cell.gpoId,
        msoId: cell.msoId,
        payerId: p.payer_id,
        reimbursement: p.reimbursement,
        payerRebateRate: p.payerRebateRate,
        cellPatients,
        cellPlayerPatients,
        cellPlayerUnits,
      });
    }
  }

  // 4) 使用**实际结算出来的患者数与针数**判定 GPO 与 MSO 真实达标档位（彻底消除代理值与实际销量不一致）
  const gpoAttainment = {};
  for (const gpo of GPO_CATALOG) {
    const contractedTier = sim.gpoContracts[gpo.id] || 0;
    const act = gpoActual[gpo.id];
    const actualShare = act.totalPatients > 0 ? act.playerPatients / act.totalPatients : 0;
    const actualUnits = Math.round(act.playerUnits);
    const metricVal = gpo.rule_type === 'share' ? actualShare : actualUnits;

    let achievedTier = 0;
    for (let t = contractedTier; t >= 0; t--) {
      const req = gpo.rule_type === 'share' ? gpo.tiers[t].min_share : gpo.tiers[t].min_units;
      if (metricVal >= req) {
        achievedTier = t;
        break;
      }
    }
    gpoAttainment[gpo.id] = {
      gpoId: gpo.id,
      contractedTier,
      achievedTier,
      qualified: achievedTier === contractedTier,
      metricValue: gpo.rule_type === 'share' ? round4(actualShare) : actualUnits,
      requiredValue: gpo.rule_type === 'share' ? gpo.tiers[contractedTier].min_share : gpo.tiers[contractedTier].min_units,
      actualTotalPatients: Math.round(act.totalPatients),
      actualPlayerPatients: Math.round(act.playerPatients),
      actualUnits,
      effectiveDiscount: gpo.tiers[achievedTier].discount,
    };
  }

  const msoAttainment = {};
  for (const mso of MSO_CATALOG) {
    const contractedTier = sim.msoContracts[mso.id] || 0;
    const act = msoActual[mso.id];
    const actualShare = act.totalPatients > 0 ? act.playerPatients / act.totalPatients : 0;

    let achievedTier = 0;
    for (let t = contractedTier; t >= 0; t--) {
      if (actualShare >= mso.tiers[t].min_share) {
        achievedTier = t;
        break;
      }
    }
    msoAttainment[mso.id] = {
      msoId: mso.id,
      contractedTier,
      achievedTier,
      qualified: achievedTier === contractedTier,
      metricValue: round4(actualShare),
      requiredValue: mso.tiers[contractedTier].min_share,
      actualTotalPatients: Math.round(act.totalPatients),
      actualPlayerPatients: Math.round(act.playerPatients),
      actualUnits: Math.round(act.playerUnits),
      effectiveRebate: mso.tiers[achievedTier].rebate,
      protocolPreferred: mso.tiers[achievedTier].protocol_preferred,
    };
  }

  // 5) 按实际达标档位逐单元精准核算财务、诊所每针利润与加权报销
  const roundedUnitsSold = Math.round(totalPlayerUnits);
  let rawGpoDiscountsAmt = 0;
  let rawMsoRebatesAmt = 0;
  let rawPayerRebatesAmt = 0;
  let rawMedicaidStatutoryAmt = 0;
  let rawActualReimbursementTotal = 0;
  let rawActualAcquisitionTotal = 0;

  const payerActualTotals = {};
  for (const p of payerStats) payerActualTotals[p.payer_id] = { units: 0, patients: 0, acqTotal: 0, reimbTotal: 0 };

  for (const crRec of cellRecords) {
    const gpoDisc = crRec.gpoId ? gpoAttainment[crRec.gpoId].effectiveDiscount : 0.01;
    const msoReb = crRec.msoId ? msoAttainment[crRec.msoId].effectiveRebate : 0;
    const effectiveDisc = clamp(gpoDisc + msoReb + tempGpo, 0, 0.35);
    const acqCost = sim.wac * (1 - effectiveDisc);
    const doseDollarGross = crRec.cellPlayerUnits * sim.wac;

    rawGpoDiscountsAmt += doseDollarGross * (crRec.gpoId ? gpoDisc + tempGpo : 0.01);
    rawMsoRebatesAmt += doseDollarGross * msoReb;
    rawPayerRebatesAmt += doseDollarGross * crRec.payerRebateRate;
    if (crRec.payerId === 'PAYER-02') {
      rawMedicaidStatutoryAmt += doseDollarGross * CONSTANTS.MEDICAID_STATUTORY_REBATE;
    }
    rawActualReimbursementTotal += crRec.cellPlayerUnits * crRec.reimbursement;
    rawActualAcquisitionTotal += crRec.cellPlayerUnits * acqCost;

    const pt = payerActualTotals[crRec.payerId];
    pt.units += crRec.cellPlayerUnits;
    pt.patients += crRec.cellPlayerPatients;
    pt.acqTotal += crRec.cellPlayerUnits * acqCost;
    pt.reimbTotal += crRec.cellPlayerUnits * crRec.reimbursement;
  }

  const grossRevenue = round2(roundedUnitsSold * sim.wac);
  const gpoDiscountsAmt = round2(rawGpoDiscountsAmt);
  const msoRebatesAmt = round2(rawMsoRebatesAmt);
  const payerRebatesAmt = round2(rawPayerRebatesAmt);
  const statutoryRebatesAmt = round2(rawMedicaidStatutoryAmt);
  const wholesalerFeeAmt = round2(grossRevenue * CONSTANTS.WHOLESALER_FEE_RATE);

  const totalDeductions = round2(gpoDiscountsAmt + msoRebatesAmt + payerRebatesAmt + statutoryRebatesAmt + wholesalerFeeAmt);
  const netRevenue = round2(grossRevenue - totalDeductions);

  const avgReimbursement = totalPlayerUnits > 0
    ? round2(rawActualReimbursementTotal / totalPlayerUnits)
    : round2(weightedReimbursement / totalTreatedPatients);
  const avgAcquisitionCost = totalPlayerUnits > 0
    ? round2(rawActualAcquisitionTotal / totalPlayerUnits)
    : round2(sim.wac * 0.99);
  const avgClinicProfit = round2(avgReimbursement - avgAcquisitionCost);

  // 合同执行成本（进入运营费用与现金账，不计入折让、不双重扣除）
  const execBase = SCORING_CONFIG.contract_execution_base_cost_per_quarter_usd;
  const costMult = sim.market.implementation_cost_mult;
  const activeGpoCount = Object.values(sim.gpoContracts).filter((t) => t >= 1).length;
  const activeMsoCount = Object.values(sim.msoContracts).filter((t) => t >= 1).length;
  const activePayerCount = Object.values(sim.payerRebates).filter((t) => t >= 1).length;
  const contractExecutionCost = round2(
    costMult * (
      activeGpoCount * execBase.gpo_per_contract +
      activeMsoCount * execBase.mso_per_contract +
      activePayerCount * execBase.payer_per_contract
    )
  );
  const repCost = (REP_LEVELS[sim.repLevel - 1] || REP_LEVELS[0]).quarterly_cost;
  const baseCommercialSpend = round2(hubInfo.quarterly_cost + repCost);
  const operatingSpend = round2(baseCommercialSpend + contractExecutionCost);

  // 诊所满意度动态
  let marginSignal = 0;
  if (avgClinicProfit >= 140) marginSignal = 18 + Math.min(10, (avgClinicProfit - 140) / 14);
  else if (avgClinicProfit >= 55) marginSignal = ((avgClinicProfit - 55) / 85) * 18;
  else if (avgClinicProfit >= 0) marginSignal = -14 * (1 - avgClinicProfit / 55);
  else marginSignal = -30 + Math.max(-25, avgClinicProfit / 8);

  let msoPreferredReach = 0;
  for (const m of MSO_CATALOG) {
    if (msoAttainment[m.id].protocolPreferred) msoPreferredReach += cr.msoTotal * m.mso_internal_weight;
  }

  const frictionPenalty = denialRate * 95 + Math.max(0, dsoDays - 25) * 0.35;
  const rwdBonus = sim.evidence.EV_RWD.status === 'done' ? 6 : 0;
  const durabilityBonus = sim.evidence.EV_DURABILITY.status === 'done' ? 5 : 0;
  const targetSatisfaction = clamp(56 + marginSignal - frictionPenalty + rwdBonus + durabilityBonus + msoPreferredReach * 14, 8, 98);
  const projectedSatisfaction = round2(clamp(sim.clinicSatisfaction * 0.45 + targetSatisfaction * 0.55, 5, 99));

  const patientShare = round4(totalTreatedPatients > 0 ? totalPlayerPatients / totalTreatedPatients : 0);
  const competitorUnits = Math.round((totalTreatedPatients - totalPlayerPatients) * CONSTANTS.COMPETITOR_AVG_DOSES_PER_QUARTER);
  const totalMarketUnits = roundedUnitsSold + competitorUnits;
  const unitShare = round4(totalMarketUnits > 0 ? roundedUnitsSold / totalMarketUnits : 0);

  // 本季上报给 CMS 的净销售价（按实际达标折让率加权，2 季后进入 ASP）
  const effectiveGpoAvgRate = grossRevenue > 0 ? gpoDiscountsAmt / grossRevenue : 0.01;
  const effectiveMsoAvgRate = grossRevenue > 0 ? msoRebatesAmt / grossRevenue : 0;
  const effectivePayerAvgRate = grossRevenue > 0 ? payerRebatesAmt / grossRevenue : avgPayerRebateRate;
  const aspConcessionRate = clamp(
    effectiveGpoAvgRate + effectiveMsoAvgRate + (sim.includePayerRebateInAsp ? effectivePayerAvgRate : 0),
    0,
    0.55
  );
  const reportedNetPrice = round2(sim.wac * (1 - aspConcessionRate));

  const payerBreakdown = payerStats.map((p) => {
    const pt = payerActualTotals[p.payer_id];
    const acq = pt.units > 0 ? round2(pt.acqTotal / pt.units) : avgAcquisitionCost;
    const reimb = pt.units > 0 ? round2(pt.reimbTotal / pt.units) : p.reimbursement;
    return {
      ...p,
      reimbursement: reimb,
      acquisition_cost: acq,
      clinic_profit: round2(reimb - acq),
      actual_player_patients: Math.round(pt.patients),
      actual_player_units: Math.round(pt.units),
    };
  });

  return {
    quarter: q,
    wac: sim.wac,
    effectiveAsp,
    aspSourceQuarter: aspInfo.sourceQuarter,
    isWacProxyAsp: aspInfo.isWacProxy,
    reportedNetPrice,
    aspConcessionBreakdown: {
      gpoDiscountRate: round4(effectiveGpoAvgRate),
      msoRebateRate: round4(effectiveMsoAvgRate),
      payerRebateIncludedInAsp: sim.includePayerRebateInAsp,
      payerRebateRate: round4(effectivePayerAvgRate),
      totalConcessionRate: round4(aspConcessionRate),
    },
    jcodeActive,
    denialRate: round2(denialRate),
    dsoDays,
    avgAcquisitionCost,
    avgReimbursement,
    avgClinicProfit,
    projectedSatisfaction,
    noStPatientRatio: round4(noStPatientRatio),
    noStBreakdown: {
      denominatorTotalTreated: totalTreatedPatients,
      continuingNoSt: Math.round(continuingNoStTotal),
      newPlanNoSt: Math.round(newPlanNoStTotal),
      waivedNoSt: Math.round(waivedNoStTotal),
      totalNoSt: Math.round(totalNoStPatients),
    },
    patientShare,
    unitShare,
    marketShare: unitShare,
    playerPatients: Math.round(totalPlayerPatients),
    unitsSold: roundedUnitsSold,
    totalMarketUnits,
    grossRevenue,
    deductions: {
      gpoDiscounts: gpoDiscountsAmt,
      msoRebates: msoRebatesAmt,
      payerRebates: payerRebatesAmt,
      statutoryRebates: statutoryRebatesAmt,
      wholesalerFee: wholesalerFeeAmt,
      total: totalDeductions,
    },
    netRevenue,
    contractExecutionCost,
    baseCommercialSpend,
    operatingSpend,
    operatingContribution: round2(netRevenue - operatingSpend),
    gpoAttainment,
    msoAttainment,
    payerBreakdown,
    competitorAsps: compAsps,
    iraBiosimilarSample: calcBiosimilarMedicareReimbursement(
      compAsps.AFLIBERCEPT_BIOSIM_A,
      compAsps.AFLIBERCEPT_2MG,
      q,
      DRUGS.AFLIBERCEPT_BIOSIM_A.first_asp_quarter,
      DRUGS.AFLIBERCEPT_BIOSIM_A.first_asp_date
    ),
  };
}

/**
 * 统一的推进单季核心（被 stepQuarter 与 previewContractHorizon 共用，确保 D14 预估与实际重放 100% 一致）
 */
function advanceQuarterCore(state, eventChoiceSelector = null) {
  if (state.finished) return { ok: false, error: '游戏已满 12 季度并结算，无法继续推进。' };
  if (state.pendingEvent) {
    if (typeof eventChoiceSelector === 'function') {
      const choiceId = eventChoiceSelector(state.pendingEvent, state.cashBalance);
      const evRes = applyAction(state, { type: 'RESOLVE_EVENT', choiceId });
      if (!evRes.ok) return evRes;
    } else {
      return { ok: false, error: `请先处理本季度事件 [${state.pendingEvent.title}] 后再推进季度。` };
    }
  }

  const noise = 0.97 + nextRandom(state) * 0.06;
  const result = previewQuarter(state, {}, noise);

  state.netPriceHistory.push(result.reportedNetPrice);
  state.cumulativeGrossRevenue = round2(state.cumulativeGrossRevenue + result.grossRevenue);
  state.cumulativeDiscounts = round2(state.cumulativeDiscounts + result.deductions.total);
  state.cumulativeNetRevenue = round2(state.cumulativeNetRevenue + result.netRevenue);
  state.cumulativeOperatingSpend = round2(state.cumulativeOperatingSpend + result.operatingSpend);
  state.cumulativeContractExecutionSpend = round2(state.cumulativeContractExecutionSpend + result.contractExecutionCost);
  state.cashBalance = round2(state.cashBalance + result.netRevenue - result.operatingSpend);
  state.cumulativeDoses += result.unitsSold;
  state.clinicSatisfaction = result.projectedSatisfaction;
  state.history.push(result);

  // 更新上一季实际兑现状态（用于下一季诊所采购参考及续约评估）
  for (const g of GPO_CATALOG) {
    state.prevChannelState.gpoDiscountById[g.id] = result.gpoAttainment[g.id].effectiveDiscount;
  }
  for (const m of MSO_CATALOG) {
    state.prevChannelState.msoRebateById[m.id] = result.msoAttainment[m.id].effectiveRebate;
    state.prevChannelState.msoPreferredById[m.id] = result.msoAttainment[m.id].protocolPreferred;
  }

  state.tempGpoDiscount = 0;
  if (state.bevacizumabShortageQuarters > 0) state.bevacizumabShortageQuarters -= 1;

  for (const key of Object.keys(state.evidence)) {
    const item = state.evidence[key];
    if (item.status === 'in_progress') {
      item.remainingQuarters -= 1;
      if (item.remainingQuarters <= 0) {
        item.status = 'done';
        item.remainingQuarters = 0;
        const meta = EVIDENCE_CATALOG.find((e) => e.id === key);
        state.lastActionLog.push(`Q${state.quarter} 结题生效: [${meta ? meta.name : key}]`);
      }
    }
  }

  if (state.quarter >= MAX_QUARTERS) {
    state.finished = true;
    state.lastActionLog.push('已完成全部 12 个季度，生成终局准入战报与综合评分。');
    return { ok: true, quarterResult: result, finished: true };
  }

  state.quarter += 1;
  const alreadyIds = new Set(state.triggeredEvents.map((e) => e.eventId));
  const candidates = EVENTS_CATALOG.filter(
    (e) => !alreadyIds.has(e.id) && state.quarter >= e.min_quarter && state.quarter <= e.max_quarter
  );
  if (candidates.length > 0) {
    const priorityEvent = candidates.find((e) => e.priority >= 100);
    if (priorityEvent) {
      state.pendingEvent = priorityEvent;
    } else if (state.triggeredEvents.length < 6 || nextRandom(state) < 0.75) {
      const idx = Math.floor(nextRandom(state) * candidates.length);
      state.pendingEvent = candidates[idx];
    }
  }

  return { ok: true, quarterResult: result, finished: false, nextEvent: state.pendingEvent };
}

export function stepQuarter(state) {
  return advanceQuarterCore(state, null);
}

/**
 * 共同事件处理规则（独立于策略、零额外合同费用优先）
 */
export function selectCommonEventChoice(evt, cashBalance) {
  const zeroCostB = evt.choices.find((c) => c.id === 'B' && (c.cost || 0) === 0);
  if (zeroCostB) return zeroCostB.id;
  const zeroCostAny = evt.choices.find((c) => (c.cost || 0) === 0);
  if (zeroCostAny) return zeroCostAny.id;
  const affordable = evt.choices.find((c) => (c.cost || 0) <= cashBalance);
  return (affordable || evt.choices[evt.choices.length - 1]).id;
}

/**
 * 修复 D14：合同预估用同一存档克隆并调用完全相同的 advanceQuarterCore() 与 selectCommonEventChoice() 走完两分支，
 * 保证与实际点击推进重放分毫不差！
 */
export function previewContractHorizon(state, candidateOverrides = {}) {
  const startQ = state.quarter;
  const horizonEnd = Math.min(MAX_QUARTERS, startQ + 2);
  const numSteps = horizonEnd - startQ + 1;

  function rolloutBranch(applyOverrides) {
    const sim = cloneState(state);
    if (applyOverrides) {
      if (candidateOverrides.wac !== undefined) sim.wac = candidateOverrides.wac;
      if (candidateOverrides.gpoContracts) sim.gpoContracts = { ...sim.gpoContracts, ...candidateOverrides.gpoContracts };
      if (candidateOverrides.msoContracts) sim.msoContracts = { ...sim.msoContracts, ...candidateOverrides.msoContracts };
      if (candidateOverrides.payerRebates) sim.payerRebates = { ...sim.payerRebates, ...candidateOverrides.payerRebates };
      if (candidateOverrides.hubLevel !== undefined) sim.hubLevel = candidateOverrides.hubLevel;
      if (candidateOverrides.repLevel !== undefined) sim.repLevel = candidateOverrides.repLevel;
    }

    const quarters = [];
    for (let idx = 0; idx < numSteps; idx++) {
      const stepRes = advanceQuarterCore(sim, selectCommonEventChoice);
      if (!stepRes.ok) break;
      const res = stepRes.quarterResult;
      quarters.push({
        quarter: res.quarter,
        effectiveAsp: res.effectiveAsp,
        isWacProxyAsp: res.isWacProxyAsp,
        reportedNetPrice: res.reportedNetPrice,
        avgClinicProfit: res.avgClinicProfit,
        netRevenue: res.netRevenue,
        operatingSpend: res.operatingSpend,
        contractExecutionCost: res.contractExecutionCost,
        patientShare: res.patientShare,
        unitShare: res.unitShare,
        noStPatientRatio: res.noStPatientRatio,
        gpoAttainment: res.gpoAttainment,
        msoAttainment: res.msoAttainment,
      });
      if (stepRes.finished) break;
    }
    return quarters;
  }

  const baseline = rolloutBranch(false);
  const proposed = rolloutBranch(true);

  const comparison = baseline.map((b, i) => {
    const p = proposed[i];
    return {
      quarter: b.quarter,
      baselineAsp: b.effectiveAsp,
      proposedAsp: p.effectiveAsp,
      deltaAsp: round2(p.effectiveAsp - b.effectiveAsp),
      baselineClinicMargin: b.avgClinicProfit,
      proposedClinicMargin: p.avgClinicProfit,
      deltaClinicMargin: round2(p.avgClinicProfit - b.avgClinicProfit),
      baselineNetRevenue: b.netRevenue,
      proposedNetRevenue: p.netRevenue,
      deltaNetRevenue: round2(p.netRevenue - b.netRevenue),
      baselineOperatingSpend: b.operatingSpend,
      proposedOperatingSpend: p.operatingSpend,
      proposedGpoAttainment: p.gpoAttainment,
      proposedMsoAttainment: p.msoAttainment,
    };
  });

  return {
    startQuarter: startQ,
    endQuarter: horizonEnd,
    truncatedAtQ12: startQ + 2 > MAX_QUARTERS,
    baseline,
    proposed,
    comparison,
  };
}

export function applyAction(state, action) {
  if (!state || state.finished) return { ok: false, error: '游戏已结束，无法继续操作。' };
  if (!action || !action.type) return { ok: false, error: '无效操作：缺少 action.type。' };
  if (state.pendingEvent && action.type !== 'RESOLVE_EVENT') {
    return { ok: false, error: `当前季度存在未处理的突发事件 (${state.pendingEvent.title})，请先做出抉择。` };
  }

  switch (action.type) {
    case 'SET_WAC': {
      if ((state.quarter - 1) % 4 !== 0) {
        return { ok: false, error: `非法操作：仅每年 Q1（第 1、5、9 季）允许调整 WAC，当前为 Q${state.quarter}。` };
      }
      const nextWac = Number(action.wac);
      if (!Number.isFinite(nextWac) || nextWac < CONSTANTS.MIN_WAC || nextWac > CONSTANTS.MAX_WAC) {
        return { ok: false, error: `非法 WAC：必须在 $${CONSTANTS.MIN_WAC} 至 $${CONSTANTS.MAX_WAC} 之间。` };
      }
      if (state.quarter > 1 && Math.abs(nextWac - state.wac) / state.wac > CONSTANTS.MAX_WAC_CHANGE_PCT + 1e-9) {
        return { ok: false, error: `非法调价幅度：单年 WAC 调整幅度不可超过 ±${CONSTANTS.MAX_WAC_CHANGE_PCT * 100}%。` };
      }
      const prev = state.wac;
      state.wac = round2(nextWac);
      if (state.quarter === 1) state.launchInitialAsp = state.wac;
      state.lastActionLog.push(`Q${state.quarter}: 调整 WAC 从 $${prev} -> $${state.wac}`);
      return { ok: true };
    }

    case 'SIGN_GPO': {
      const gpo = GPO_CATALOG.find((g) => g.id === action.gpoId);
      const tier = Number(action.tier);
      if (!gpo || !Number.isInteger(tier) || tier < 0 || tier >= gpo.tiers.length) {
        return { ok: false, error: `非法 GPO 合同参数：${action.gpoId} / tier=${action.tier}` };
      }
      if (tier >= 1 && (state.gpoContracts[gpo.id] || 0) === 0) {
        const execCost = SCORING_CONFIG.contract_execution_base_cost_per_quarter_usd.gpo_per_contract * state.market.implementation_cost_mult;
        if (state.cashBalance < execCost) {
          return { ok: false, error: `资源不足：签约 ${gpo.id} 需准备首季执行费 $${(execCost / 1e6).toFixed(2)}M，当前可用资金 $${(state.cashBalance / 1e6).toFixed(2)}M。` };
        }
      }
      state.gpoContracts[gpo.id] = tier;
      state.lastActionLog.push(`Q${state.quarter}: ${gpo.name} 签约目标档位设为 [${gpo.tiers[tier].label}]`);
      return { ok: true };
    }

    case 'SIGN_MSO': {
      const mso = MSO_CATALOG.find((m) => m.id === action.msoId);
      const tier = Number(action.tier);
      if (!mso || !Number.isInteger(tier) || tier < 0 || tier >= mso.tiers.length) {
        return { ok: false, error: `非法 MSO 合同参数：${action.msoId} / tier=${action.tier}` };
      }
      if (tier >= 1 && (state.msoContracts[mso.id] || 0) === 0) {
        const execCost = SCORING_CONFIG.contract_execution_base_cost_per_quarter_usd.mso_per_contract * state.market.implementation_cost_mult;
        if (state.cashBalance < execCost) {
          return { ok: false, error: `资源不足：签约 ${mso.id} 需准备首季执行费 $${(execCost / 1e6).toFixed(2)}M，当前可用资金 $${(state.cashBalance / 1e6).toFixed(2)}M。` };
        }
      }
      state.msoContracts[mso.id] = tier;
      state.lastActionLog.push(`Q${state.quarter}: ${mso.name} 签约目标档位设为 [${mso.tiers[tier].label}]`);
      return { ok: true };
    }

    case 'SIGN_PAYER_REBATE': {
      const payer = PAYER_PROFILES.find((p) => p.id === action.payerId);
      const tier = Number(action.tier);
      if (!payer) return { ok: false, error: `未知 Payer: ${action.payerId}` };
      if (payer.line_of_business === 'Traditional Medicare FFS') {
        return { ok: false, error: '非法操作：传统 Medicare FFS (MAC) 法定不允许签署商业返利合同。' };
      }
      if (!Number.isInteger(tier) || tier < 0 || tier >= PAYER_REBATE_TIERS.length) {
        return { ok: false, error: `非法 Payer 返利档位: ${action.tier}` };
      }
      if (tier >= 1 && (state.payerRebates[payer.id] || 0) === 0) {
        const execCost = SCORING_CONFIG.contract_execution_base_cost_per_quarter_usd.payer_per_contract * state.market.implementation_cost_mult;
        if (state.cashBalance < execCost) {
          return { ok: false, error: `资源不足：签约 ${payer.id} 需准备首季执行费 $${(execCost / 1e6).toFixed(2)}M。` };
        }
      }
      state.payerRebates[payer.id] = tier;
      state.lastActionLog.push(`Q${state.quarter}: ${payer.name} 医疗福利返利设为 [${PAYER_REBATE_TIERS[tier].label}]`);
      return { ok: true };
    }

    case 'SET_HUB': {
      const lvl = Number(action.level);
      if (!Number.isInteger(lvl) || lvl < 0 || lvl >= HUB_LEVELS.length) {
        return { ok: false, error: `非法报销支持中心等级: ${action.level}` };
      }
      state.hubLevel = lvl;
      state.lastActionLog.push(`Q${state.quarter}: 报销支持中心设为 [${HUB_LEVELS[lvl].label}]`);
      return { ok: true };
    }

    case 'SET_REPS': {
      const lvl = Number(action.level);
      if (!Number.isInteger(lvl) || lvl < 1 || lvl > REP_LEVELS.length) {
        return { ok: false, error: `非法医药代表规模等级: ${action.level}` };
      }
      state.repLevel = lvl;
      state.lastActionLog.push(`Q${state.quarter}: 医药代表规模设为 [${REP_LEVELS[lvl - 1].label}]`);
      return { ok: true };
    }

    case 'INVEST_EVIDENCE': {
      const ev = EVIDENCE_CATALOG.find((e) => e.id === action.evidenceId);
      if (!ev) return { ok: false, error: `未知临床证据项目: ${action.evidenceId}` };
      const cur = state.evidence[ev.id];
      if (cur.status !== 'none') return { ok: false, error: `证据项目 [${ev.name}] 已启动或已完成，不可重复立项。` };
      if (state.cashBalance < ev.cost) {
        return { ok: false, error: `资源不足：当前可用资金 $${(state.cashBalance / 1e6).toFixed(2)}M 小于研究立项所需 $${(ev.cost / 1e6).toFixed(2)}M。` };
      }
      state.cashBalance = round2(state.cashBalance - ev.cost);
      state.cumulativeEvidenceSpend = round2(state.cumulativeEvidenceSpend + ev.cost);
      state.evidence[ev.id] = {
        status: 'in_progress',
        startedQuarter: state.quarter,
        effectiveQuarter: state.quarter + ev.duration_quarters,
        remainingQuarters: ev.duration_quarters,
      };
      state.lastActionLog.push(`Q${state.quarter}: 立项研究 [${ev.name}]（扣减现金 $${(ev.cost / 1e6).toFixed(1)}M，将于 Q${state.quarter + ev.duration_quarters} 生效）`);
      return { ok: true };
    }

    case 'RESOLVE_EVENT': {
      if (!state.pendingEvent) return { ok: false, error: '当前没有待处理的事件。' };
      const evt = state.pendingEvent;
      const choice = evt.choices.find((c) => c.id === action.choiceId);
      if (!choice) return { ok: false, error: `非法事件选项: ${action.choiceId}` };
      if (choice.cost && state.cashBalance < choice.cost) {
        return { ok: false, error: `资源不足：选择 [${choice.id}] 需支出 $${(choice.cost / 1e6).toFixed(2)}M，当前可用资金 $${(state.cashBalance / 1e6).toFixed(2)}M。` };
      }
      if (choice.cost) {
        state.cashBalance = round2(state.cashBalance - choice.cost);
        state.cumulativeEventSpend = round2(state.cumulativeEventSpend + choice.cost);
      }
      const fx = choice.effects || {};
      if (fx.bevacizumab_shortage_quarters) {
        state.bevacizumabShortageQuarters = Math.max(state.bevacizumabShortageQuarters, fx.bevacizumab_shortage_quarters);
      }
      if (fx.mso_merger_boost_pct) {
        const delta = fx.mso_merger_boost_pct / 100;
        const shiftFromInd = Math.min(state.channelReach.independent, delta * 0.6);
        const shiftFromGpo = Math.min(state.channelReach.gpoOnly, delta - shiftFromInd);
        state.channelReach.independent = round4(state.channelReach.independent - shiftFromInd);
        state.channelReach.gpoOnly = round4(state.channelReach.gpoOnly - shiftFromGpo);
        state.channelReach.msoOnly = round4(state.channelReach.msoOnly + shiftFromInd + shiftFromGpo);
        state.channelReach.msoTotal = round4(state.channelReach.msoOnly + state.channelReach.overlap);
      }
      if (fx.payer_step_shift) state.payerStepShift = true;
      if (fx.competitor_safety_hit) state.competitorSafetyHit = round2(state.competitorSafetyHit + fx.competitor_safety_hit);
      if (fx.pa_override_boost) state.paOverrideBoost = round2(state.paOverrideBoost + fx.pa_override_boost);
      if (fx.temp_gpo_discount) state.tempGpoDiscount = round2(state.tempGpoDiscount + fx.temp_gpo_discount);
      if (fx.gpo2_bonus) state.tempGpoDiscount = round2(state.tempGpoDiscount + fx.gpo2_bonus * 0.5);
      if (fx.denial_mod) state.tempDenialMod = round2(state.tempDenialMod + fx.denial_mod);
      if (fx.satisfaction_delta) state.clinicSatisfaction = clamp(state.clinicSatisfaction + fx.satisfaction_delta, 5, 99);

      state.triggeredEvents.push({
        quarter: state.quarter,
        eventId: evt.id,
        title: evt.title,
        choiceId: choice.id,
        choiceLabel: choice.label,
      });
      state.pendingEvent = null;
      state.lastActionLog.push(`Q${state.quarter}: 处理事件 [${evt.title}] -> 选择 ${choice.id}`);
      return { ok: true };
    }

    default:
      return { ok: false, error: `未知操作类型: ${action.type}` };
  }
}

/**
 * 修复 E11：没有任何已公布 ASP 季度时 meanAspUsd 返回 null（不再填 WAC 代理）；
 * 返回未舍入 rawScore 用于精确平局/独赢判定，并同时按 MAD2 旧口径重算用于跨版比对。
 */
export function calculateScore(state) {
  const hist = state.history || [];
  if (hist.length === 0) {
    return {
      rawScore: 0,
      totalScore: 0,
      cumulativeNetRevenue: 0,
      cumulativeOperatingSpend: 0,
      cumulativeContractExecutionSpend: 0,
      cumulativeEvidenceSpend: state.cumulativeEvidenceSpend || 0,
      cumulativeEventSpend: state.cumulativeEventSpend || 0,
      operatingProfitUsd: 0,
      meanAspUsd: null,
      wacProxyQuarters: [],
      weightedClinicMarginUsd: 0,
      q12PatientSharePct: 0,
      q12UnitSharePct: 0,
      q12NoStPct: 0,
      clinicSatisfaction: state.clinicSatisfaction,
      r2LegacyScore: 0,
      breakdown: { operatingProfitScore: 0, marketShareScore: 0, clinicScore: 0, noStScore: 0 },
    };
  }

  const publishedAspQuarters = hist.filter((h) => !h.isWacProxyAsp);
  const wacProxyQuarters = hist.filter((h) => h.isWacProxyAsp).map((h) => h.quarter);
  const meanAspUsd = publishedAspQuarters.length > 0
    ? round2(publishedAspQuarters.reduce((s, h) => s + h.effectiveAsp, 0) / publishedAspQuarters.length)
    : null;

  const totalUnits = hist.reduce((s, h) => s + h.unitsSold, 0);
  const weightedClinicMarginUsd = totalUnits > 0
    ? round2(hist.reduce((s, h) => s + h.avgClinicProfit * h.unitsSold, 0) / totalUnits)
    : 0;

  const lastQ = hist[hist.length - 1];
  const q12PatientSharePct = round2(lastQ.patientShare * 100);
  const q12UnitSharePct = round2(lastQ.unitShare * 100);
  const q12NoStPct = round2(lastQ.noStPatientRatio * 100);

  const operatingProfitUsd = round2(
    state.cumulativeNetRevenue - state.cumulativeOperatingSpend - state.cumulativeEvidenceSpend - state.cumulativeEventSpend
  );

  const operatingProfitScore = clamp((operatingProfitUsd / CONSTANTS.SCORE_TARGETS.operatingProfitUsd) * 100, 0, 100);
  const marketShareScore = clamp((lastQ.patientShare / CONSTANTS.SCORE_TARGETS.patientShare) * 100, 0, 100);
  const profitPart = clamp((Math.max(0, weightedClinicMarginUsd) / CONSTANTS.SCORE_TARGETS.clinicProfitPerDose) * 100, 0, 100);
  const clinicScore = 0.5 * profitPart + 0.5 * state.clinicSatisfaction;
  const noStScore = clamp(lastQ.noStPatientRatio * 100, 0, 100);

  const w = SCORING_CONFIG.weights;
  const rawScore =
    w.operating_profit * operatingProfitScore +
    w.patient_share * marketShareScore +
    w.clinic_economics * clinicScore +
    w.no_st_access * noStScore;

  // 同步用 MAD2 旧口径重算对照（仅用 cumulativeNetRevenue / $700M 未扣减合同执行费与运营费）
  const r2LegacyNetRevScore = clamp((state.cumulativeNetRevenue / 700000000) * 100, 0, 100);
  const r2LegacyScore = round2(
    0.35 * r2LegacyNetRevScore + 0.25 * marketShareScore + 0.20 * clinicScore + 0.20 * noStScore
  );

  return {
    rawScore,
    totalScore: round2(rawScore),
    cumulativeNetRevenue: round2(state.cumulativeNetRevenue),
    cumulativeGrossRevenue: round2(state.cumulativeGrossRevenue),
    cumulativeDiscounts: round2(state.cumulativeDiscounts),
    cumulativeOperatingSpend: round2(state.cumulativeOperatingSpend),
    cumulativeContractExecutionSpend: round2(state.cumulativeContractExecutionSpend),
    cumulativeEvidenceSpend: round2(state.cumulativeEvidenceSpend),
    cumulativeEventSpend: round2(state.cumulativeEventSpend),
    operatingProfitUsd,
    meanAspUsd,
    wacProxyQuarters,
    weightedClinicMarginUsd,
    q12PatientSharePct,
    q12UnitSharePct,
    q12NoStPct,
    clinicSatisfaction: round2(state.clinicSatisfaction),
    eventsResolved: state.triggeredEvents.length,
    r2LegacyScore,
    breakdown: {
      operatingProfitScore: round2(operatingProfitScore),
      marketShareScore: round2(marketShareScore),
      clinicScore: round2(clinicScore),
      noStScore: round2(noStScore),
    },
  };
}

export const STRATEGY_PRESETS = Object.freeze({
  none: {
    id: 'none',
    name: '1. 不签任何合同 (none)',
    description: '不签 GPO、MSO 或 Payer 合同，保留资金与价格空间。',
  },
  gpo: {
    id: 'gpo',
    name: '2. 仅全部可签 GPO 深档 (gpo)',
    description: '对全部可签 GPO 选择深档，不签 MSO 或 Payer。',
  },
  mixed: {
    id: 'mixed',
    name: '3. 中档 GPO + 可签 MSO 份额合同 (mixed)',
    description: '对全部可签 GPO 选择中档，向可签 MSO 提供份额合同，不签 Payer。',
  },
  payer: {
    id: 'payer',
    name: '4. 仅 Commercial Payer 返利 (payer)',
    description: '只向 Commercial Payer 提供达到优选门槛所需的返利，按实际裁定记录结果。',
  },
});

export function runStrategy(strategyId, seed = 2026, options = {}) {
  if (!STRATEGY_PRESETS[strategyId]) {
    throw new Error(`未知策略代码: ${strategyId}（可选: none, gpo, mixed, payer）`);
  }
  const state = createGame(seed, {
    initialWac: CONSTANTS.INITIAL_WAC,
    hubLevel: 1,
    repLevel: 2,
    market: options.market,
    includePayerRebateInAsp: options.includePayerRebateInAsp,
  });

  const actionTrace = [];

  if (strategyId === 'gpo') {
    for (const g of GPO_CATALOG) {
      const r = applyAction(state, { type: 'SIGN_GPO', gpoId: g.id, tier: 3 });
      actionTrace.push({ quarter: 1, action: `SIGN_GPO ${g.id}=Tier3`, ok: r.ok, note: r.error || 'signed' });
    }
  } else if (strategyId === 'mixed') {
    for (const g of GPO_CATALOG) {
      const r = applyAction(state, { type: 'SIGN_GPO', gpoId: g.id, tier: 2 });
      actionTrace.push({ quarter: 1, action: `SIGN_GPO ${g.id}=Tier2`, ok: r.ok, note: r.error || 'signed' });
    }
    for (const m of MSO_CATALOG) {
      const r = applyAction(state, { type: 'SIGN_MSO', msoId: m.id, tier: 2 });
      actionTrace.push({ quarter: 1, action: `SIGN_MSO ${m.id}=Tier2`, ok: r.ok, note: r.error || 'signed' });
    }
  } else if (strategyId === 'payer') {
    for (const p of PAYER_PROFILES.filter((x) => x.line_of_business === 'Commercial')) {
      const r = applyAction(state, { type: 'SIGN_PAYER_REBATE', payerId: p.id, tier: 1 });
      actionTrace.push({ quarter: 1, action: `SIGN_PAYER_REBATE ${p.id}=Tier1 (6%门槛)`, ok: r.ok, note: r.error || 'signed' });
    }
  } else {
    actionTrace.push({ quarter: 1, action: 'NONE', ok: true, note: '保持零合同' });
  }

  for (let q = 1; q <= MAX_QUARTERS; q++) {
    if (state.pendingEvent) {
      const evt = state.pendingEvent;
      const choiceId = selectCommonEventChoice(evt, state.cashBalance);
      const res = applyAction(state, { type: 'RESOLVE_EVENT', choiceId });
      if (!res.ok) throw new Error(res.error);
      actionTrace.push({ quarter: q, action: `EVENT ${evt.id} -> ${choiceId}`, ok: true });
    }
    const stepRes = stepQuarter(state);
    if (!stepRes.ok) throw new Error(stepRes.error);
    const qr = stepRes.quarterResult;
    actionTrace.push({
      quarter: q,
      action: `STEP Q${q}`,
      gpoAttained: Object.values(qr.gpoAttainment).map((x) => `${x.gpoId}:${x.achievedTier}/${x.contractedTier}(${x.actualUnits}u)`).join('; '),
      msoAttained: Object.values(qr.msoAttainment).map((x) => `${x.msoId}:${x.achievedTier}/${x.contractedTier}(${(x.metricValue * 100).toFixed(1)}%)`).join('; '),
      asp: qr.effectiveAsp,
      clinicMargin: qr.avgClinicProfit,
      netRev: qr.netRevenue,
      execCost: qr.contractExecutionCost,
      operatingSpend: qr.operatingSpend,
      cashAfter: state.cashBalance,
    });
  }

  return {
    strategyId,
    strategyName: STRATEGY_PRESETS[strategyId].name,
    seed,
    market: state.market,
    score: calculateScore(state),
    actionTrace,
    state,
  };
}
