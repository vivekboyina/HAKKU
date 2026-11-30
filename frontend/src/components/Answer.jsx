import React, {useState} from 'react'
import Markdown from 'markdown-to-jsx'

function WebLink({href, children}) {
  return /^https?:\/\//i.test(href || '') ?
    <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <span>{children}</span>
}
const plain = ({children}) => <span>{children}</span>
const labels = {
  en: ['Official references', 'Copy reply', 'Copied', 'Select the reply to copy it manually.'],
  te: ['అధికారిక ఆధారాలు', 'కాపీ చేయండి', 'కాపీ అయింది', 'కాపీ చేయడానికి సమాధానాన్ని ఎంచుకోండి.'],
  tanglish: ['Official references', 'Reply copy cheyyi', 'Copy ayyindi', 'Reply select chesi copy cheyyandi.']
}

export default function Answer({message, language}) {
  const [status, setStatus] = useState(0)
  const [heading, copyLabel, success, failure] = labels[language] || labels.en
  const sources = message.sources || []
  const options = {
    disableParsingRawHTML: true, forceBlock: true,
    overrides: {a: message.legal ? plain : WebLink, img: () => null}
  }
  async function copy() {
    const refs = sources.map((s,i) => '['+(i+1)+'] '+s.provision+' '+s.url)
    try {
      await navigator.clipboard.writeText([message.content,...refs].join('\n\n'))
      setStatus(1)
    } catch { setStatus(2) }
  }
  return <div className="answer">
    <Markdown options={options}>{message.content}</Markdown>
    {sources.length > 0 && <aside aria-label={heading}>
      <strong>{heading}</strong>
      <ol>{sources.map(s=><li key={s.id}><WebLink href={s.url}>{s.provision}</WebLink>
        {s.summary && <details><summary>{language === 'te' ? 'ఆధార సారాంశం (English)' : 'Source summary (English)'}</summary>
          <p>{s.summary}</p><small>{s.verified_on}</small></details>}</li>)}</ol>
    </aside>}
    <button type="button" onClick={copy} className="mt-2 text-xs text-hakku-text-muted underline">{copyLabel}</button>
    <span role="status" className="ml-2 text-xs">{status === 1 ? success : status === 2 ? failure : ''}</span>
  </div>
}
