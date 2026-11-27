/** 节点色板：起始色 → 结束色，边线色，标签底色。与节点规范一致。 */
function nodeFace(name, frontBleed) {
  return {
    face: `/assets/nodes/${name}.svg`,
    front: `/assets/nodes/${name}${frontBleed ? '' : '-front'}.svg`,
    mid: `/assets/nodes/${name}-mid.svg`,
    back: `/assets/nodes/${name}-back.svg`,
    frontBleed,
  }
}

export const NODE_TYPES = {
  zhao: { char: '招', start: '#41E4A7', end: '#11AC71', edge: '#23996D', chip: 'rgba(17,172,113,0.2)', ...nodeFace('zhao', true) },
  dai: { char: '代', start: '#41F6EF', end: '#0EA09A', edge: '#12A49E', chip: 'rgba(14,160,154,0.2)', ...nodeFace('dai', true) },
  xiang: { char: '项', start: '#FFBB92', end: '#E67B39', edge: '#C66A32', chip: 'rgba(230,123,57,0.2)', ...nodeFace('xiang', false) },
  tou: { char: '投', start: '#9CC0FF', end: '#1967EE', edge: '#2665D3', chip: 'rgba(25,103,238,0.2)', ...nodeFace('tou', false) },
  zhuan: { char: '专', start: '#D269EE', end: '#9032A9', edge: '#8830A0', chip: 'rgba(144,50,169,0.2)', ...nodeFace('zhuan', false) },
  gong: { char: '工', start: '#9CE15A', end: '#53891F', edge: '#5E9D21', chip: 'rgba(83,137,31,0.2)', ...nodeFace('gong', true) },
  biao: { char: '标', start: '#8DDEFF', end: '#1491C4', edge: '#1491C4', chip: 'rgba(20,145,196,0.2)', ...nodeFace('biao', false) },
  jian: { char: '监', start: '#E9EB57', end: '#9D9F1B', edge: '#9D9F1B', chip: 'rgba(157,159,27,0.2)', ...nodeFace('jian', true) },
}

const PROJECT_PROPS = [
  { label: '建设项目', value: '观山湖区第八小学建设' },
  { label: '固投代码', value: 'GY-GSHQ000234223445' },
  { label: '交易中心', value: '贵州省公共资源交易中心' },
  { label: '监管部门', value: '贵州省教育厅' },
  { label: '招标项目名称', value: '观山湖区第八小学扩建工程' },
  { label: '招标项目编码', value: 'GY00234223445' },
  { label: '招标单位', value: '贵州省教育局' },
  { label: '招标代理', value: '贵州恒信招标有限公司' },
  { label: '项目类型', value: '工程建设' },
  { label: '所属行业', value: '房屋建筑' },
  { label: '所属领域', value: '高标准农田' },
  { label: '招标方式', value: '公开招标' },
  { label: '资金来源', value: '自筹资金' },
  { label: '项目规模', value: '8650万元' },
  { label: '标段数量', value: '4' },
  { label: '是否远程异地', value: '是' },
]

function node(partial) {
  return {
    parentId: 'project',
    collapsed: false,
    checked: false,
    aggregate: false,
    hiddenIds: [],
    props: [],
    ...partial,
  }
}

function bidderNode(id, name, extra = {}) {
  return node({
    id,
    type: 'tou',
    name,
    props: [
      { label: '企业名称', value: name },
      { label: '投标项目', value: '观山湖区第八小学扩建工程' },
      { label: '投标标段', value: '施工标段' },
      { label: 'CA联系人', value: extra.contact || '—' },
      { label: '联系电话', value: extra.phone || '1**********' },
      { label: '统一社会信用代码', value: extra.code || '91520100MA******' },
    ],
    ...extra,
  })
}

