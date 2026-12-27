/**
 * MiniMax cloud speech synthesis for DeepSeek Harness's built-in Read aloud.
 *
 * Registers a provider named "minimax-tts" on ctx.textToSpeech. The Read aloud
 * button and its voice picker keep using DSH's own UI; only the synthesis backend
 * changes. The API key is resolved from the existing MINIMAX_CN_API_KEY credential
 * for every request and never copied into configuration.
 */

export const name = 'minimax-tts'
export const inject = ['textToSpeech', 'credentials']

const PROVIDER_ID = 'minimax-tts'
const ENDPOINT = 'https://api.minimax.cn/v1/t2a_v2'
const API_KEY_REF = 'MINIMAX_CN_API_KEY'
const MODEL = 'speech-2.8-hd'
const SAMPLE_RATE = 24000
const MAX_CHARACTERS = 5000
const CHUNK_BYTES = 64 * 1024

/**
 * Chinese system voices offered by the Read aloud provider: 64 MiniMax voices
 * (30 classic Chinese voices, 28 standard-Mandarin/character voices and 6 Cantonese
 * voices). No foreign-language voices are listed.
 *
 * Keep this catalog in sync with client.js so the settings page can show the same
 * names and descriptions next to each preview/switch control.
 */
export const VOICE_CATALOG = [
  {"label":"少女","id":"female-shaonv","desc":"","group":"经典中文"},
  {"label":"青涩青年","id":"male-qn-qingse","desc":"","group":"经典中文"},
  {"label":"精英青年","id":"male-qn-jingying","desc":"","group":"经典中文"},
  {"label":"霸道青年","id":"male-qn-badao","desc":"","group":"经典中文"},
  {"label":"青年大学生","id":"male-qn-daxuesheng","desc":"","group":"经典中文"},
  {"label":"御姐","id":"female-yujie","desc":"","group":"经典中文"},
  {"label":"成熟女性","id":"female-chengshu","desc":"","group":"经典中文"},
  {"label":"甜美女性","id":"female-tianmei","desc":"","group":"经典中文"},
  {"label":"青涩青年 · Beta","id":"male-qn-qingse-jingpin","desc":"","group":"经典中文"},
  {"label":"精英青年 · Beta","id":"male-qn-jingying-jingpin","desc":"","group":"经典中文"},
  {"label":"霸道青年 · Beta","id":"male-qn-badao-jingpin","desc":"","group":"经典中文"},
  {"label":"青年大学生 · Beta","id":"male-qn-daxuesheng-jingpin","desc":"","group":"经典中文"},
  {"label":"少女 · Beta","id":"female-shaonv-jingpin","desc":"","group":"经典中文"},
  {"label":"御姐 · Beta","id":"female-yujie-jingpin","desc":"","group":"经典中文"},
  {"label":"成熟女性 · Beta","id":"female-chengshu-jingpin","desc":"","group":"经典中文"},
  {"label":"甜美女性 · Beta","id":"female-tianmei-jingpin","desc":"","group":"经典中文"},
  {"label":"聪明男童","id":"clever_boy","desc":"","group":"经典中文"},
  {"label":"可爱男童","id":"cute_boy","desc":"","group":"经典中文"},
  {"label":"萌萌女童","id":"lovely_girl","desc":"","group":"经典中文"},
  {"label":"卡通猪小琪","id":"cartoon_pig","desc":"","group":"经典中文"},
  {"label":"病娇弟弟","id":"bingjiao_didi","desc":"","group":"经典中文"},
  {"label":"俊朗男友","id":"junlang_nanyou","desc":"","group":"经典中文"},
  {"label":"纯真学弟","id":"chunzhen_xuedi","desc":"","group":"经典中文"},
  {"label":"冷淡学长","id":"lengdan_xiongzhang","desc":"","group":"经典中文"},
  {"label":"霸道少爷","id":"badao_shaoye","desc":"","group":"经典中文"},
  {"label":"甜心小玲","id":"tianxin_xiaoling","desc":"","group":"经典中文"},
  {"label":"俏皮萌妹","id":"qiaopi_mengmei","desc":"","group":"经典中文"},
  {"label":"妩媚御姐","id":"wumei_yujie","desc":"","group":"经典中文"},
  {"label":"嗲嗲学妹","id":"diadia_xuemei","desc":"","group":"经典中文"},
  {"label":"淡雅学姐","id":"danya_xuejie","desc":"","group":"经典中文"},
  {"label":"沉稳高管","id":"Chinese (Mandarin)_Reliable_Executive","desc":"一位沉稳可靠的中年男性高管声音，标准普通话，传递出值得信赖的感觉。","group":"普通话特色"},
  {"label":"新闻女声","id":"Chinese (Mandarin)_News_Anchor","desc":"一位专业、播音腔的中年女性新闻主播，标准普通话。","group":"普通话特色"},
  {"label":"傲娇御姐","id":"Chinese (Mandarin)_Mature_Woman","desc":"一位妩媚成熟的青年御姐声音，标准普通话。","group":"普通话特色"},
  {"label":"不羁青年","id":"Chinese (Mandarin)_Unrestrained_Young_Man","desc":"一位潇洒不羁的青年男性声音，标准普通话。","group":"普通话特色"},
  {"label":"嚣张小姐","id":"Arrogant_Miss","desc":"一位嚣张自信的青年女性声音，标准普通话，展现出优越感。","group":"普通话特色"},
  {"label":"机械战甲","id":"Robot_Armor","desc":"一位电子化、机器人般的青年男性声音，适合科幻或未来主义内容的标准普通话。","group":"普通话特色"},
  {"label":"热心大婶","id":"Chinese (Mandarin)_Kind-hearted_Antie","desc":"一位温和善良的中年大婶声音，标准普通话，温暖而体贴。","group":"普通话特色"},
  {"label":"港普空姐","id":"Chinese (Mandarin)_HK_Flight_Attendant","desc":"一位礼貌的中年女性空乘员声音，带有港式普通话口音，清晰而有礼。","group":"普通话特色"},
  {"label":"搞笑大爷","id":"Chinese (Mandarin)_Humorous_Elder","desc":"一位爽朗幽默的老年男性大爷声音，带有北方口音的中文，充满个性。","group":"普通话特色"},
  {"label":"温润男声","id":"Chinese (Mandarin)_Gentleman","desc":"一位温润磁性的青年男性声音，标准普通话。","group":"普通话特色"},
  {"label":"温暖闺蜜","id":"Chinese (Mandarin)_Warm_Bestie","desc":"一位温暖清脆的青年女性闺蜜声音，标准普通话，友好而清晰。","group":"普通话特色"},
  {"label":"播报男声","id":"Chinese (Mandarin)_Male_Announcer","desc":"一位富有磁性的中年男性播报员声音，标准普通话，清晰而权威。","group":"普通话特色"},
  {"label":"甜美女声","id":"Chinese (Mandarin)_Sweet_Lady","desc":"一位温柔甜美的青年女性声音，标准普通话。","group":"普通话特色"},
  {"label":"南方小哥","id":"Chinese (Mandarin)_Southern_Young_Man","desc":"一位质朴的青年男性声音，带有南方口音的中文。","group":"普通话特色"},
  {"label":"阅历姐姐","id":"Chinese (Mandarin)_Wise_Women","desc":"一位富有阅历、声音抒情的中年姐姐声音，标准普通话。","group":"普通话特色"},
  {"label":"温润青年","id":"Chinese (Mandarin)_Gentle_Youth","desc":"一位温柔的青年男性声音，标准普通话。","group":"普通话特色"},
  {"label":"温暖少女","id":"Chinese (Mandarin)_Warm_Girl","desc":"一位温柔温暖的少年女声，标准普通话。","group":"普通话特色"},
  {"label":"花甲奶奶","id":"Chinese (Mandarin)_Kind-hearted_Elder","desc":"一位慈祥和蔼的老年女性奶奶声音，标准普通话。","group":"普通话特色"},
  {"label":"憨憨萌兽","id":"Chinese (Mandarin)_Cute_Spirit","desc":"一位呆萌可爱的少年男声，适合憨厚的萌兽角色。","group":"普通话特色"},
  {"label":"电台男主播","id":"Chinese (Mandarin)_Radio_Host","desc":"一位富有诗意的青年男性电台主播声音，标准普通话，声音流畅引人入胜。","group":"普通话特色"},
  {"label":"抒情男声","id":"Chinese (Mandarin)_Lyrical_Voice","desc":"一位磁性抒情的青年男性声音，标准普通话，流畅而富有表现力。","group":"普通话特色"},
  {"label":"率真弟弟","id":"Chinese (Mandarin)_Straightforward_Boy","desc":"一位认真率真的少年弟弟声音，标准普通话。","group":"普通话特色"},
  {"label":"真诚青年","id":"Chinese (Mandarin)_Sincere_Adult","desc":"一位真诚、富有鼓励性的青年男性声音，标准普通话。","group":"普通话特色"},
  {"label":"温柔学姐","id":"Chinese (Mandarin)_Gentle_Senior","desc":"一位温暖温柔的青年学姐声音，标准普通话。","group":"普通话特色"},
  {"label":"嘴硬竹马","id":"Chinese (Mandarin)_Stubborn_Friend","desc":"一位嘴硬心软、不羁的青年竹马声音，标准普通话。","group":"普通话特色"},
  {"label":"清脆少女","id":"Chinese (Mandarin)_Crisp_Girl","desc":"一位温暖清脆的少女声音，标准普通话。","group":"普通话特色"},
  {"label":"清澈邻家弟弟","id":"Chinese (Mandarin)_Pure-hearted_Boy","desc":"一位认真清澈的邻家少年弟弟声音，标准普通话。","group":"普通话特色"},
  {"label":"软软女孩","id":"Chinese (Mandarin)_Soft_Girl","desc":"一位温暖柔软的青年女性声音，带有南方口音的中文。","group":"普通话特色"},
  {"label":"粤语 · 专业女主持","id":"Cantonese_ProfessionalHost（F)","desc":"一位中性、专业的青年女性粤语主持人声音。","group":"粤语"},
  {"label":"粤语 · 温柔女声","id":"Cantonese_GentleLady","desc":"一位平静温柔的青年女性粤语声音。","group":"粤语"},
  {"label":"粤语 · 专业男主持","id":"Cantonese_ProfessionalHost（M)","desc":"一位中性、专业的青年男性粤语主持人声音。","group":"粤语"},
  {"label":"粤语 · 活泼男声","id":"Cantonese_PlayfulMan","desc":"一位活泼深情的青年男性粤语声音。","group":"粤语"},
  {"label":"粤语 · 可爱女孩","id":"Cantonese_CuteGirl","desc":"一位柔和可爱的青年女性粤语声音。","group":"粤语"},
  {"label":"粤语 · 善良女声","id":"Cantonese_KindWoman","desc":"一位亲切善良的青年女性粤语声音。","group":"粤语"},
]

