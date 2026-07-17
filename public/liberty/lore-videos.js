;(function () {
  var VIDEOS = [
    '/videos/Deb-Review.mp4',
    '/videos/Gina-Review.mp4',
    '/videos/John-Review.mp4',
    '/videos/Testimonial4.mp4',
  ]

  var SLOT_NAMES = ['1', '2', '3', '4']
  var LAST_VIDEO_SLOT = '4'
  /* Image character slides — hidden so only testimonial videos remain */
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

    // Fallback: slot that currently holds the largest visible card shell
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

  function setNextVisible(root, visible) {
    root.querySelectorAll('.framer-b1q1f4-container').forEach(function (btn) {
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

  function wireNextGuard(root) {
    if (root.getAttribute('data-las-next-guard') === '1') return
    root.setAttribute('data-las-next-guard', '1')

    root.querySelectorAll('.framer-b1q1f4-container').forEach(function (btn) {
      btn.addEventListener(
        'click',
        function (e) {
          var active = getActiveSlotName(root)
          if (active === LAST_VIDEO_SLOT) {
            e.preventDefault()
            e.stopPropagation()
            e.stopImmediatePropagation()
            setNextVisible(root, false)
          }
        },
        true
      )
    })
  }

  function syncNavButtons(root) {
    var active = getActiveSlotName(root)
    var onLastVideo = active === LAST_VIDEO_SLOT
    var onHiddenImage =
      !!active && IMAGE_SLOT_NAMES.indexOf(active) !== -1

    // If Framer somehow landed on a hidden image slide, nudge back with prev
    if (onHiddenImage) {
      setNextVisible(root, false)
      var prev = root.querySelector('.framer-kgp371-container a, .framer-kgp371-container button')
      if (prev && typeof prev.click === 'function') {
        try {
          prev.click()
        } catch (err) {}
      }
      return
    }

    setNextVisible(root, !onLastVideo)
    wireNextGuard(root)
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

    // Native controls only — don't hijack clicks with custom play/pause
    video.addEventListener('play', function () {
      pauseOthers(video)
    })

    // Stop Framer <a> from navigating when using the player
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

    // Raise masked media layer above stroke so controls receive clicks
    slot.querySelectorAll('.framer-1031for').forEach(function (el) {
      el.style.zIndex = '4'
      el.style.pointerEvents = 'auto'
    })
  }

  function applyVideos() {
    var loreRoots = document.querySelectorAll('#lore, [data-framer-name="lore"]')
    if (!loreRoots.length) return false

    var filled = 0

    loreRoots.forEach(function (root) {
      hideImageSlides(root)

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
    applyVideos()

    var tries = 0
    var timer = setInterval(function () {
      tries++
      applyVideos()
      if (tries >= 16) clearInterval(timer)
    }, 400)

    // Keep next-button state in sync as Framer swaps the "big" card
    setInterval(function () {
      document.querySelectorAll('#lore, [data-framer-name="lore"]').forEach(function (root) {
        syncNavButtons(root)
      })
    }, 200)

    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function () {
        applyVideos()
      })
      document.querySelectorAll('#lore, [data-framer-name="lore"]').forEach(function (root) {
        obs.observe(root, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-framer-name', 'class', 'name', 'style'],
        })
      })
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
