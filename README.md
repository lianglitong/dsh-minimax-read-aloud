# MiniMax 语音朗读

把 DeepSeek Harness 内置 **朗读（Read aloud）** 的语音合成后端换成 MiniMax 云端 TTS。

> 非官方社区插件，与 DeepSeek、MiniMax 官方无关。

## 安装

在 DeepSeek Harness 的 **Plugins → 添加插件** 中填入本仓库地址，或运行：

```sh
dsh plugin --profile <profile> add github:lianglitong/dsh-minimax-read-aloud
```

安装前先在 DSH 凭据库中配置 `MINIMAX_CN_API_KEY`（或在启动环境里导出同名变量）。启用后，DSH 内置朗读的默认合成提供方会改为本插件；停用后回退到原有配置。

## 配套插件：三个插件一起用

本插件是「MiniMax 语音套件」里的语音合成环节：把 DSH 内置的 **朗读（Read aloud）** 和回复播报接到 MiniMax 云端 TTS。同一个套件里还有另外两个仓库，分别负责语音识别和连续语音对话：

| 插件 | 负责什么 | 在什么时候被用到 |
| --- | --- | --- |
| [dsh-minimax-voice-chat](https://github.com/lianglitong/dsh-minimax-voice-chat) | 连续语音对话控制器：快捷键或唤醒词进入，自动录音、停顿后发送，等待回复时插话，朗读时开口打断，读完自动继续听 | 想用语音一句接一句地聊天时开启；它复用本插件把回复读出来 |
| [dsh-minimax-asr-provider](https://github.com/lianglitong/dsh-minimax-asr-provider) | 在 DSH 内置语音输入（听写）上注册 MiniMax 云端识别提供方 `minimax-asr`（模型 `asr-1.0`），把录音转写成文字 | 语音对话和输入框麦克风听写都用它来识别语音 |
| **dsh-minimax-read-aloud**（本仓库） | 在 DSH 内置朗读上注册 MiniMax 云端语音合成提供方 `minimax-tts`（默认模型 `speech-2.8-hd`，内置 64 个中文音色），把回复读出来 | 点「朗读」按钮、使用选区朗读，以及连续对话朗读回复时都走它 |

三个插件共用 DSH 凭据库里的同一个 `MINIMAX_CN_API_KEY`，不用为每个插件重复填 Key。只装本插件也可以：DSH 自带的朗读按钮和音色选择会直接改用 MiniMax；再配上另外两个，就是完整的 MiniMax 连续语音对话。

全套安装：

```sh
dsh plugin --profile <profile> add github:lianglitong/dsh-minimax-asr-provider
dsh plugin --profile <profile> add github:lianglitong/dsh-minimax-read-aloud
dsh plugin --profile <profile> add github:lianglitong/dsh-minimax-voice-chat
```

## 功能

- 注册 `minimax-tts` 合成提供方，接入 DSH 的 `ctx.textToSpeech`。
- 内置朗读按钮、语音试听和音色下拉框继续使用 DSH 原界面，只把后端从 DeepSeek 换成 MiniMax。
- 默认合成模型 `speech-2.8-hd`，返回 24 kHz、16 位、单声道 PCM。
- 预置 **64 个中文音色**（30 个经典中文、28 个普通话特色、6 个粤语），不含外语音色；默认「少女」。
- 本插件详情页有独立的「中文音色」设置列表：每个音色都有 **试听** 按钮和 **切换到此音色** 按钮，并标出当前使用的音色。
- 每次合成都重新读取 `MINIMAX_CN_API_KEY`（DSH 凭据库或环境变量），密钥不写入配置。

## 使用

1. 启用本 bundle 后，朗读按钮下方操作行的语音合成走 MiniMax；`text-to-speech` 行的 `defaultProvider` 被设为 `minimax-tts`，`voice` 设为 `少女`。
2. 打开 **Plugins → 已安装 → MiniMax 语音朗读** 详情页，在「中文音色」列表里点某个音色后面的 **试听**（用当前音色服务合成这句试听，会按字符计费）；满意就点同一行的 **切换到此音色**，立即生效。之后所有回复、朗读按钮和连续语音对话都会使用新音色。也可以在「朗读」详情页的原生下拉框里选择这 64 个音色并试听当前音色。
3. 朗读每段回复时，DSH 会按分段把文字发给 MiniMax，计费记在你的 MiniMax 账户。

## 限制

- MiniMax TTS 是另一项收费服务，不与 DeepSeek 共用余额。
- MiniMax 一次返回完整的一段音频；DSH 内置朗读按约 30 秒分段请求。
- 只列出 MiniMax 的中文系统音色（普通话、粤语）；外语系统音色不列出。要再增加，可同步扩充 `index.js` 的 `VOICE_CATALOG` 和 `client.js` 的同名目录。
- 未配置 `MINIMAX_CN_API_KEY` 时朗读会报错；内置界面仍会短暂显示可点的朗读按钮。

## 文件

- `index.js`：MiniMax TTS 提供方实现。
- `client.js`：本插件详情页的「中文音色」设置列表（逐音色试听、切换音色）。
- `cordis.patch.yml`：注册提供方并切换 `text-to-speech` 的默认提供方。
- `locale/zh.json`、`locale/en.json`：插件页标题与说明。