/** Labels in menu order; the first one (`少女`) is the provider's default voice. */
export const VOICES = VOICE_CATALOG.map((voice) => voice.label)

export const VOICE_GROUPS = ['经典中文', '普通话特色', '粤语']

function speechFailure(code, message) {
  const error = new Error(message)
  error.name = 'SpeechSynthesisError'
  error.code = code
  return error
}

function failureCodeFor(httpStatus, baseCode) {
  if (httpStatus === 401 || baseCode === 1004) return 'api-key-invalid'
  if (httpStatus === 402 || baseCode === 1008) return 'quota-exceeded'
  if (httpStatus === 429 || httpStatus === 503) return 'rate-limited'
  if (httpStatus === 408 || httpStatus === 504) return 'timeout'
  if (httpStatus === 400 || httpStatus === 413) return 'text-rejected'
  if (httpStatus === 404) return 'service-unavailable'
  return 'service-error'
}

/**
 * @param {object} ctx - Host context with credentials and textToSpeech services.
 * @param {{ model?: string }} [config] - optional MiniMax speech model.
 */
export function apply(ctx, config) {
  const model = typeof config?.model === 'string' && config.model.length > 0 ? config.model : MODEL
  const byLabel = new Map(VOICE_CATALOG.map((voice) => [voice.label, voice.id]))

  async function* synthesize(input, signal) {
    signal.throwIfAborted()

    let raw
    try {
      const hit = await ctx.credentials.resolve(API_KEY_REF)
      raw = hit?.value ?? hit
    } catch (error) {
      throw speechFailure('service-error', `无法读取 ${API_KEY_REF}：${error instanceof Error ? error.message : String(error)}`)
    }
    if (typeof raw !== 'string' || raw.trim() === '') {
      throw speechFailure('service-unavailable', `MiniMax 语音合成需要凭据 ${API_KEY_REF}，请先在设置中配置`)
    }
    const key = raw.trim()
    const voiceId = byLabel.get(input.voice) ?? input.voice

    let response
    let body
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        redirect: 'error',
        signal,
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model,
          text: input.text,
          stream: false,
          voice_setting: { voice_id: voiceId, speed: 1, vol: 1, pitch: 0 },
          audio_setting: { sample_rate: SAMPLE_RATE, bitrate: 128000, format: 'pcm', channel: 1 },
          output_format: 'hex',
        }),
      })
      body = await response.text()
    } catch (error) {
      if (signal.aborted) throw error
      throw speechFailure('service-unavailable', `MiniMax 语音合成请求失败：${error instanceof Error ? error.message : String(error)}`)
    }

    let json
    try {
      json = JSON.parse(body)
    } catch {
      throw speechFailure('service-error', `MiniMax 返回了无法解析的响应（HTTP ${response.status}）`)
    }

    const baseCode = json?.base_resp?.status_code
    if (!response.ok || (baseCode !== undefined && baseCode !== 0)) {
      const detail = String(json?.base_resp?.status_msg ?? json?.base_resp?.message ?? 'unknown error').slice(0, 200)
      const code = failureCodeFor(response.status, baseCode)
      throw speechFailure(code, `MiniMax 语音合成失败（HTTP ${response.status}，code ${baseCode ?? '?'}）：${detail}`)
    }

    const hex = json?.data?.audio
    if (typeof hex !== 'string' || hex.length === 0) {
      throw speechFailure('service-error', 'MiniMax 语音合成没有返回音频')
    }
    if (hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) {
      throw speechFailure('service-error', 'MiniMax 返回的音频编码无效')
    }

    const pcm = Buffer.from(hex, 'hex')
    if (pcm.length === 0 || pcm.length % 2 !== 0) {
      throw speechFailure('service-error', 'MiniMax 返回的 PCM 音频长度无效')
    }
    for (let offset = 0; offset < pcm.length; offset += CHUNK_BYTES) {
      signal.throwIfAborted()
      yield pcm.subarray(offset, Math.min(offset + CHUNK_BYTES, pcm.length))
    }
  }

  const provider = {
    info: {
      id: PROVIDER_ID,
      name: 'MiniMax',
      location: 'cloud',
      audio: { encoding: 'pcm-s16le', sampleRate: SAMPLE_RATE },
      maxCharacters: MAX_CHARACTERS,
      voices: VOICES,
    },
    synthesize,
  }

  ctx.effect(() => ctx.textToSpeech.register(provider), 'minimax-tts: provider')
}