function buildHiddenBidders() {
  const stems = ['黔峰', '恒宇', '瑞坤', '鼎盛', '联创', '远航', '宏图', '嘉和', '中诚', '锦程', '博远', '安泰', '鸿基', '正德', '晟达', '万邦', '天成']
  const tails = ['建设', '工程', '建工', '装饰', '科技']
  const list = []
  for (let i = 1; i <= 83; i += 1) {
    const name = `${stems[i % stems.length]}${tails[i % tails.length]}${i}号有限公司`
    list.push(bidderNode(`bid-${i}`, name, { x: 50, y: 70 }))
  }
  return list
}

export function createModel() {
  const hidden = buildHiddenBidders()
  const nodes = {
    project: node({
      id: 'project',
      type: 'xiang',
      name: '观山湖区第八小学扩建工程',
      parentId: null,
      x: 50,
      y: 40,
      props: PROJECT_PROPS,
    }),
    liang: node({
      id: 'liang', type: 'gong', name: '梁辉', x: 26, y: 14,
      props: [
        { label: '姓名', value: '梁辉' },
        { label: '身份', value: '工作人员' },
        { label: '所属单位', value: '贵州省教育局' },
        { label: '参与环节', value: '项目进场登记' },
      ],
    }),
    cui: node({
      id: 'cui', type: 'gong', name: '崔雪', x: 16, y: 36,
      props: [
        { label: '姓名', value: '崔雪' },
        { label: '身份', value: '工作人员' },
        { label: '所属单位', value: '观山湖区教育局' },
        { label: '参与环节', value: '开标现场' },
      ],
    }),
    edu: node({
      id: 'edu', type: 'zhao', name: '贵州省教育局', x: 48, y: 8,
      props: [
        { label: '单位名称', value: '贵州省教育局' },
        { label: '单位角色', value: '招标人' },
        { label: '招标项目', value: '观山湖区第八小学扩建工程' },
        { label: '监管部门', value: '贵州省教育厅' },
      ],
    }),
    jiaxin: node({
      id: 'jiaxin', type: 'dai', name: '嘉信招标有限公司', x: 72, y: 14,
      props: [
        { label: '机构名称', value: '嘉信招标有限公司' },
        { label: '单位角色', value: '招标代理' },
        { label: '代理项目', value: '观山湖区第八小学扩建工程' },
        { label: '项目负责人', value: '刘诗涵' },
      ],
    }),
    liu: node({
      id: 'liu', type: 'zhuan', name: '刘诗涵', x: 82, y: 22,
      props: [
        { label: '姓名', value: '刘诗涵' },
        { label: '身份', value: '评标专家' },
        { label: '专业', value: '建筑工程' },
        { label: '参与标段', value: '施工标段' },
      ],
    }),
    hu: node({
      id: 'hu', type: 'zhuan', name: '胡静', x: 92, y: 36,
      props: [
        { label: '姓名', value: '胡静' },
        { label: '身份', value: '评标专家' },
        { label: '专业', value: '工程造价' },
        { label: '参与标段', value: '施工标段' },
      ],
    }),
    zhang: node({
      id: 'zhang', type: 'zhuan', name: '张明', x: 74, y: 46,
      props: [
        { label: '姓名', value: '张明' },
        { label: '身份', value: '评标专家' },
        { label: '专业', value: '市政公用' },
        { label: '参与标段', value: '勘察设计标段' },
      ],
    }),
    shigong: node({
      id: 'shigong', type: 'biao', name: '施工标段', x: 58, y: 62,
      props: [
        { label: '标段名称', value: '观山湖区第八小学施工标段' },
        { label: '标段编号', value: '第二标段' },
        { label: '专业', value: '施工建设' },
        { label: '预算', value: '650万元' },
        { label: '是否暗标评审', value: '是' },
        { label: '中标单位', value: '联创建筑科技有限公司' },
        { label: '评标办法', value: '联创建筑科技有限公司' },
        { label: '建设内容', value: '观山湖区第八小学施工标段主要建设内容为新建教学综合楼、普通教学楼、食堂及风雨操场，配套建设科学实验室、美术室、音乐室、图...', span: 4 },
      ],
    }),
    kancha: node({
      id: 'kancha', type: 'biao', name: '勘察设计标段', x: 34, y: 56,
      props: [
        { label: '标段名称', value: '观山湖区第八小学勘察设计标段' },
        { label: '标段编号', value: '第一标段' },
        { label: '专业', value: '勘察设计' },
        { label: '预算', value: '1200万元' },
        { label: '是否暗标评审', value: '否' },
        { label: '评标办法', value: '综合评估法' },
        { label: '建设内容', value: '包含校园总平、教学楼及配套用房的方案设计与施工图设计。', span: 4 },
      ],
    }),
    hengji: bidderNode('hengji', '恒基建设发展有限公司', {
      x: 14, y: 72, checked: true, phone: '138****2618', contact: '相同联系人', code: '91520115MA6H****1X',
    }),
    ruida: bidderNode('ruida', '瑞达能源工程有限公司', {
      x: 34, y: 76, checked: true, phone: '138****2618', contact: '相同联系人', code: '91520115MA6R****2Y',
    }),
    yangcheng: bidderNode('yangcheng', '羊城云创科技有限公司', {
      x: 52, y: 74, phone: '139****8821', contact: '周宁', code: '91520100MA6Y****3K',
    }),
    huayu: bidderNode('huayu', '华宇建工集团有限公司', {
      x: 74, y: 76, phone: '136****4402', contact: '陈立', code: '91520100MA6A****8P',
    }),
    agg: node({
      id: 'agg',
      type: 'tou',
      name: '其他投标单位',
      aggregate: true,
      x: 90,
      y: 66,
      hiddenIds: hidden.map((item) => item.id),
      props: [
        { label: '节点类型', value: '投标人聚合' },
        { label: '折叠主体', value: '83 家投标单位' },
        { label: '展开规则', value: '剩余数量大于 10 时，展示 9 个单节点 + 1 个聚合节点' },
      ],
    }),
  }

  hidden.forEach((item) => {
    nodes[item.id] = item
  })

  return {
    selectedId: 'project',
    nodes,
    children: {
      project: ['liang', 'edu', 'jiaxin', 'liu', 'hu', 'zhang', 'shigong', 'kancha', 'cui', 'hengji', 'ruida', 'yangcheng', 'huayu', 'agg'],
    },
  }
}

