window.__ModuleLoader__.load({
  id: '@local/dsh-minimax-read-aloud',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef } = React

    /**
     * The Chinese voice catalog shown on the MiniMax 语音朗读 settings page.
     * Keep in sync with VOICE_CATALOG in index.js (labels are the saved voice ids).
     */
    const VOICE_CATALOG = [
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

    const GROUPS = ['经典中文', '普通话特色', '粤语']
    const SAMPLE_LANGUAGE = 'zh'
    const FALLBACK_SAMPLE_RATE = 24000

    const S = {
      wrap: { display: 'grid', gap: '12px', fontSize: '13px' },
      headline: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px 12px', margin: 0 },
      title: { fontWeight: 600, fontSize: '14px' },
      current: { color: 'var(--dsw-alias-label-primary)', fontWeight: 600 },
      note: { margin: 0, color: 'var(--dsw-alias-label-tertiary)', fontSize: '12px', lineHeight: 1.6 },
      noticeOk: { margin: 0, color: 'var(--dsw-alias-state-business-primary)', fontSize: '12px' },
      noticeError: { margin: 0, color: 'var(--dsw-alias-state-error-primary)', fontSize: '12px' },
      group: { display: 'grid', gap: '8px' },
      groupTitle: { margin: '4px 0 0', fontWeight: 600, fontSize: '13px', color: 'var(--dsw-alias-label-secondary)' },
      grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' },
      card: {
        display: 'flex', flexDirection: 'column', gap: '5px', minWidth: 0,
        border: '1px solid var(--dsw-alias-border-l1)', borderRadius: '8px',
        padding: '10px 12px', background: 'var(--dsw-alias-bg-layer-1)',
      },
      cardActive: {
        borderColor: 'var(--dsw-alias-state-business-primary)',
        boxShadow: 'inset 0 0 0 1px var(--dsw-alias-state-business-primary)',
      },
      cardHead: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' },
      voiceName: { fontWeight: 600, color: 'var(--dsw-alias-label-primary)' },
      badge: {
        fontSize: '11px', lineHeight: '16px', padding: '0 5px', borderRadius: '999px',
        color: 'var(--dsw-alias-state-business-primary)',
        border: '0.5px solid var(--dsw-alias-state-business-primary)',
      },
      desc: { margin: 0, color: 'var(--dsw-alias-label-tertiary)', fontSize: '12px', lineHeight: 1.5 },
      actions: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' },
      button: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        border: '0.5px solid var(--dsw-alias-border-l2)', borderRadius: '999px',
        padding: '3px 10px', background: 'transparent', color: 'inherit',
        font: 'inherit', fontSize: '12px', lineHeight: 1.4, cursor: 'pointer',
      },
      buttonActive: {
        borderColor: 'var(--dsw-alias-state-business-primary)',
        color: 'var(--dsw-alias-state-business-primary)',
      },
      buttonPrimary: {
        border: '0.5px solid var(--dsw-alias-border-l2)', borderRadius: '999px',
        padding: '3px 10px', background: 'var(--dsw-alias-interactive-bg-hover)',
        color: 'var(--dsw-alias-label-primary)', font: 'inherit', fontSize: '12px',
        lineHeight: 1.4, cursor: 'pointer',
      },
      buttonDisabled: { opacity: 0.5, cursor: 'default' },
    }

    function messageOf(error) {
      if (!error) return '未知错误'
      if (typeof error === 'string') return error
      if (error.message) return String(error.message)
      return String(error)
    }

    function decodeBase64(base64) {
      const binary = atob(base64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      return bytes
    }

    function sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms))
    }

    function releaseSession(session) {
      for (const source of session.sources) {
        try { source.stop() } catch (error) { /* already ended */ }
      }
      session.sources.clear()
      try { void session.audioCtx.close().catch(() => {}) } catch (error) { /* ignore */ }
    }

    function VoiceSettings() {
      const [status, setStatus] = useState({ state: 'loading' })
      const [preview, setPreview] = useState(null)
      const [switching, setSwitching] = useState('')
      const [notice, setNotice] = useState(null)
      const previewRef = useRef(null)
      const mountedRef = useRef(true)

      // Follow the Host's current voice so switching from elsewhere (the built-in
      // 朗读 page or another window) is reflected here immediately.
      useEffect(() => {
        mountedRef.current = true
        const controller = new AbortController()
        void (async () => {
          try {
            for await (const next of clientContext.remote.readAloud.follow(controller.signal)) {
              if (!mountedRef.current || controller.signal.aborted) break
              if (next && typeof next === 'object' && 'state' in next) setStatus(next)
            }
          } catch (error) {
            if (!controller.signal.aborted && mountedRef.current) setStatus({ state: 'unavailable' })
          }
        })()
        return () => {
          mountedRef.current = false
          controller.abort()
          const session = previewRef.current
          if (session) {
            previewRef.current = null
            try { session.abort.abort() } catch (error) { /* ignore */ }
            releaseSession(session)
          }
        }
      }, [])

      function stopPreview() {
        const session = previewRef.current
        if (!session) return
        previewRef.current = null
        try { session.abort.abort() } catch (error) { /* ignore */ }
        releaseSession(session)
        if (mountedRef.current) setPreview(null)
      }

      async function startPreview(voice) {
        const same = previewRef.current && previewRef.current.voice === voice
        stopPreview()
        if (same) return
        if (!status || status.state !== 'ready') {
          setNotice({ kind: 'error', text: '朗读服务尚未就绪，暂时不能试听。' })
          return
        }
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (!AudioContextClass) {
          setNotice({ kind: 'error', text: '当前环境不支持音频播放。' })
          return
        }
        let audioCtx
        try {
          audioCtx = new AudioContextClass()
        } catch (error) {
          setNotice({ kind: 'error', text: '无法打开音频输出：' + messageOf(error) })
          return
        }
        const session = { voice, abort: new AbortController(), audioCtx, sources: new Set(), end: 0 }
        previewRef.current = session
        setNotice(null)
        setPreview({ voice, phase: 'loading' })
        const sampleRate = status.synthesis && status.synthesis.sampleRate ? status.synthesis.sampleRate : FALLBACK_SAMPLE_RATE
        try {
          if (audioCtx.state === 'suspended') {
            try { await audioCtx.resume() } catch (error) { /* frames may still play */ }
          }
          const frames = clientContext.remote.readAloud.sample({ voice, language: SAMPLE_LANGUAGE }, session.abort.signal)
          for await (const frame of frames) {
            if (session.abort.signal.aborted || previewRef.current !== session) return
            const pcm = decodeBase64(frame.pcm)
            const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength)
            const buffer = audioCtx.createBuffer(1, pcm.byteLength >> 1, sampleRate)
            const channel = buffer.getChannelData(0)
            for (let i = 0; i < channel.length; i++) channel[i] = view.getInt16(i * 2, true) / 32768
            const source = audioCtx.createBufferSource()
            source.buffer = buffer
            source.connect(audioCtx.destination)
            const startAt = Math.max(session.end, audioCtx.currentTime + 0.03)
            source.start(startAt)
            session.end = startAt + buffer.duration
            session.sources.add(source)
            source.addEventListener('ended', () => { session.sources.delete(source) }, { once: true })
            setPreview((current) => (current && current.voice === voice ? { voice, phase: 'playing' } : current))
          }
          if (session.abort.signal.aborted || previewRef.current !== session) return
          while (!session.abort.signal.aborted && previewRef.current === session && session.end - audioCtx.currentTime > 0.03) {
            await sleep(50)
          }
          await sleep(90)
          if (previewRef.current === session && !session.abort.signal.aborted) {
            previewRef.current = null
            releaseSession(session)
            if (mountedRef.current) setPreview(null)
          }
        } catch (error) {
          if (session.abort.signal.aborted || previewRef.current !== session) return
          previewRef.current = null
          releaseSession(session)
          if (mountedRef.current) {
            setPreview(null)
            setNotice({ kind: 'error', text: '试听失败：' + messageOf(error) })
          }
        }
      }

      async function switchVoice(voice) {
        if (switching) return
        const currentVoice = status.synthesis && status.synthesis.voice
        if (status.state === 'ready' && currentVoice === voice) return
        stopPreview()
        setSwitching(voice)
        setNotice(null)
        try {
          const result = await clientContext.remote.readAloud.configure({ voice })
          if (!result || result.ok !== true) throw (result && result.error) || new Error('保存失败')
          if (mountedRef.current) {
            setStatus((current) => current.synthesis
              ? { ...current, synthesis: { ...current.synthesis, voice } }
              : current)
            setNotice({ kind: 'ok', text: '已切换为「' + voice + '」。后续回复的朗读和连续语音对话都会使用这个音色。' })
          }
        } catch (error) {
          if (mountedRef.current) setNotice({ kind: 'error', text: '切换失败：' + messageOf(error) })
        } finally {
          if (mountedRef.current) setSwitching('')
        }
      }

      const currentVoice = status.synthesis ? status.synthesis.voice : ''
      const ready = status.state === 'ready'
      const currentDescription = VOICE_CATALOG.find((voice) => voice.label === currentVoice)

      return h('div', { style: S.wrap, 'data-minimax-voice-settings': '' },
        h('div', { style: S.headline },
          h('span', { style: S.title }, '中文音色'),
          h('span', { style: S.current }, currentVoice ? '当前使用：' + currentVoice : '正在读取当前音色…'),
          h('span', { style: S.note }, '共 ' + VOICE_CATALOG.length + ' 个中文音色'),
        ),
        h('p', { style: S.note }, '每个音色都可以先点「试听」再决定。点「切换到此音色」后立即生效，之后所有回复的朗读、朗读按钮和连续语音对话都会使用新音色。试听由 MiniMax 云端合成，会按提交的字符计费。'),
        !ready && status.state !== 'loading'
          ? h('p', { role: 'alert', style: S.noticeError }, '朗读服务当前不可用，请确认 MiniMax 凭据以及 MiniMax 语音朗读插件处于启用状态。')
          : null,
        notice
          ? h('p', { role: notice.kind === 'error' ? 'alert' : 'status', style: notice.kind === 'error' ? S.noticeError : S.noticeOk }, notice.text)
          : null,
        status.state === 'loading'
          ? h('p', { style: S.note }, '正在读取当前音色…')
          : null,
        currentDescription ? null : (currentVoice && ready
          ? h('p', { style: S.note }, '当前音色为「' + currentVoice + '」（不在本列表中）。')
          : null),
        ...GROUPS.map((groupName) => {
          const voices = VOICE_CATALOG.filter((voice) => voice.group === groupName)
          if (voices.length === 0) return null
          return h('div', { key: groupName, style: S.group },
            h('h4', { style: S.groupTitle }, groupName + '（' + voices.length + '）'),
            h('div', { style: S.grid },
              ...voices.map((voice) => {
                const isCurrent = voice.label === currentVoice
                const isPreviewing = preview !== null && preview.voice === voice.label
                const previewLabel = isPreviewing
                  ? (preview.phase === 'loading' ? '正在合成…' : '停止试听')
                  : '试听'
                const switchingThis = switching === voice.label
                return h('div', {
                  key: voice.id,
                  style: isCurrent ? { ...S.card, ...S.cardActive } : S.card,
                  'data-voice-label': voice.label,
                },
                  h('div', { style: S.cardHead },
                    h('span', { style: S.voiceName }, voice.label),
                    isCurrent ? h('span', { style: S.badge }, '当前使用') : null,
                  ),
                  voice.desc ? h('p', { style: S.desc }, voice.desc) : null,
                  h('div', { style: S.actions },
                    h('button', {
                      type: 'button',
                      'aria-label': '试听 ' + voice.label,
                      'aria-pressed': isPreviewing,
                      style: isPreviewing ? { ...S.button, ...S.buttonActive } : S.button,
                      disabled: !ready && !isPreviewing,
                      onClick: () => { void startPreview(voice.label) },
                    }, previewLabel),
                    h('button', {
                      type: 'button',
                      'aria-label': isCurrent ? voice.label + ' 当前使用中' : '切换到 ' + voice.label,
                      style: isCurrent || switching
                        ? { ...S.buttonPrimary, ...S.buttonDisabled }
                        : S.buttonPrimary,
                      disabled: isCurrent || switching !== '',
                      onClick: () => { void switchVoice(voice.label) },
                    }, isCurrent ? '使用中' : switchingThis ? '切换中…' : '切换到此音色'),
                  ),
                )
              }),
            ),
          )
        }),
      )
    }

    function apply(ctx) {
      clientContext = ctx
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config',
        key: '@local/dsh-minimax-read-aloud',
      }, VoiceSettings))
    }

    let clientContext = null

    return { inject: ['slots', 'remote', 'remote.readAloud'], apply }
  },
})
