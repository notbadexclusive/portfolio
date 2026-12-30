'use strict'

const issues = new Map([
  ['Не работает VPN', ['Проверьте доступ к интернету.', 'Проверьте, выбран ли рабочий профиль VPN.']],
  ['Не печатает принтер', ['Проверьте наличие бумаги.', 'Проверьте, выбран ли нужный принтер.']],
  ['Нет звука в гарнитуре', ['Проверьте громкость.', 'Выберите гарнитуру в настройках вывода звука.']]
])
const scopes = ['Только у меня', 'У всего отдела']
const restart = 'Сначала'
const help = 'Подсказка'

function reply(chat_id, text, buttons) {
  const keyboard = buttons.map(text => [{ text }])
  return { chat_id, text, reply_markup: { keyboard, resize_keyboard: true } }
}

// The model sees only prewritten hints. Its output selects a fixed answer.
async function hint(options, model, request) {
  if (!model) return options[0]
  try {
    const response = await request('http://127.0.0.1:11434/api/generate', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3500),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, stream: false,
        prompt: 'Выбери первый шаг для проверки. Ответь только цифрой 1 или 2.\n' +
          options.map((hint, i) => (i + 1) + '. ' + hint).join('\n')
      })
    })
    if (response.ok && (await response.json()).response?.trim() === '2') return options[1]
  } catch {
    // A missing model or a timeout leaves the built-in answer available.
  }
  return options[0]
}

function conversation({ model, request = fetch } = {}) {
  const sessions = new Map()
  return async message => {
    const id = message?.chat?.id
    const text = message?.text
    if (message?.chat?.type !== 'private' || !Number.isSafeInteger(id) || id <= 0 ||
        message.from?.is_bot || typeof text !== 'string') return
    const now = Date.now()
    for (const [key, session] of sessions) {
      if (session.expires <= now) sessions.delete(key)
    }
    if (text === restart || text === '/start') sessions.delete(id)
    if (issues.has(text)) {
      sessions.set(id, { issue: text, expires: now + 15 * 60_000 })
    }
    const session = sessions.get(id)
    if (!session) return reply(id, 'Что случилось?', [...issues.keys()])
    const { issue } = session
    if (scopes.includes(text)) {
      sessions.delete(id)
      const priority = text === scopes[1] ? 'Высокий' : 'Средний'
      const draft = ['Черновик заявки', issue, text, 'Приоритет — ' + priority,
        'Проверьте данные. Чтобы отправить заявку, перенесите её в службу поддержки.']
      return reply(id, draft.join('\n'), [restart])
    }
    const advice = text === help ? await hint(issues.get(issue), model, request) + '\n' : ''
    return reply(id, advice + 'У кого возникла проблема?', [...scopes, help, restart])
  }
}

function telegram(token, request) {
  return async (method, payload) => {
    try {
      const response = await request('https://api.telegram.org/bot' + token + '/' + method, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(40_000),
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      })
      const body = await response.json()
      if (response.ok && body.ok === true) return body.result
    } catch {
      // Do not expose request URLs, response bodies or credentials.
    }
    throw new Error('Ошибка Telegram API')
  }
}

async function poll(api, answer, offset = 0) {
  const updates = await api('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] })
  for (const update of updates) {
    if (!Number.isSafeInteger(update.update_id) || update.update_id < offset) continue
    const response = await answer(update.message)
    if (response) await api('sendMessage', response)
    offset = update.update_id + 1
  }
  return offset
}

async function run(args, env, request = fetch, write = console.log) {
  if (!args.length) {
    const answer = conversation()
    for (const text of ['/start', 'Не работает VPN', 'У всего отдела']) {
      const response = await answer({ chat: { id: 1, type: 'private' }, text })
      write('Пользователь — ' + text + '\nRelay — ' + response.text)
      write(response.reply_markup.keyboard.map(row => row[0].text).join(' · '))
    }
    return
  }
  const local = args.length === 2 && args[1] === '--faq'
  if (args[0] !== '--live' || (!local && args.length !== 1)) throw new Error('Неверные параметры')
  const token = env.RELAY_BOT_TOKEN
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) throw new Error('Укажите RELAY_BOT_TOKEN')
  const model = local ? env.RELAY_LOCAL_MODEL : undefined
  if (local && !/^[\w.-]+(?::[\w.-]+)?$/.test(model || '')) throw new Error('Укажите RELAY_LOCAL_MODEL')
  const api = telegram(token, request)
  const answer = conversation({ model, request })
  let offset = 0
  while (true) offset = await poll(api, answer, offset)
}

module.exports = { conversation, poll, run }
if (require.main === module) {
  run(process.argv.slice(2), process.env).catch(() => {
    console.error('Запуск остановлен. Проверьте параметры, переменные среды и доступ к Telegram.')
    process.exitCode = 1
  })
}