const EVIDENCE = '在观山湖区第八小学扩建工程，投标人 恒基建设发展有限公司、瑞达建设工程有限公司、云诚云启科技有限公司 等 办理 CA 时出现相同信息：'
const EVIDENCE_BOLD = '联系人手机号 138****2618、经办人身份证号一致'

function reportItem(id, warningId, expanded, level = '高风险', code = '21-1-20260427-001', tone = 'red', levelText = '高') {
  return {
    id,
    warningId,
    expanded,
    levelTone: tone,
    levelText,
    subjectType: 'xiang',
    subject: '观山湖区第八小学扩建工程',
    problem: '投标人CA经办人相同',
    fields: [
      { label: '监管模型', value: '投标人CA经办人相同' },
      { label: '预警编号', value: code },
      { label: '预警级别', value: level },
      { label: '生成时间', value: '2026-4-27 14:32:08' },
      { label: '异常模型', value: '围标串标（子类型：CA联系人相同）' },
    ],
    evidence: EVIDENCE,
    evidenceBold: EVIDENCE_BOLD,
  }
}

export function buildReportItem(warning, index) {
  const mid = warning.level === '中'
  return reportItem(
    `r-${warning.id}-${index}`,
    warning.id,
    true,
    mid ? '中风险' : '高风险',
    `21-1-20260427-${String(index).padStart(3, '0')}`,
    mid ? 'purple' : warning.tone || 'red',
    warning.level,
  )
}

function warningDetail(code, levelText) {
  return {
    headline: '投标人CA经办人相同',
    model: '投标人CA经办人相同',
    code,
    levelText,
    createdAt: '2026-4-27 14:32:08',
    anomaly: '围标串标（子类型：CA联系人相同）',
    explain: EVIDENCE,
    explainBold: EVIDENCE_BOLD,
  }
}

