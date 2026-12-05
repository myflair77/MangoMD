const email = document.getElementById('feedback-email')
const feedbackStatus = document.getElementById('feedback-status')

document.getElementById('copy-feedback-email').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.textContent.trim())
  } catch {
    const selection = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(email)
    selection.removeAllRanges()
    selection.addRange(range)
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {
      /* Keep the address selected for manual copying. */
    }
    if (!copied) {
      feedbackStatus.textContent = '자동 복사가 차단되었습니다. 선택된 메일 주소를 직접 복사해 주세요.'
      return
    }
    selection.removeAllRanges()
  }
  feedbackStatus.textContent = '메일 주소를 복사했습니다.'
})
