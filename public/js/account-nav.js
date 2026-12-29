(() => {
  const top = document.querySelector('header')
  if (!top) return
  let plan = null
  const t = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en
  const link = document.createElement('a')
  link.className = 'purchase-nav'
  link.href = '/api/pay/account'
  const panel = document.createElement('dialog')
  panel.className = 'purchase-panel'
  document.body.append(panel)

  function render() {
    const host = top.querySelector('.cl-topbar-right, .nav-links')
    if (!host) return
    const label = plan?.account ? t('Account','账号') : t('Sign in','登录')
    if (link.textContent !== label) link.textContent = label
    link.title = plan?.account ? t('Your account','我的账号') : t('Sign in with Google','使用 Google 登录')
    if (!host.contains(link)) host.append(link)
  }
  link.onclick = event => {
    if (!plan?.account || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    panel.innerHTML = '<div><button type="button" aria-label="Close account">×</button><strong></strong><p></p><h3></h3><p></p><a href="/api/pay/account"></a><button type="button"></button></div>'
    const title = t('Your account','我的账号')
    panel.setAttribute('aria-label',title)
    panel.querySelector('strong').textContent = title
    panel.querySelector('h3').textContent = t('Purchases','已购权益')
    const [label,pass] = panel.querySelectorAll('p')
    label.textContent = plan.account.label
    pass.textContent = plan.weekendUntil > Date.now()
      ? t('Weekend Party Pass until ','周末通行证有效至 ')+new Date(plan.weekendUntil).toLocaleString()
      : t('No active purchases','暂无有效权益')
    panel.querySelector('a').textContent = t('Restore purchases','恢复购买')
    const [close,out] = panel.querySelectorAll('button')
    close.onclick = () => panel.close()
    out.textContent = t('Sign out','退出登录')
    out.onclick = async () => {
      out.disabled = true
      try {
        const result = await fetch('/api/pay/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
        if (!result.ok) throw Error()
        location.reload()
      } catch {
        out.disabled = false
        out.textContent = t('Retry sign out','重新退出')
      }
    }
    panel.showModal()
  }
  panel.onclick = e => { if (e.target === panel) panel.close() }
  let pending = false
  async function refresh() {
    if (pending) return
    pending = true
    try {
      const res = await fetch('/api/pay/plan',{cache:'no-store'})
      if (res.ok) plan = await res.json()
    } catch { /* The account link also works if the status request fails. */ }
    finally { pending = false; render() }
  }
  new MutationObserver(render).observe(top,{childList:true,subtree:true})
  render()
  window.addEventListener('pageshow',refresh)
  window.addEventListener('focus',refresh)
  refresh()
})()