export function createWarnings() {
  return [
    {
      id: 'w1',
      tone: 'red',
      level: '高',
      problem: 'CA锁联系人相同',
      time: '2026.5.22 11:33:24',
      status: '未处置',
      phase: '评标',
      detail: warningDetail('21-1-20260427-001', '高风险'),
      entities: [
        {
          id: 'annex-project',
          type: 'xiang',
          name: '观山湖区第八小学附属设施工程',
          props: [
            { label: '建设项目', value: '观山湖区第八小学附属设施工程' },
            { label: '招标项目名称', value: '观山湖区第八小学附属设施工程' },
            { label: '关联预警', value: 'CA锁联系人相同' },
            { label: '节点状态', value: '收起' },
          ],
        },
      ],
    },
    {
      id: 'w2',
      tone: 'red',
      level: '高',
      problem: 'CA锁联系人相同',
      time: '2026.5.22 11:33:24',
      status: '已添加',
      phase: '评标',
      detail: warningDetail('21-1-20260427-001', '高风险'),
      entities: [],
    },
    {
      id: 'w3',
      tone: 'purple',
      level: '中',
      problem: 'CA锁联系人相同',
      time: '2026.5.22 11:33:24',
      status: '已添加',
      phase: '评标',
      detail: warningDetail('21-1-20260427-003', '中风险'),
      entities: [],
    },
    {
      id: 'w4',
      tone: 'orange',
      level: '高',
      problem: 'CA锁联系人相同',
      time: '2026.5.22 11:33:24',
      status: '已添加',
      phase: '评标',
      detail: warningDetail('21-1-20260427-002', '高风险'),
      entities: [],
    },
  ]
}

export function createReport() {
  return {
    code: 'XD-20261111-323434',
    name: '观山湖区第八小学扩建工程',
    problem:
      '本次共归集 7 张预警卡片（高风险 5 张、中风险 2 张），主要涉及黔峰、恒宇建设、瑞坤等 8 个主体。综合卡片预警内容，集中反映CA锁联系人相同、投标人特征码相同、投标人相邻时间下载上传解密文件、投标报价异常等等风险信号，相关交易环节存在需重点核查的合规与公平性问题。',
    laws: [
      '《中华人民共和国招投标法》第二十一条',
      '《中华人民共和国劳动法》第二条',
      '《中华人民共和国招投标法》第七十一条',
    ],
    guide:
      '1. 对照预警卡片核实涉及主体、事项及模型分析结论，补充交易过程与关系图谱等佐证。\n2. 结合发现问题开展交叉比对，确认是否存在围标串标、利益输送等需立案或移交的情形。\n3. 按职责分工发起核查、约谈或线索移交，并在系统中登记处置进展与反馈结果。\n\n建议移交/协同部门：公共资源交易中心、行业主管部门、纪检监察部门、审计部门。',
    status: '未生成',
    items: [
      reportItem('r1', 'w2', true),
      reportItem('r2', 'w4', false, '高风险', '21-1-20260427-002'),
    ],
    folders: [
      { id: 'project-files', name: '项目文件', files: ['项目立项批文.pdf', '项目招标公告.pdf'] },
      { id: 'other-files', name: '其他附件', files: ['检查情况说明.pdf'] },
    ],
  }
}

export const FILE_TREE = [
  {
    id: 'project-files',
    name: '项目文件',
    children: [
      { id: 'approval', name: '项目立项批文.pdf' },
      { id: 'project-notice', name: '项目招标公告.pdf' },
    ],
  },
  {
    id: 'section-files',
    name: '标段文件',
    children: [
      {
        id: 'notice-info',
        name: '公告信息',
        children: [
          {
            id: 'tender-docs',
            name: '招标文件',
            children: [
              { id: 'tender-body', name: '招标文件正文.pdf', kind: 'bid' },
              { id: 'review-sheet', name: '审查表.pdf' },
            ],
          },
          {
            id: 'tender-notice',
            name: '招标公告',
            children: [{ id: 'tender-notice-file', name: '招标公告.pdf' }],
          },
        ],
      },
      {
        id: 'eval-info',
        name: '评标信息',
        children: [
          {
            id: 'eval-report',
            name: '评标报告',
            children: [
              { id: 'eval-summary', name: '评标专家汇总表.pdf' },
              { id: 'eval-li', name: '专家李阳评标报告.pdf' },
              { id: 'eval-ma', name: '专家马建评标报告.pdf' },
              { id: 'eval-wang', name: '专家王超评标报告.pdf' },
            ],
          },
        ],
      },
      {
        id: 'win-info',
        name: '中标结果信息',
        children: [
          {
            id: 'win-public',
            name: '中标候选人公示',
            children: [{ id: 'win-public-file', name: '中标候选人公示.pdf' }],
          },
          {
            id: 'win-notice',
            name: '中标候选人公告',
            children: [{ id: 'win-notice-file', name: '中标候选人公告.pdf' }],
          },
        ],
      },
    ],
  },
]

