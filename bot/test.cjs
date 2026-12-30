'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { conversation, poll, run } = require('./relay.cjs')
const message = (text, id = 1) => ({ chat: { type: 'private', id }, text })
const mockResponse = result => ({ ok: true, json: async () => ({ ok: true, result }) })

test('Демо без сети даже при наличии переменных среды', async () => {
  const output = []
  const env = { RELAY_BOT_TOKEN: '1:synthetic', RELAY_LOCAL_MODEL: 'local' }
  await run([], env, assert.fail, text => output.push(text))
  assert.match(output.join('\n'), /Черновик заявки\nНе работает VPN\nУ всего отдела\nПриоритет — Высокий/)
  for (const args of [['--faq'], ['--live', '--other'], ['--live', '--faq']]) {
    await assert.rejects(run(args, { RELAY_BOT_TOKEN: '1:synthetic' }, assert.fail), /параметры|MODEL/)
  }
  await assert.rejects(run(['--live'], {}, assert.fail), /TOKEN/)
})

test('Все шесть вариантов черновика и сброс после ответа', async () => {
  const answer = conversation()
  const start = await answer(message('/start'))
  const issues = start.reply_markup.keyboard.map(row => row[0].text)
  assert.deepEqual(issues, ['Не работает VPN', 'Не печатает принтер', 'Нет звука в гарнитуре'])
  for (const issue of issues) {
    for (const scope of ['Только у меня', 'У всего отдела']) {
      await answer(message(issue))
      const draft = await answer(message(scope))
      assert.ok(draft.text.includes(issue + '\n' + scope))
      assert.match(draft.text, scope === 'Только у меня' ? /Средний/ : /Высокий/)
      assert.deepEqual(await answer(message(scope)), start)
    }
  }
})

test('Изоляция чатов, перезапуск и неподдерживаемые сообщения', async () => {
  const answer = conversation()
  await answer(message('Не работает VPN', 1))
  await answer(message('Нет звука в гарнитуре', 2))
  await answer(message('Сначала', 1))
  assert.equal((await answer(message('Только у меня', 1))).text, 'Что случилось?')
  assert.match((await answer(message('У всего отдела', 2))).text, /гарнитуре/)
  for (const invalid of [undefined, {}, message(null), message('x', -1),
    { chat: { type: 'group', id: 3 }, text: '/start' },
    { ...message('/start'), from: { is_bot: true } }]) {
    assert.equal(await answer(invalid), undefined)
  }
})

test('Подсказка выбирает готовый совет и обрабатывает ошибки локальной модели', async () => {
  const calls = []
  const answer = conversation({ model: 'local', request: async (url, init) => {
    calls.push({ url, init })
    if (calls.length === 3) throw Error('Сбой')
    return { ok: true, json: async () => ({ response: calls.length === 1 ? '2' : 'Произвольный текст' }) }
  } })
  await answer(message('Не работает VPN', 12345))
  await answer(message('личный текст', 12345))
  assert.equal(calls.length, 0)
  assert.match((await answer(message('Подсказка', 12345))).text, /рабочий профиль/)
  for (let i = 0; i < 2; i++) {
    assert.match((await answer(message('Подсказка', 12345))).text, /доступ к интернету/)
  }
  for (const { url, init } of calls) {
    assert.equal(url, 'http://127.0.0.1:11434/api/generate')
    assert.equal(init.redirect, 'error')
    assert.doesNotMatch(init.body, /12345|личный текст/)
    assert.equal(JSON.parse(init.body).stream, false)
  }
})

test('Обработка обновлений и пропуск дубликатов', async () => {
  const sent = []
  const api = async (method, payload) => {
    if (method === 'getUpdates') return [
      { update_id: 5, message: message('/start') },
      { update_id: 5, message: message('/start') },
      { update_id: 6, edited_message: message('x') }
    ]
    sent.push(payload)
  }
  assert.equal(await poll(api, conversation()), 7)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].chat_id, 1)
})

test('Telegram через заглушку, подтверждение только после отправки, ошибки без токена', async () => {
  const calls = []
  const request = async (url, init) => {
    calls.push([url, JSON.parse(init.body)])
    if (calls.length === 1) return mockResponse([{ update_id: 41, message: message('/start') }])
    if (calls.length === 2) return mockResponse({})
    throw new Error(url)
  }
  await assert.rejects(run(['--live'], { RELAY_BOT_TOKEN: '1:synthetic' }, request),
    { message: 'Ошибка Telegram API' })
  assert.equal(calls.length, 3)
  assert.equal(calls[0][0], 'https://api.telegram.org/bot1:synthetic/getUpdates')
  assert.deepEqual(calls[0][1], { offset: 0, timeout: 25, allowed_updates: ['message'] })
  assert.match(calls[1][0], /sendMessage$/)
  assert.equal(calls[1][1].reply_markup.resize_keyboard, true)
  assert.equal(calls[2][1].offset, 42)
})
