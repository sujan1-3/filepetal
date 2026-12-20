// Keep the tag's automatic form, click and download listeners in an empty
// document. The main app keeps its self-only script and connection policy.
(() => {
  const frame = window.frameElement
  if (!frame || frame.id !== 'filepetal-page-view' || location.origin !== 'https://filepetal.online') return
  const tag = parent.document.querySelector('#filepetal-analytics')
  if (!tag || !frame.dataset.path || !/^\/[a-z0-9/-]*$/.test(frame.dataset.path)) return
  window.dataLayer = []
  function configure(){window.dataLayer.push(arguments)}
  configure('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  })
  configure('set', {
    page_location: location.origin + frame.dataset.path,
    page_title: frame.dataset.title,
    page_referrer: frame.dataset.source || '',
    cookie_prefix: 'fpview', cookie_domain: 'none', cookie_expires: 7776000,
    allow_google_signals: false, allow_ad_personalization_signals: false
  })
  document.head.append(document.importNode(tag.content, true))
})()
