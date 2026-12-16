// Simple SPA router
// navigate to route (either show a section or load a fallback hash)
function navigateTo(route) {
  // simple mapping: if an element with id exists, scroll to it and show
  const section = document.getElementById(route);
  if (section) {
    // show only that section and scroll there
    // Reveal the selected section and keep others hidden if needed.
    // Simple approach: scroll to the section with smooth behavior
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // optionally highlight active nav link
    document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('text-blue-400'));
    document.querySelectorAll(`.nav-link[data-route="${route}"]`).forEach(a => a.classList.add('text-blue-400'));
    return;
  }

  // fallback: hash change style
  window.location.hash = route;
}

// listen to custom events from menu
window.addEventListener('navigate', e => {
  const route = e.detail.route;
  navigateTo(route);
});

// attach router to nav links in top nav too
document.querySelectorAll('[data-route]').forEach(a => {
  a.addEventListener('click', (e) => {
    const route = a.getAttribute('data-route');
    // if top nav clicked we want to close menu if open (menu module handles its own close)
    navigateTo(route);
    e.preventDefault();
  });
});

// hide/show navbar on scroll (small behavior)
let lastScroll = 0;
const nav = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  const y = window.pageYOffset;
  nav.style.transform = (y > lastScroll && y > 100) ? 'translateY(-100%)' : 'translateY(0)';
  lastScroll = y;
});

