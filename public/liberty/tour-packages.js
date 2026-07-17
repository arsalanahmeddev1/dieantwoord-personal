;(function () {
  var PACKAGES = [
    {
      title: 'BASIC',
      price: 'From $499',
      features: [
        '1 short-form video edit',
        'Basic color & sound polish',
        '2 revision rounds',
        '1080p delivery',
      ],
    },
    {
      title: 'STANDARD',
      price: 'From $1,200',
      features: [
        'Up to 3 videos or 1 long-form edit',
        'Motion graphics package',
        'Unlimited revisions in scope',
        'Platform-ready exports',
      ],
    },
    {
      title: 'PREMIUM',
      price: 'From $3,500',
      features: [
        'Full campaign / demo reel',
        '2D/3D animation support',
        'VFX & advanced grade',
        'Priority production lane',
      ],
    },
  ]

  var COLUMN_SELECTORS = [
    '[data-framer-name="column 1"]',
    '[data-framer-name="column 2"]',
    '[data-framer-name="column 3"]',
  ]

  var ORANGE = 'rgb(255, 94, 0)'

  function hideExtraCards(root) {
    // Secondary cards (Middle East / Oceania) — not needed for 3 packages
    root.querySelectorAll('.framer-imqos4, .framer-n3x5ot').forEach(function (el) {
      el.style.setProperty('display', 'none', 'important')
      el.setAttribute('aria-hidden', 'true')
      el.setAttribute('data-las-package-hidden', '1')
    })
  }

  function buildPackageBlock(pkg) {
    var wrap = document.createElement('div')
    wrap.setAttribute('data-las-package-body', '1')
    wrap.style.cssText =
      'display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;padding:8px 12px 18px;box-sizing:border-box;text-align:center;'

    var price = document.createElement('p')
    price.textContent = pkg.price
    price.style.cssText =
      'margin:0;color:' +
      ORANGE +
      ';font-family:"Conduit ITC Pro Regular","Conduit Std Regular",Arial,sans-serif;font-size:18px;letter-spacing:0.08em;text-transform:uppercase;font-weight:700;'
    wrap.appendChild(price)

    var list = document.createElement('ul')
    list.style.cssText =
      'margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;width:100%;max-width:240px;'

    pkg.features.forEach(function (feature) {
      var li = document.createElement('li')
      li.textContent = feature
      li.style.cssText =
        'margin:0;color:' +
        ORANGE +
        ';font-family:"Conduit ITC Pro Regular","Conduit Std Regular",Arial,sans-serif;font-size:15px;line-height:1.35;letter-spacing:0.02em;'
      list.appendChild(li)
    })
    wrap.appendChild(list)

    var cta = document.createElement('a')
    cta.href = '#las-contact'
    cta.textContent = 'Choose ' + pkg.title.charAt(0) + pkg.title.slice(1).toLowerCase()
    cta.style.cssText =
      'margin-top:8px;display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 16px;border:2px solid ' +
      ORANGE +
      ';color:' +
      ORANGE +
      ';text-decoration:none;font-family:"Arial Black","ArialBlackRegular Regular",Arial,sans-serif;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;'
    wrap.appendChild(cta)

    return wrap
  }

  function fillCard(card, pkg) {
    if (!card || !pkg) return
    if (card.getAttribute('data-las-package') === '1') {
      // Keep title in sync if Framer rehydrated text
      var h2Existing = card.querySelector('[data-framer-name="content"] h2.framer-text')
      if (h2Existing && h2Existing.textContent.trim() !== pkg.title) {
        h2Existing.textContent = pkg.title
      }
      return
    }

    var content = card.querySelector('[data-framer-name="content"]')
    if (!content) return

    var title = content.querySelector('h2.framer-text')
    if (title) title.textContent = pkg.title

    // Hide original festival/country accordion blocks
    Array.prototype.forEach.call(content.children, function (child, index) {
      if (index === 0) return // keep title richtext
      child.style.setProperty('display', 'none', 'important')
      child.setAttribute('data-las-package-old', '1')
    })

    // Remove previous inject if any
    content.querySelectorAll('[data-las-package-body]').forEach(function (el) {
      el.remove()
    })

    content.appendChild(buildPackageBlock(pkg))
    card.setAttribute('data-las-package', '1')
  }

  function rewriteInstructions(root) {
    var replacements = [
      { from: /CLICK ON A FESTIVAL BELOW/i, to: 'CHOOSE A PACKAGE BELOW' },
      { from: /CLICK TO COPY THE ADDRESS/i, to: 'COMPARE WHAT FITS YOUR PROJECT' },
      { from: /PASTE IT INTO GOOGLE MAPS/i, to: 'REQUEST A FREE QUOTE' },
      { from: /FESTIVAL/gi, to: 'PACKAGE' },
    ]

    root.querySelectorAll('.framer-3ch6x7-container, .framer-1lk7qh5-container, .framer-14fxkam').forEach(
      function (box) {
        box.querySelectorAll('div, span, p').forEach(function (node) {
          if (!node.childElementCount && node.textContent) {
            var text = node.textContent
            var next = text
            replacements.forEach(function (rule) {
              next = next.replace(rule.from, rule.to)
            })
            if (next !== text) node.textContent = next
          }
        })
      }
    )
  }

  function applyPackages() {
    var roots = document.querySelectorAll(
      '#tour.framer-3emum9, .framer-3emum9[data-framer-name="tour"]'
    )
    if (!roots.length) return false

    roots.forEach(function (root) {
      hideExtraCards(root)
      rewriteInstructions(root)

      COLUMN_SELECTORS.forEach(function (selector, index) {
        var columns = root.querySelectorAll(selector)
        columns.forEach(function (column) {
          var cards = column.querySelectorAll('[data-framer-name="card screen"]')
          // First visible primary card only
          var primary = null
          cards.forEach(function (card) {
            if (card.classList.contains('framer-imqos4') || card.classList.contains('framer-n3x5ot')) {
              return
            }
            if (!primary) primary = card
          })
          if (!primary && cards[0]) primary = cards[0]
          fillCard(primary, PACKAGES[index])
        })
      })
    })

    return true
  }

  function boot() {
    applyPackages()

    var tries = 0
    var timer = setInterval(function () {
      tries++
      applyPackages()
      if (tries >= 16) clearInterval(timer)
    }, 400)

    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function () {
        applyPackages()
      })
      document
        .querySelectorAll('#tour.framer-3emum9, .framer-3emum9[data-framer-name="tour"]')
        .forEach(function (root) {
          obs.observe(root, { childList: true, subtree: true })
        })
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
