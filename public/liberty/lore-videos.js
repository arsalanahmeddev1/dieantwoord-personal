;(function () {
  var VIDEOS = [
    '/videos/Deb-Review.mp4',
    '/videos/Gina-Review.mp4',
    '/videos/John-Review.mp4',
    '/videos/Testimonial4.mp4',
  ]

  var SLOT_NAMES = ['1', '2', '3', '4']
  var LAST_VIDEO_SLOT = '4'
  var IMAGE_SLOT_NAMES = ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15']

  function hideImageSlides(root) {
    IMAGE_SLOT_NAMES.forEach(function (name) {
      root
        .querySelectorAll(
          '.framer-alYk8[name="' +
            name +
            '"], [name="' +
            name +
            '"], [data-framer-name="' +
            name +
            '"]'
        )
        .forEach(function (el) {
          el.style.setProperty('display', 'none', 'important')
          el.style.setProperty('visibility', 'hidden', 'important')
          el.style.setProperty('pointer-events', 'none', 'important')
          el.setAttribute('data-las-image-slide-hidden', '1')
          el.setAttribute('aria-hidden', 'true')
        })
    })
  }

  function getActiveSlotName(root) {
    var big = root.querySelector('.framer-alYk8[data-framer-name="big"]')
    if (big && big.getAttribute('name')) return big.getAttribute('name')

    var cards = root.querySelectorAll('.framer-alYk8[name]')
    var best = null
    var bestArea = 0
    cards.forEach(function (card) {
      var name = card.getAttribute('name')
      if (!name || IMAGE_SLOT_NAMES.indexOf(name) !== -1) return
      if (name === '0 start' || name === '0 end') return
      var rect = card.getBoundingClientRect()
      var area = rect.width * rect.height
      if (area > bestArea) {
        bestArea = area
        best = name
      }
    })
    return best
  }

  function setPrevVisible(scope, visible) {
    if (!scope) return
    scope.querySelectorAll('.las-lore-prev').forEach(function (btn) {
      if (visible) {
        btn.style.setProperty('display', 'block', 'important')
        btn.style.setProperty('visibility', 'visible', 'important')
        btn.style.setProperty('opacity', '1', 'important')
        btn.style.setProperty('pointer-events', 'auto', 'important')
        btn.removeAttribute('aria-hidden')
      } else {
        btn.style.setProperty('opacity', '0', 'important')
        btn.style.setProperty('pointer-events', 'none', 'important')
        btn.setAttribute('aria-hidden', 'true')
      }
    })
  }

  function setNextVisible(scope, visible) {
    if (!scope) return
    scope.querySelectorAll('.framer-b1q1f4-container:not(.las-lore-prev)').forEach(function (btn) {
      if (visible) {
        btn.style.removeProperty('display')
        btn.style.removeProperty('visibility')
        btn.style.removeProperty('pointer-events')
        btn.style.removeProperty('opacity')
        btn.removeAttribute('aria-hidden')
        btn.removeAttribute('data-las-next-hidden')
      } else {
        btn.style.setProperty('display', 'none', 'important')
        btn.style.setProperty('visibility', 'hidden', 'important')
        btn.style.setProperty('pointer-events', 'none', 'important')
        btn.style.setProperty('opacity', '0', 'important')
        btn.setAttribute('aria-hidden', 'true')
        btn.setAttribute('data-las-next-hidden', '1')
      }
    })
  }

  var VARIANT_CLASSES = [
    'framer-v-19pqqqd',
    'framer-v-5k5em0',
    'framer-v-83ibd2',
    'framer-v-17pd4qt',
    'framer-v-12gwzm8',
  ]

  /**
   * Mirror Framer SSR carousel states so layout stays identical:
   * active = big, neighbor = small peek, others = closed (1px / opacity 0)
   */
  function applyFramerSlide(carousel, activeIndex) {
    SLOT_NAMES.forEach(function (name, index) {
      var role
      if (index === activeIndex) role = 'big'
      else if (index === activeIndex + 1) role = 'right'
      else if (index === activeIndex - 1) role = 'left'
      else role = 'closed'

      carousel.querySelectorAll('.framer-alYk8[name="' + name + '"]').forEach(function (card) {
        VARIANT_CLASSES.forEach(function (c) {
          card.classList.remove(c)
        })

        var wrap = card.querySelector('.framer-y5uwdk-container')

        if (role === 'big') {
          card.classList.add('framer-v-19pqqqd')
          card.setAttribute('data-framer-name', 'big')
          card.setAttribute('data-highlight', 'true')
          card.setAttribute('tabindex', '0')
          card.style.opacity = '1'
          if (wrap) wrap.style.transform = 'scale(0.8) rotate(-4deg)'
        } else if (role === 'right') {
          card.classList.add('framer-v-5k5em0')
          card.setAttribute('data-framer-name', 'small')
          card.setAttribute('data-highlight', 'true')
          card.setAttribute('tabindex', '0')
          card.style.opacity = '1'
          if (wrap) wrap.style.transform = 'scale(0.3) rotate(10deg)'
        } else if (role === 'left') {
          card.classList.add('framer-v-5k5em0')
          card.setAttribute('data-framer-name', 'small')
          card.setAttribute('data-highlight', 'true')
          card.setAttribute('tabindex', '0')
          card.style.opacity = '1'
          if (wrap) wrap.style.transform = 'scale(0.3) rotate(-10deg)'
        } else {
          card.classList.add('framer-v-83ibd2')
          card.setAttribute('data-framer-name', 'closed')
          card.removeAttribute('tabindex')
          card.style.opacity = '0'
          if (wrap) wrap.style.transform = 'scale(0.3) rotate(-4deg)'
        }
      })
    })
  }

  /** Clone the real Next button as Prev — Framer blank prev has no icon */
  function injectPrevButton(carousel) {
    var nav = carousel.querySelector('.framer-1nj4myz')
    var next = carousel.querySelector('.framer-b1q1f4-container:not(.las-lore-prev)')
    if (!nav || !next) return null

    carousel.querySelectorAll('.framer-kgp371-container').forEach(function (el) {
      el.style.setProperty('display', 'none', 'important')
    })

    var existing = carousel.querySelector('.las-lore-prev')
    if (existing) return existing
    if (!next.innerHTML || !String(next.innerHTML).trim()) return null

    var prev = next.cloneNode(true)
    prev.className = 'las-lore-prev'
    prev.setAttribute('data-las-real-prev', '1')
    prev.setAttribute('aria-label', 'Previous testimonial')
    prev.style.cssText =
      'flex:none;width:58px;height:58px;position:relative;z-index:20;cursor:pointer;transform:scaleX(-1);display:block;visibility:visible;opacity:1;pointer-events:auto;margin:0;'

    var a = prev.querySelector('a')
    if (a) {
      a.setAttribute('href', '#')
      a.style.width = '100%'
      a.style.height = '100%'
      a.style.display = 'block'
    }

    nav.insertBefore(prev, next)
    return prev
  }

  function goSlide(carousel, root, delta) {
    var idx = parseInt(carousel.getAttribute('data-las-slide') || '0', 10)
    if (isNaN(idx)) idx = 0
    var next = Math.max(0, Math.min(SLOT_NAMES.length - 1, idx + delta))
    if (next === idx) return

    carousel.setAttribute('data-las-slide', String(next))
    applyFramerSlide(carousel, next)
    pauseOthers(null)
    injectPrevButton(carousel)
    setPrevVisible(carousel, next > 0)
    setNextVisible(carousel, next < SLOT_NAMES.length - 1)
  }

  function wireCustomNav(root) {
    root.querySelectorAll('.framer-IOrfr').forEach(function (carousel) {
      var already = carousel.getAttribute('data-las-nav-wired') === '1'
      if (!already) {
        carousel.setAttribute('data-las-nav-wired', '1')
        carousel.setAttribute('data-las-slide', '0')
        applyFramerSlide(carousel, 0)
      }

      var prevBtn = injectPrevButton(carousel)

      if (!already) {
        carousel
          .querySelectorAll('.framer-b1q1f4-container:not(.las-lore-prev)')
          .forEach(function (btn) {
            btn.style.cursor = 'pointer'
            btn.style.position = 'relative'
            btn.style.zIndex = '20'
            btn.addEventListener(
              'click',
              function (e) {
                e.preventDefault()
                e.stopPropagation()
                e.stopImmediatePropagation()
                goSlide(carousel, root, 1)
              },
              true
            )
          })

        if (prevBtn) {
          prevBtn.addEventListener(
            'click',
            function (e) {
              e.preventDefault()
              e.stopPropagation()
              e.stopImmediatePropagation()
              goSlide(carousel, root, -1)
            },
            true
          )
        }
      }

      // Keep prev/next visibility in sync with current slide (don't force-hide)
      var idx = parseInt(carousel.getAttribute('data-las-slide') || '0', 10)
      if (isNaN(idx)) idx = 0
      setPrevVisible(carousel, idx > 0)
      setNextVisible(carousel, idx < SLOT_NAMES.length - 1)
    })
  }

  function syncNavButtons(root) {
    // After relocate, Framer handlers are gone — drive slides ourselves
    if (root.closest('#las-lore-host') || root.getAttribute('data-las-moved') === '1') {
      wireCustomNav(root)
      return
    }

    var active = getActiveSlotName(root)
    var onLastVideo = active === LAST_VIDEO_SLOT
    setNextVisible(root, !onLastVideo)
  }

  function pauseOthers(except) {
    document.querySelectorAll('video[data-las-lore-video]').forEach(function (v) {
      if (v !== except && !v.paused) v.pause()
    })
  }

  function styleVideo(video) {
    video.setAttribute('controls', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.setAttribute('preload', 'metadata')
    video.controls = true
    video.playsInline = true
    video.preload = 'metadata'
    video.muted = false
    video.loop = false
    video.autoplay = false
    video.removeAttribute('autoplay')

    video.style.display = 'block'
    video.style.width = '100%'
    video.style.height = '100%'
    video.style.objectFit = 'cover'
    video.style.objectPosition = 'center center'
    video.style.pointerEvents = 'auto'
    video.style.cursor = 'pointer'
    video.style.position = 'relative'
    video.style.zIndex = '5'
    video.style.background = '#000'
  }

  function fillWrapper(wrapper, src) {
    if (!wrapper) return

    var existing = wrapper.querySelector('video[data-las-lore-video]')
    if (existing) {
      styleVideo(existing)
      if (!existing.getAttribute('src')) existing.src = src
      return
    }

    var img = wrapper.querySelector('img')
    if (img) {
      var imgSrc = img.getAttribute('src') || ''
      if (/\.svg(\?|$)/i.test(imgSrc)) return
    } else if (wrapper.getAttribute('data-las-video') === '1') {
      return
    }

    var video = document.createElement('video')
    video.setAttribute('data-las-lore-video', '1')
    video.src = src
    styleVideo(video)

    video.addEventListener('play', function () {
      pauseOthers(video)
    })

    ;['click', 'pointerdown', 'mousedown', 'touchstart'].forEach(function (evt) {
      video.addEventListener(
        evt,
        function (e) {
          e.stopPropagation()
        },
        true
      )
    })

    wrapper.innerHTML = ''
    wrapper.appendChild(video)
    wrapper.setAttribute('data-las-video', '1')
    wrapper.style.zIndex = '5'
    wrapper.style.pointerEvents = 'auto'
  }

  function hideCardText(slot) {
    slot.querySelectorAll('.framer-4fvrl7, [data-framer-name="text"]').forEach(function (el) {
      el.style.setProperty('display', 'none', 'important')
      el.style.setProperty('pointer-events', 'none', 'important')
      el.setAttribute('aria-hidden', 'true')
    })
  }

  function replaceLoreTitle(root) {
    var title = root.querySelector('[data-framer-name="title"]')
    if (!title || title.getAttribute('data-las-title') === '1') return

    title.setAttribute('data-las-title', '1')

    Array.prototype.forEach.call(title.children, function (el) {
      el.style.setProperty('display', 'none', 'important')
      el.setAttribute('aria-hidden', 'true')
    })

    var wrap = document.createElement('div')
    wrap.className = 'las-lore-heading'
    wrap.setAttribute('data-las-lore-heading', '1')

    var kicker = document.createElement('p')
    kicker.className = 'las-lore-kicker'
    kicker.textContent = 'TESTIMONIALS'

    var heading = document.createElement('h2')
    heading.className = 'las-lore-h2'
    heading.textContent = 'WHAT CLIENTS SAY'

    wrap.appendChild(kicker)
    wrap.appendChild(heading)
    title.appendChild(wrap)
  }

  function findLayoutVariant(lore) {
    var el = lore.parentElement
    while (el) {
      if (
        el.classList &&
        el.classList.contains('ssr-variant') &&
        el.querySelector('.framer-UC2rV')
      ) {
        return el
      }
      el = el.parentElement
    }
    return null
  }

  /**
   * Relocate #lore above FAQs while preserving Framer root classes
   * so layout CSS matches the original upper section 1:1.
   */
  function moveLoreBeforeFaq() {
    var faq = document.getElementById('las-faq')
    if (!faq) return false

    var host = document.getElementById('las-lore-host')
    if (!host) {
      host = document.createElement('div')
      host.id = 'las-lore-host'
      host.className = 'las-lore-host'
      host.setAttribute('aria-label', 'Testimonials')
      faq.parentNode.insertBefore(host, faq)
    }

    var lores = document.querySelectorAll('[data-framer-name="lore"]')
    if (!lores.length) return !!host.querySelector('[data-framer-name="lore"]')

    // Already relocated
    if (host.querySelector('[data-framer-name="lore"]')) return true

    Array.prototype.forEach.call(lores, function (lore) {
      if (host.contains(lore)) return

      var shell = document.createElement('div')
      var framerRoot = lore.closest('[data-framer-root]')

      // Mirror Framer page classes so .framer-z69zk … rules still apply
      if (framerRoot && framerRoot.className) {
        shell.className = String(framerRoot.className) + ' las-lore-shell'
      } else {
        shell.className =
          'las-lore-shell framer-z69zk framer-tleFy framer-j2yta framer-72rtr7'
      }
      shell.style.minHeight = 'min-content'
      shell.style.width = '100%'
      shell.style.display = 'flex'
      shell.style.flexDirection = 'column'
      shell.style.alignItems = 'center'

      var variant = findLayoutVariant(lore)
      if (variant) {
        Array.prototype.forEach.call(variant.classList, function (c) {
          if (c.indexOf('hidden-') === 0) shell.classList.add(c)
        })
      }

      lore.setAttribute('data-las-moved', '1')
      shell.appendChild(lore)
      host.appendChild(shell)
    })

    return true
  }

  function preventCardNav(slot) {
    slot.querySelectorAll('a.framer-mpBSL').forEach(function (a) {
      if (a.getAttribute('data-las-video-link') === '1') return
      a.setAttribute('data-las-video-link', '1')
      a.addEventListener(
        'click',
        function (e) {
          if (e.target && e.target.closest && e.target.closest('video[data-las-lore-video]')) {
            e.preventDefault()
            e.stopPropagation()
          }
        },
        true
      )
    })

    slot.querySelectorAll('.framer-1031for').forEach(function (el) {
      el.style.zIndex = '4'
      el.style.pointerEvents = 'auto'
    })
  }

  function applyVideos() {
    var loreRoots = document.querySelectorAll(
      '#las-lore-host [data-framer-name="lore"], #las-lore-host #lore'
    )
    if (!loreRoots.length) {
      loreRoots = document.querySelectorAll('#lore, [data-framer-name="lore"]')
    }
    if (!loreRoots.length) return false

    var filled = 0

    loreRoots.forEach(function (root) {
      hideImageSlides(root)
      replaceLoreTitle(root)

      SLOT_NAMES.forEach(function (name, index) {
        var slots = root.querySelectorAll('.framer-alYk8[name="' + name + '"]')
        slots.forEach(function (slot) {
          var wrappers = slot.querySelectorAll(
            '.framer-1031for [data-framer-background-image-wrapper]'
          )
          wrappers.forEach(function (wrapper) {
            var img = wrapper.querySelector('img')
            var hasVideo = !!wrapper.querySelector('video[data-las-lore-video]')
            if (!hasVideo) {
              if (!img) return
              var src = img.getAttribute('src') || ''
              if (/\.svg(\?|$)/i.test(src)) return
            }

            fillWrapper(wrapper, VIDEOS[index])
            hideCardText(slot)
            preventCardNav(slot)
            filled++
          })
        })
      })

      syncNavButtons(root)
    })

    return filled > 0
  }

  function boot() {
    moveLoreBeforeFaq()
    applyVideos()

    var tries = 0
    var timer = setInterval(function () {
      tries++
      moveLoreBeforeFaq()
      applyVideos()
      if (tries >= 24) clearInterval(timer)
    }, 300)

    setInterval(function () {
      document
        .querySelectorAll('#las-lore-host [data-framer-name="lore"], #las-lore-host #lore')
        .forEach(function (root) {
          syncNavButtons(root)
        })
    }, 200)

    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function () {
        moveLoreBeforeFaq()
        applyVideos()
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
