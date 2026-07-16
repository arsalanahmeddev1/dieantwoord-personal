;(function () {
  var FRAME_TOP = '/liberty/frames/section-bottom.png'
  var FRAME_BOTTOM = '/liberty/frames/section-top.png'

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

  /**
   * Match Framer "top panel" / "bottom panel" on black bands:
   * orange metal reads against black and hangs slightly past the edge (SS3).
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
      // Skip top panel on the first black band (hero) — nothing orange above it
      if (index > 0) {
        section.classList.add('las-has-frame-top')
        section.insertBefore(
          makeFrame('top', FRAME_TOP, 2938, 378),
          section.firstChild
        )
      }
      section.classList.add('las-has-frame-bottom')
      section.appendChild(makeFrame('bottom', FRAME_BOTTOM, 2916, 368))
    })
  }

  function reveal() {
    var nodes = document.querySelectorAll('#liberty-studio .las-reveal')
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
      // ease-out cubic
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

  function boot() {
    injectFrames()
    reveal()
    countStats()
    wireForm()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