const BID_LETTER = [
  { kind: 'title', text: '1-1 投标函' },
  { kind: 'p', text: '**********指挥部（招标人名称）：' },
  { kind: 'p', text: '1. 我方已仔细研究了********工程施工总承包招标文件的全部内容，愿以人民币（大写）********（￥**万元）的投标总价，按造总承包该工程。工期 *** 日历天，按合同约定实施和完成承包工程，修补工程中的任何缺陷，工程质量达到符合********现行规定，合格率100% 。' },
  { kind: 'p', text: '2. 我方承诺在投标有效期内不修改、撤销投标文件。' },
  { kind: 'p', text: '3. 随同本投标函提交投标保证金一份，金额为人民币（大写）****** 元（********）。' },
  { kind: 'p', text: '4. 如我方中标：' },
  { kind: 'p', text: '（1）我方承诺在收到中标通知书后，在中标通知书规定的期限内与你方签订合同。' },
  { kind: 'p', text: '（2）随同本投标函递交的投标函附录属于合同文件的组成部分。' },
  { kind: 'p', text: '（3）我方承诺按照招标文件规定向你方递交履约担保。' },
  { kind: 'p', text: '（4）我方承诺在合同约定的期限内完成并移交全部工程。' },
  { kind: 'p', text: '5. 我方在此声明，所递交的投标文件及有关资料内容完整、真实和准确，且不存在第二章“投标人须知”第1.4.3项规定的任何一种情形。' },
  { kind: 'p', text: '6. 在正式合同签署并生效之前，本投标函连同你方的中标通知书，将构成我方与你方之间的合同文件。' },
]

export function filePages(file) {
  if (file?.kind === 'bid') {
    return Array.from({ length: 14 }, (_, index) => {
      if (index === 0) return BID_LETTER
      return [
        { kind: 'title', text: `1-${index + 1} 投标函附录` },
        { kind: 'p', text: '观山湖区第八小学扩建工程 · 施工总承包' },
        { kind: 'p', text: `本页为投标函附录第 ${index + 1} 页，共 14 页。附录载明工期、质量标准、投标保证金及项目经理等承诺事项，与投标函一并构成投标文件。` },
      ]
    })
  }
  const title = (file?.name || '文件').replace(/\.pdf$/i, '')
  return [
    [
      { kind: 'title', text: title },
      { kind: 'p', text: '观山湖区第八小学扩建工程' },
      { kind: 'p', text: '贵州省公共资源交易中心' },
      { kind: 'p', text: `本文件用于该项目预警办理中的材料核对。文件名称：${file?.name || ''}。办理时请结合预警卡片中的主体、联系人及交易环节交叉核验。` },
    ],
  ]
}

export const NAV_ITEMS = ['工作台', '会商管理', '预警办理', '统计分析', '预警分配规则']

export const FLOW_STEPS = [
  { name: '省受理', state: 'done' },
  { name: '市办理', state: 'done' },
  { name: '区县受理', state: 'current' },
  { name: '市结果确认', state: 'todo' },
  { name: '省结果确认', state: 'todo' },
]

export function createWorkspace() {
  return {
    model: createModel(),
    warnings: createWarnings(),
    report: createReport(),
  }
}
