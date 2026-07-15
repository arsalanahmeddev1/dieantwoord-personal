;(function () {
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

  function boot() {
    reveal()
    wireForm()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
