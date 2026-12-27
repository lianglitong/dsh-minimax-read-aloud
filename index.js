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

/** Friendly labels shown by the Read aloud voice picker, mapped to MiniMax voice IDs. */
export const VOICES = [
  ['少女', 'female-shaonv'],
  ['青涩青年', 'male-qn-qingse'],
  ['精英青年', 'male-qn-jingying'],
  ['霸道青年', 'male-qn-badao'],
  ['青年大学生', 'male-qn-daxuesheng'],
  ['御姐', 'female-yujie'],
  ['成熟女性', 'female-chengshu'],
  ['甜美女性', 'female-tianmei'],
  ['温润男声', 'Chinese (Mandarin)_Gentleman'],
  ['温润青年', 'Chinese (Mandarin)_Gentle_Youth'],
  ['沉稳高管', 'Chinese (Mandarin)_Reliable_Executive'],
  ['新闻女声', 'Chinese (Mandarin)_News_Anchor'],
  ['甜美女声', 'Chinese (Mandarin)_Sweet_Lady'],
  ['抒情男声', 'Chinese (Mandarin)_Lyrical_Voice'],
  ['温暖闺蜜', 'Chinese (Mandarin)_Warm_Bestie'],
  ['电台男主播', 'Chinese (Mandarin)_Radio_Host'],
  ['播报男声', 'Chinese (Mandarin)_Male_Announcer'],
  ['清脆少女', 'Chinese (Mandarin)_Crisp_Girl'],
]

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
  const byLabel = new Map(VOICES)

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
      voices: VOICES.map(([label]) => label),
    },
    synthesize,
  }

  ctx.effect(() => ctx.textToSpeech.register(provider), 'minimax-tts: provider')
}
