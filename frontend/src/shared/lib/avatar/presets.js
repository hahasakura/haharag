/** 明暗色卡共用主体与人物背景色，夜间版本只调整底纸与墨色。 */
function palette(label, description, light, dark) {
  return {
    label,
    description,
    light,
    dark: { ...dark, body: light.body, background: light.background }
  }
}

const farm = {
  skin: ['f7d2a3', 'efbb8a', 'd99b6c', 'b87e56'],
  hair: ['5b3a1e', '3e2a18', '8a5a2b', 'a8672e', 'd9b25a', 'b5502e'],
  eyes: ['3a2a1e', '2f4a6b', '4f7a4a'],
  mouth: ['b5655a', 'c98276', 'd29985'],
  glasses: ['272c2a', '3a2a1e', '4a3a2a'],
  accessories: ['f2ba32', 'e8c26a', 'd9a441']
}

/** 像素人物与预设共用上衣色；帽色给出草帽、暖金与农场染色的固定组合。 */
function pixel(clothing, hat = ['e8c26a', 'd9a441', 'c95d4a', '8fa65b', 'a8672e']) {
  return { ...farm, clothing, hat }
}

export const presets = {
  mono: palette(
    '黑白灰',
    '墨黑 · 石墨 · 银灰 · 纸白',
    {
      body: ['737373', '838383', '939393', 'a3a3a3'],
      background: ['cccccc', 'd9d9d9', 'e5e5e5', 'eeeeee'],
      paper: 'f7f7f7',
      ink: '181818',
      pixel: {
        clothing: ['474747', '686868', '888888', 'a4a4a4'],
        hair: ['222222', '505050', '787878'],
        hat: ['4c4c4c', '808080', 'acacac'],
        skin: ['e8e8e8', 'cdcdcd', 'b4b4b4', '979797'],
        eyes: ['202020'],
        mouth: ['555555'],
        glasses: ['262626'],
        accessories: ['eeeeee']
      }
    },
    { paper: '111111', ink: '141414' }
  ),
  default: palette(
    '官方原色',
    '保留原作的鲜明与轻快',
    {
      body: ['76a7ff', '75c675', 'ffaa64', 'ff4d6f', 'af61f2'],
      background: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf'],
      paper: 'ffffff',
      ink: '292d38',
      pixel: pixel(['4f7a4a', '3f6e9c', 'b5563e', '8a6a3a', '5b8c5a', 'c9834e'])
    },
    { paper: '222633', ink: '252936' }
  ),
  studio: palette(
    '设计工作室',
    '钴蓝 · 珊瑚 · 黄油黄 · 薄荷',
    {
      body: ['6489c7', 'e69482', 'e4c66f', '89b4a2'],
      background: ['dce5f3', 'f5ddd6', 'f4ebc9', 'dcebe3'],
      paper: 'f5f3ee',
      ink: '333846',
      pixel: pixel(['6489c7', 'e69482', 'e4c66f', '89b4a2'], ['e4c66f', '6489c7', 'e69482', '89b4a2'])
    },
    { paper: '242832', ink: '29313e' }
  ),
  heritage: palette(
    '复古印刷',
    '陶红 · 芥黄 · 湖绿 · 烟紫',
    {
      body: ['bf796b', 'c5a55b', '709b95', 'a18da9'],
      background: ['e8cdc5', 'e9ddba', 'ccdfd9', 'ded2e3'],
      paper: 'f4eee3',
      ink: '433a36',
      pixel: pixel(['bf796b', 'c5a55b', '709b95', 'a18da9'], ['c5a55b', 'bf796b', '709b95', 'a18da9'])
    },
    { paper: '302c2b', ink: '403832' }
  ),
  soft: palette(
    '柔光粉彩',
    '雾蓝 · 丁香 · 杏桃 · 鼠尾草',
    {
      body: ['a5bbd5', 'bba9cf', 'e5b89a', 'a6bca2'],
      background: ['e1e9f2', 'e9e1f0', 'f5e5da', 'e3ecdf'],
      paper: 'f6f4f7',
      ink: '454451',
      pixel: pixel(['a5bbd5', 'bba9cf', 'e5b89a', 'a6bca2'])
    },
    { paper: '2b2935', ink: '3a3546' }
  )
}

/** 把视觉色卡映射到每种风格的原生颜色通道。 */
export function paletteOptions(style, preset, dark) {
  const { body, paper, ink } = presets[preset][dark ? 'dark' : 'light']
  const light = presets[preset].light
  const pixelColors = light.pixel
  // 像素农场人物固定使用浅色底纸；会话使用 plain 变体保持透明。
  if (style === 'pixel-art' || style === 'pixel-art-plain') {
    return {
      backgroundColor: style === 'pixel-art' ? [...light.background] : [],
      clothingColor: [...pixelColors.clothing],
      hairColor: [...pixelColors.hair],
      hatColor: [...pixelColors.hat],
      skinColor: [...pixelColors.skin],
      eyesColor: [...pixelColors.eyes],
      mouthColor: [...pixelColors.mouth],
      glassesColor: [...pixelColors.glasses],
      accessoriesColor: [...pixelColors.accessories]
    }
  }
  // 人物风格保留浅色画纸；用户的背景与整张头像不随主题改变。
  if (style === 'notionists') {
    return {
      backgroundColor: light.background,
      ...(preset === 'default' ? {} : { paperColor: [light.paper], inkColor: [light.ink] })
    }
  }
  if (style === 'lorelei') {
    return { backgroundColor: light.background }
  }
  // 官方原色由各风格的上游定义拥有，避免夜间模式替换主体色板。
  if (preset === 'default') {
    if (dark && style === 'glyphs') return { paperColor: [paper] }
    if (dark && style === 'clay') return { backgroundColor: [paper] }
    return {}
  }
  switch (style) {
    case 'glyphs':
      return { glyphColor: body, ...(dark ? { paperColor: [paper] } : {}) }
    case 'clay':
      return { backgroundColor: [paper], bodyColor: body, accentColor: body, inkColor: [ink] }
    case 'shape-grid':
      return { backgroundColor: body }
    case 'gaze':
      return { bodyColor: body, inkColor: [ink], glintColor: ['ffffff'] }
  }
}
