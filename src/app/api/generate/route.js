export async function POST(request) {
  const { keywords, level } = await request.json()
  const LEVEL_DESC = {
    basic: '初中程度，單字簡單常見',
    intermediate: '高中程度，單字實用有深度',
    advanced: '大學程度，單字精準且文學感強',
  }
  const prompt = `你是一個言情小說作家。請根據以下關鍵字，寫一段約150字的中文故事短文。

關鍵字：${keywords}

要求：
1. 自由發揮，不限制類型，跟著關鍵字走
2. 文中自然融入12-16個英文單字（${LEVEL_DESC[level]}），直接嵌入中文句子中，不加括號
3. 故事要有戲劇張力，人物要有個性
4. 結局留有懸念

故事正文結束後，另起一行輸出（直接輸出，不要markdown代碼塊）：
VOCAB_JSON:[{"en":"單字","zh":"中文意思","pos":"詞性，只能填 n/v/adj/adv/prep/conj 其中一個"}]

JSON必須完整有效。`

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  const data = await resp.json()
  const text = data.content[0].text
  const vocabMatch = text.match(/VOCAB_JSON:(\[[\s\S]+?\])/)
  const storyRaw = text.replace(/VOCAB_JSON:[\s\S]+/, '').trim()
  let words = []
  if (vocabMatch) { try { words = JSON.parse(vocabMatch[1]) } catch (e) {} }
  return Response.json({ story: storyRaw, words })
}
