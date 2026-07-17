;(function () {
  var FRAME_TOP = '/liberty/frames/section-bottom.png'
  var FRAME_BOTTOM = '/liberty/frames/section-top.png'
  var portfolioInnerHTML = ''
  var ensureScheduled = false

  function makeFrame(kind, src, width, height) {
    var wrap = document.createElement('div')
    wrap.className = 'las-frame las-frame--' + kind
    wrap.setAttribute('aria-hidden', 'true')

    var img = document.createElement('img')
    img.src = src
    img.alt = ''
    img.width = width
    img.height = height
    img.decoding = 'async'
    img.loading = 'lazy'
    wrap.appendChild(img)
    return wrap
  }

  function cachePortfolioSource() {
    if (portfolioInnerHTML) return true
    var source = document.getElementById('las-portfolio-source')
    if (!source) return false
    portfolioInnerHTML = source.innerHTML
    return !!portfolioInnerHTML
  }

  function hideShopSections() {
    document
      .querySelectorAll('#shop, [data-framer-name="shop"]')
      .forEach(function (el) {
        el.setAttribute('hidden', '')
        el.setAttribute('aria-hidden', 'true')
        el.style.setProperty('display', 'none', 'important')
      })
  }

  function hideMicrodramaSections() {
    document
      .querySelectorAll('#microdrama, [data-framer-name="microdrama"]')
      .forEach(function (el) {
        el.setAttribute('hidden', '')
        el.setAttribute('aria-hidden', 'true')
        el.style.setProperty('display', 'none', 'important')
        el.style.setProperty('visibility', 'hidden', 'important')
        el.style.setProperty('height', '0', 'important')
        el.style.setProperty('max-height', '0', 'important')
        el.style.setProperty('overflow', 'hidden', 'important')
        el.style.setProperty('opacity', '0', 'important')
        el.style.setProperty('pointer-events', 'none', 'important')
      })
  }

  function decoratePortfolioHost(host, index) {
    if (index === 0) {
      host.id = 'las-portfolio-host'
      var section = host.querySelector('.las-portfolio-section')
      if (section) section.id = 'las-portfolio'
    }

    host.querySelectorAll('.las-reveal').forEach(function (el) {
      el.classList.add('is-in')
    })

    // Frames once per host (avoid stacking on re-runs)
    var section = host.querySelector('.las-section--black')
    if (!section || section.getAttribute('data-las-framed') === '1') return

    section.setAttribute('data-las-framed', '1')
    section.classList.add('las-has-frame-top', 'las-has-frame-bottom')
    section.insertBefore(makeFrame('top', FRAME_TOP, 2938, 378), section.firstChild)
    section.appendChild(makeFrame('bottom', FRAME_BOTTOM, 2916, 368))
  }

  /**
   * Framer rehydrates and wipes foreign DOM next to #shop.
   * Keep re-inserting portfolio hosts before every shop node.
   */
  function ensurePortfolioAtShop() {
    hideShopSections()
    if (!cachePortfolioSource()) return false

    var shops = document.querySelectorAll('[data-framer-name="shop"]')
    if (!shops.length) shops = document.querySelectorAll('#shop')
    if (!shops.length) return false

    var placed = 0
    Array.prototype.forEach.call(shops, function (shop, index) {
      if (!shop || !shop.parentNode) return

      var prev = shop.previousElementSibling
      if (
        prev &&
        prev.classList.contains('las-portfolio-host') &&
        prev.querySelector('.las-portfolio-section')
      ) {
        decoratePortfolioHost(prev, index)
        placed++
        return
      }

      // Remove broken/empty leftover hosts Framer may have partially kept
      if (prev && prev.classList.contains('las-portfolio-host')) {
        prev.parentNode.removeChild(prev)
      }

      var host = document.createElement('div')
      host.className = 'las-root las-portfolio-host'
      host.setAttribute('aria-label', 'Portfolio')
      host.setAttribute('data-las-portfolio-injected', '1')
      host.innerHTML = portfolioInnerHTML
      shop.parentNode.insertBefore(host, shop)
      decoratePortfolioHost(host, index)
      placed++
    })

    return placed > 0
  }

  function neutralizeSocialLinks() {
    var selectors = [
      '.framer-183rcz7 a',
      '.framer-oznLz .framer-183rcz7 a',
      '.framer-q493rz a',
      'a[data-framer-name="orange on black"]',
      '[data-framer-name="spotify"]',
      '[data-framer-name="youtube"]',
      '[data-framer-name="apple music"]',
    ].join(', ')

    document.querySelectorAll(selectors).forEach(function (node) {
      var a = node.tagName === 'A' ? node : node.closest('a')
      if (!a) return

      a.setAttribute('href', '#')
      a.removeAttribute('target')
      a.removeAttribute('rel')

      if (a.getAttribute('data-las-social-neutral') === '1') return
      a.setAttribute('data-las-social-neutral', '1')
      a.addEventListener(
        'click',
        function (e) {
          e.preventDefault()
          e.stopPropagation()
        },
        true
      )
    })
  }

  var LYRICS_BW_IMAGE =
    'https://images.unsplash.com/photo-1663134204357-bccd0a140b89?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'

  /**
   * Framer keeps restoring the local mirrored /framerusercontent.com/... jpg via src.
   * Force the lyrics "phone bw image" to the Unsplash URL.
   */
  function replaceLyricsBwImage() {
    document
      .querySelectorAll('[data-framer-name="phone bw image"] img')
      .forEach(function (img) {
        var current = img.getAttribute('src') || ''
        if (current.indexOf('photo-1663134204357') !== -1) return
        img.removeAttribute('srcset')
        img.setAttribute('src', LYRICS_BW_IMAGE)
        img.src = LYRICS_BW_IMAGE
      })
  }

  function scheduleEnsure() {
    if (ensureScheduled) return
    ensureScheduled = true
    window.requestAnimationFrame(function () {
      ensureScheduled = false
      hideMicrodramaSections()
      neutralizeSocialLinks()
      replaceLyricsBwImage()
      ensurePortfolioAtShop()
      ensureBannerBottomVideo()
      ensureLibertyNavLinks()
    })
  }

  function hideLoreBelowBanner() {
    document.querySelectorAll('[data-framer-name="lore"], #lore').forEach(function (el) {
      // Keep the FAQ-relocated copy visible
      if (el.closest('#las-lore-host')) {
        el.removeAttribute('hidden')
        el.removeAttribute('aria-hidden')
        el.removeAttribute('data-las-banner-replaced')
        ;[
          'display',
          'visibility',
          'height',
          'max-height',
          'overflow',
          'margin',
          'padding',
          'opacity',
          'pointer-events',
        ].forEach(function (prop) {
          el.style.removeProperty(prop)
        })
        return
      }

      el.setAttribute('hidden', '')
      el.setAttribute('aria-hidden', 'true')
      el.setAttribute('data-las-banner-replaced', '1')
      el.style.setProperty('display', 'none', 'important')
      el.style.setProperty('visibility', 'hidden', 'important')
      el.style.setProperty('height', '0', 'important')
      el.style.setProperty('max-height', '0', 'important')
      el.style.setProperty('overflow', 'hidden', 'important')
      el.style.setProperty('margin', '0', 'important')
      el.style.setProperty('padding', '0', 'important')
      el.style.setProperty('opacity', '0', 'important')
      el.style.setProperty('pointer-events', 'none', 'important')
    })
  }

  function playBannerVideo(video) {
    if (!video) return
    video.muted = true
    var play = video.play()
    if (play && typeof play.catch === 'function') {
      play.catch(function () {})
    }
  }

  function makeBannerVideoHost(index) {
    var host = document.createElement('div')
    host.className = 'las-banner-bottom-video'
    host.setAttribute('data-las-banner-video', '1')
    host.setAttribute('aria-label', 'Banner video')
    if (index === 0) {
      host.id = 'banner-botom-video'
    }

    var video = document.createElement('video')
    video.className = 'las-banner-bottom-video__media'
    video.src = '/videos/banner-botom-video.mp4'
    video.autoplay = true
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.setAttribute('autoplay', '')
    video.setAttribute('muted', '')
    video.setAttribute('loop', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.setAttribute('preload', 'auto')
    video.setAttribute('disablepictureinpicture', '')
    host.appendChild(video)
    playBannerVideo(video)
    return host
  }

  /**
   * Hide the Framer section under the album banner (#lore in-tree) and
   * keep a looping video in that scroll slot. Framer may wipe it — re-inject.
   */
  function ensureBannerBottomVideo() {
    hideLoreBelowBanner()

    var landings = document.querySelectorAll('[data-framer-name="album"]')
    if (!landings.length) landings = document.querySelectorAll('#landing')
    if (!landings.length) return false

    var placed = 0
    Array.prototype.forEach.call(landings, function (landing, index) {
      if (!landing || !landing.parentNode) return

      var next = landing.nextElementSibling
      if (
        next &&
        next.classList.contains('las-banner-bottom-video') &&
        next.querySelector('video')
      ) {
        playBannerVideo(next.querySelector('video'))
        placed++
        return
      }

      if (next && next.classList.contains('las-banner-bottom-video')) {
        next.parentNode.removeChild(next)
      }

      var host = makeBannerVideoHost(index)
      if (landing.nextSibling) {
        landing.parentNode.insertBefore(host, landing.nextSibling)
      } else {
        landing.parentNode.appendChild(host)
      }
      placed++
    })

    return placed > 0
  }

  /**
   * Match Framer "top panel" / "bottom panel" on black bands inside #liberty-studio.
   */
  function injectFrames() {
    var root = document.getElementById('liberty-studio')
    if (!root) return

    root.querySelectorAll('.las-frame').forEach(function (el) {
      el.remove()
    })

    root.querySelectorAll('.las-has-frame-top, .las-has-frame-bottom').forEach(function (el) {
      el.classList.remove('las-has-frame-top', 'las-has-frame-bottom')
    })

    var blacks = root.querySelectorAll('.las-section--black')
    blacks.forEach(function (section, index) {
      if (section.closest('#las-portfolio-source')) return
      if (index > 0) {
        section.classList.add('las-has-frame-top')
        section.insertBefore(makeFrame('top', FRAME_TOP, 2938, 378), section.firstChild)
      }
      section.classList.add('las-has-frame-bottom')
      section.appendChild(makeFrame('bottom', FRAME_BOTTOM, 2916, 368))
    })
  }

  function reveal() {
    var nodes = document.querySelectorAll('.las-root .las-reveal')
    if (!nodes.length) return

    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (el) {
        el.classList.add('is-in')
      })
      return
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )

    nodes.forEach(function (el) {
      io.observe(el)
    })
  }

  function wireForm() {
    var form = document.getElementById('las-contact-form')
    var note = document.getElementById('las-form-note')
    if (!form || !note) return

    form.addEventListener('submit', function (e) {
      e.preventDefault()
      note.textContent = 'Thanks — we received your request and will reply shortly.'
      form.reset()
    })
  }

  function animateCount(el, target, suffix, duration) {
    var start = 0
    var startTime = null
    suffix = suffix || ''

    function frame(now) {
      if (startTime === null) startTime = now
      var progress = Math.min((now - startTime) / duration, 1)
      var eased = 1 - Math.pow(1 - progress, 3)
      var value = Math.round(start + (target - start) * eased)
      el.textContent = String(value) + suffix
      if (progress < 1) {
        window.requestAnimationFrame(frame)
      } else {
        el.textContent = String(target) + suffix
      }
    }

    window.requestAnimationFrame(frame)
  }

  function countStats() {
    var section = document.getElementById('las-results')
    if (!section) return

    var numbers = section.querySelectorAll('[data-count]')
    if (!numbers.length) return

    function run() {
      numbers.forEach(function (el) {
        if (el.getAttribute('data-counted') === '1') return
        el.setAttribute('data-counted', '1')
        var target = parseInt(el.getAttribute('data-count'), 10)
        var suffix = el.getAttribute('data-suffix') || ''
        if (isNaN(target)) return

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          el.textContent = String(target) + suffix
          return
        }

        animateCount(el, target, suffix, 1600)
      })
    }

    if (!('IntersectionObserver' in window)) {
      run()
      return
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            run()
            io.disconnect()
          }
        })
      },
      { threshold: 0.35 }
    )

    io.observe(section)
  }

  function scrollToSection(id) {
    var el = document.getElementById(id)
    if (!el) return false
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      el.scrollIntoView(true)
    }
    return true
  }

  function setNavLabel(anchor, label) {
    if (!anchor) return
    var text = anchor.querySelector('p.framer-text, p')
    if (text) text.textContent = label
  }

  function wireNavLink(anchor, targetId) {
    if (!anchor || anchor.getAttribute('data-las-nav-wired') === '1') return
    anchor.setAttribute('data-las-nav-wired', '1')
    anchor.addEventListener(
      'click',
      function (e) {
        e.preventDefault()
        e.stopPropagation()
        if (targetId === 'las-portfolio') ensurePortfolioAtShop()
        if (scrollToSection(targetId)) {
          try {
            history.replaceState(null, '', '#' + targetId)
          } catch (err) {}
        }
      },
      true
    )
  }

  /**
   * Remap unused Framer nav slots (MICRO DRAMA / SHOP are hidden sections)
   * to PORTFOLIO + WHY US — keeps original 7-item horizontal layout intact.
   */
  function ensureLibertyNavLinks() {
    // Remove any previously injected extras that broke the row layout
    document.querySelectorAll('[data-las-nav], .las-nav-extra').forEach(function (el) {
      if (el.parentNode) el.parentNode.removeChild(el)
    })

    var menus = document.querySelectorAll('[data-framer-name="Menu"]')
    if (!menus.length) return false

    Array.prototype.forEach.call(menus, function (menu) {
      var links = menu.querySelectorAll('a[href]')
      Array.prototype.forEach.call(links, function (anchor) {
        var href = (anchor.getAttribute('href') || '').toLowerCase()
        var label = ((anchor.textContent || '') + '').replace(/\s+/g, ' ').trim().toUpperCase()

        // MICRO DRAMA → PORTFOLIO
        if (
          href.indexOf('microdrama') !== -1 ||
          label === 'MICRO DRAMA' ||
          label === 'PORTFOLIO'
        ) {
          anchor.setAttribute('href', '#las-portfolio')
          anchor.setAttribute('data-las-nav-link', 'portfolio')
          setNavLabel(anchor, 'PORTFOLIO')
          wireNavLink(anchor, 'las-portfolio')
          return
        }

        // SHOP → WHY US (short label so it stays inside the nav frame)
        if (href.indexOf('#shop') !== -1 || label === 'SHOP' || label === 'WHY US' || label === 'WHY CHOOSE US') {
          anchor.setAttribute('href', '#las-why')
          anchor.setAttribute('data-las-nav-link', 'why')
          setNavLabel(anchor, 'WHY US')
          wireNavLink(anchor, 'las-why')
        }
      })
    })

    return true
  }

  function boot() {
    cachePortfolioSource()
    hideMicrodramaSections()
    neutralizeSocialLinks()
    replaceLyricsBwImage()
    ensurePortfolioAtShop()
    ensureBannerBottomVideo()
    ensureLibertyNavLinks()
    injectFrames()
    reveal()
    countStats()
    wireForm()

    // Framer hydrates after first paint — keep re-asserting for a bit
    var tries = 0
    var timer = setInterval(function () {
      tries++
      hideMicrodramaSections()
      neutralizeSocialLinks()
      replaceLyricsBwImage()
      ensurePortfolioAtShop()
      ensureBannerBottomVideo()
      ensureLibertyNavLinks()
      if (tries >= 40) clearInterval(timer)
    }, 250)

    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function () {
        scheduleEnsure()
      })
      obs.observe(document.body, { childList: true, subtree: true })
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
