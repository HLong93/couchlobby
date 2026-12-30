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
    const state = plan?.account ? 'member' : 'guest'
    if (link.textContent !== label) link.textContent = label
    if (link.dataset.state !== state) link.dataset.state = state
    link.title = plan?.account ? t('Your account','我的账号') : t('Sign in with Google','使用 Google 登录')
    if (!host.contains(link)) host.append(link)
  }
  link.onclick = event => {
    if (!plan?.account || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    const active = plan.weekendUntil > Date.now()
    panel.dataset.pass = active ? 'active' : 'standard'
    panel.innerHTML =
      '<div class="cl-pass">' +
        '<div class="cl-pass-head">' +
          '<div class="cl-pass-brand">' +
            '<span class="cl-pass-kicker"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.2 14.8 9.2 22.8 12l-8 2.8L12 22.8l-2.8-8L1.2 12l8-2.8Z"/></svg><span class="cl-pass-eyebrow"></span></span>' +
            '<strong></strong>' +
            '<p></p>' +
          '</div>' +
          '<button type="button" aria-label="Close account">×</button>' +
        '</div>' +
        '<div class="cl-pass-seam" aria-hidden="true"></div>' +
        '<div class="cl-pass-felt">' +
          '<svg class="cl-pass-motif" width="76" height="62" viewBox="0 0 76 62" fill="none" aria-hidden="true">' +
            '<g transform="rotate(-14 38 56)"><rect x="20" y="8" width="32" height="44" rx="4.5" stroke="currentColor" stroke-width="1.2"/><path d="M36 22 37.8 27.2 43 29 37.8 30.8 36 36 34.2 30.8 29 29 34.2 27.2Z" fill="currentColor" fill-opacity="0.45"/></g>' +
            '<g transform="rotate(11 38 56)"><rect x="24" y="6" width="32" height="44" rx="4.5" fill="#0B3829" fill-opacity="0.72" stroke="currentColor" stroke-width="1.2"/><rect x="27" y="9" width="26" height="38" rx="2.5" stroke="currentColor" stroke-opacity="0.45" stroke-width="0.8"/><path d="M40 20 42 26 48 28 42 30 40 36 38 30 32 28 38 26Z" fill="currentColor"/></g>' +
          '</svg>' +
          '<h3></h3>' +
          '<p></p>' +
        '</div>' +
        '<div class="cl-pass-actions">' +
          '<a href="/api/pay/account"></a>' +
          '<button type="button"></button>' +
        '</div>' +
      '</div>'
    const title = t('Your account','我的账号')
    panel.setAttribute('aria-label',title)
    panel.querySelector('.cl-pass-eyebrow').textContent = t('CouchLobby Club Pass','CouchLobby 俱乐部通行证')
    panel.querySelector('strong').textContent = title
    panel.querySelector('h3').textContent = t('Purchases','已购权益')
    const [label,pass] = panel.querySelectorAll('p')
    label.textContent = plan.account.label
    pass.textContent = active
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
    let available = false
    try {
      const res = await fetch('/api/pay/plan',{cache:'no-store'})
      if (res.ok) {
        plan = await res.json()
        available = plan.ready === true && Array.isArray(plan.products) && plan.products.includes('weekend') &&
          Array.isArray(plan.grants) && !plan.grants.includes('weekend')
      }
    } catch { /* The account link also works if the status request fails. */ }
    finally {
      pending = false
      render()
      // Share only eligibility, not the account, order or plan response.
      window.CL_WEEKEND_FUNNEL?.pricingAvailable(available)
    }
  }
  new MutationObserver(render).observe(top,{childList:true,subtree:true})
  render()
  window.addEventListener('pageshow',refresh)
  window.addEventListener('focus',refresh)
  refresh()
})()
