import type { Scale } from './types';

export const mchatScale: Scale = {
  metadata: {
    id: 'mchat',
    name: 'M-CHAT量表',
    fullName: '修订版幼儿孤独症筛查量表 (Modified Checklist for Autism in Toddlers)',
    description: '早期筛查孤独症谱系障碍风险的简便工具，适用于常规儿科检查。',
    ageRange: '16-30个月',
    duration: '5-10分钟',
    version: 'R/F',
    author: 'Diana Robins',
    purpose: '早期筛查孤独症风险的便民工具'
  },
  questions: [
    {
      id: 'mchat_01',
      text: '如果您指向房间另一端的东西，您的孩子会看吗？',
      description: '评估共同注意能力-追随指示',
      options: [
        { value: 0, label: '是', description: '孩子能够追随指示方向看去' },
        { value: 1, label: '否', description: '孩子不会追随指示方向' }
      ],
      required: true
    },
    {
      id: 'mchat_02',
      text: '您曾经怀疑过您的孩子有听力问题吗？',
      description: '评估是否存在听力问题的担忧',
      options: [
        { value: 0, label: '否', description: '没有怀疑听力问题' },
        { value: 1, label: '是', description: '曾经怀疑过听力问题' }
      ],
      required: true
    },
    {
      id: 'mchat_03',
      text: '您的孩子玩假装游戏吗？（例如：假装喝茶，假装喂娃娃，假装打电话）',
      description: '评估象征性游戏能力',
      options: [
        { value: 0, label: '是', description: '孩子会玩假装游戏' },
        { value: 1, label: '否', description: '孩子不会玩假装游戏' }
      ],
      required: true
    },
    {
      id: 'mchat_04',
      text: '您的孩子喜欢爬上东西吗？（例如：爬楼梯）',
      description: '评估运动发展和探索行为',
      options: [
        { value: 0, label: '是', description: '孩子喜欢攀爬活动' },
        { value: 1, label: '否', description: '孩子不喜欢攀爬活动' }
      ],
      required: true
    },
    {
      id: 'mchat_05',
      text: '您的孩子会用食指指东西表示想要某物吗？',
      description: '评估原始性共同注意（要求功能）',
      options: [
        { value: 0, label: '是', description: '孩子会用手指表达需求' },
        { value: 1, label: '否', description: '孩子不会用手指表达需求' }
      ],
      required: true
    },
    {
      id: 'mchat_06',
      text: '您的孩子会用食指指东西表示对某物感兴趣吗？',
      description: '评估声明性共同注意（分享兴趣功能）',
      options: [
        { value: 0, label: '是', description: '孩子会用手指分享兴趣' },
        { value: 1, label: '否', description: '孩子不会用手指分享兴趣' }
      ],
      required: true
    },
    {
      id: 'mchat_07',
      text: '您的孩子能够与小物品玩耍吗？（例如：玩具车或积木）',
      description: '评估精细动作和物品操作能力',
      options: [
        { value: 0, label: '是', description: '孩子能够操作小物品' },
        { value: 1, label: '否', description: '孩子不能操作小物品' }
      ],
      required: true
    },
    {
      id: 'mchat_08',
      text: '您的孩子曾经主动拿东西给您看吗？',
      description: '评估分享行为和社会互动',
      options: [
        { value: 0, label: '是', description: '孩子会主动分享物品' },
        { value: 1, label: '否', description: '孩子不会主动分享物品' }
      ],
      required: true
    },
    {
      id: 'mchat_09',
      text: '您的孩子会与您进行眼神接触超过一两秒吗？',
      description: '评估眼神接触和社会互动',
      options: [
        { value: 0, label: '是', description: '孩子能够维持眼神接触' },
        { value: 1, label: '否', description: '孩子很少进行眼神接触' }
      ],
      required: true
    },
    {
      id: 'mchat_10',
      text: '您的孩子对声音显得过度敏感吗？（例如：捂耳朵）',
      description: '评估感觉敏感性',
      options: [
        { value: 0, label: '否', description: '孩子对声音反应正常' },
        { value: 1, label: '是', description: '孩子对声音过度敏感' }
      ],
      required: true
    }
  ],
  scoringRules: [
    {
      name: '风险总分',
      description: 'M-CHAT风险总分，异常反应总数',
      calculation: (responses: Record<string, number>) => {
        const scores = Object.values(responses);
        return scores.reduce((sum, score) => sum + score, 0);
      },
      maxScore: 10,
      minScore: 0
    }
  ],
  interpretationRanges: [
    {
      minScore: 0,
      maxScore: 2,
      level: '低风险',
      description: '孤独症风险较低，发展表现正常',
      recommendations: [
        '继续常规的儿童保健监测',
        '鼓励正常的社会和语言发展活动',
        '如有其他发展担忧可咨询儿科医生'
      ]
    },
    {
      minScore: 3,
      maxScore: 7,
      level: '中等风险',
      description: '存在一定的孤独症风险，需要进一步评估',
      recommendations: [
        '建议进行M-CHAT-R/F后续访谈',
        '考虑早期发展筛查',
        '监测语言和社交发展',
        '如有持续担忧，寻求专业评估'
      ]
    },
    {
      minScore: 8,
      maxScore: 10,
      level: '高风险',
      description: '孤独症风险较高，强烈建议专业评估',
      recommendations: [
        '立即进行M-CHAT-R/F后续访谈',
        '尽快寻求专业的发展评估',
        '考虑联系早期干预服务',
        '为家庭提供孤独症相关资源和支持',
        '不要等待，及时行动'
      ]
    }
  ]
};