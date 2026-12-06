import { useState } from 'react'

const gameUrl = (slug) => `https://bodoge-no-mikata.vercel.app/games/${slug}`

const shareFeedback = {
  shared: { label: '共有しました', text: '✓ 共有', className: 'copied' },
  copied: { label: 'コピーしました', text: '✓ 完了', className: 'copied' },
  error: { label: '共有できませんでした', text: '共有失敗', className: '' },
}

/** @typedef {'idle' | keyof typeof shareFeedback} ShareStatus */

export const ShareButton = ({ slug }) => {
  const [status, setStatus] = useState(/** @type {ShareStatus} */ ('idle'))
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleShare = async () => {
    const url = gameUrl(slug)
    if (canNativeShare) {
      try {
        await navigator.share({ title: typeof document !== 'undefined' ? document.title : '', url })
        return showSuccess('shared')
      } catch (error) {
        if (error?.name === 'AbortError') return setStatus('idle')
      }
    }

    if (!navigator.clipboard?.writeText) return setStatus('error')
    try {
      await navigator.clipboard.writeText(url)
      showSuccess('copied')
    } catch (error) {
      console.error('Failed to copy game URL:', error)
      setStatus('error')
    }
  }

  /** @param {'shared' | 'copied'} result */
  const showSuccess = (result) => {
    setStatus(result)
    setTimeout(() => setStatus('idle'), 2000)
  }

  const feedback = status === 'idle'
    ? { label: canNativeShare ? '共有' : 'リンクをコピー', text: canNativeShare ? '共有' : '🔗 コピー', className: '' }
    : shareFeedback[status]

  return (
    <button
      onClick={handleShare}
      className={`share-btn ${feedback.className}`}
      title={feedback.label}
      aria-label={feedback.label}
    >
      {feedback.text}
    </button>
  )
}

export const TwitterShareButton = ({ slug, title }) => {
  const handleTwitterShare = () => {
    const text = `ボードゲーム「${title}」のルールを見る`
    const url = gameUrl(slug)
    const hashtags = 'ボドゲのミカタ,ボードゲーム'
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=${hashtags}`
    window.open(twitterUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <button
      onClick={handleTwitterShare}
      className="share-btn twitter"
      title="Xで共有"
      aria-label="Xで共有"
    >
      𝕏 共有
    </button>
  )
}
