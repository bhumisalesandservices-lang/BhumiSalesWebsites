const menu = document.querySelector('.menu-toggle'); const nav = document.querySelector('#primary-nav');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); nav.classList.toggle('open', !open); });
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }));
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 }); document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelector('#quote-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = form.querySelector('.form-status');
  if (!form.checkValidity()) { form.reportValidity(); status.textContent = 'Please complete the required fields.'; return; }
  const data = new FormData(form);
  const lines = [
    `Name: ${data.get('name')}`,
    `Phone: ${data.get('phone')}`,
    `Email: ${data.get('email') || 'Not provided'}`,
    `City / area: ${data.get('city')}`,
    `Monthly electricity bill: ${data.get('bill')}`,
    `Additional details: ${data.get('message') || 'None'}`
  ];
  const subject = encodeURIComponent(`Solar quotation request from ${data.get('name')}`);
  const body = encodeURIComponent(lines.join('\n'));
  status.textContent = 'Your email app is opening. Please press Send there to complete your request.';
  window.location.href = `mailto:bhumisalesandservices@gmail.com?subject=${subject}&body=${body}`;
});

const testimonialTrack = document.querySelector('#testimonial-track');
const testimonialCard = testimonialTrack.querySelector('.testimonial-card');
const scrollTestimonials = direction => testimonialTrack.scrollBy({
  left: direction * (testimonialCard.getBoundingClientRect().width + 16),
  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
});
document.querySelector('#testimonials-prev').addEventListener('click', () => scrollTestimonials(-1));
document.querySelector('#testimonials-next').addEventListener('click', () => scrollTestimonials(1));
