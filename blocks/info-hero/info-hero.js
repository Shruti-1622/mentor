
const heroData = {
  eyebrow: 'My Learning',
  title: 'Cohort Configure and Manage Adobe Experience Platform',
  badge: 'In Progress',
  description: 'Join a four-week cohort experience focused on building practical skills in Adobe Journey Optimizer. Learn through live sessions, guided labs, and peer collaboration as you progress from core concepts to creating and activating personalised, cross-channel customer journeys.',
  image: 'image.png',
  meta: [
    { icon: '/icons/cohort.svg', label: 'Cohort' },
    { icon: '/icons/people.svg', label: 'Professional' },
    { label: '4 weeks' },
  ],
};

export default function decorate(block) {
  block.textContent = '';

  const meta = heroData.meta.map(({ icon, label }) => `
    <li>
      ${icon ? `<span class="icon"><img src="${icon}" alt=""></span>` : ''}
      <span>${label}</span>
    </li>
  `).join('');

  block.innerHTML = `
    <div class="info-hero-bg"><img src="${heroData.image}" alt=""></div>

    <div class="info-hero-layout">
      <div class="info-hero-text">
        <div class="info-hero-eyebrow"><p>${heroData.eyebrow}</p></div>

        <div class="info-hero-headline">
          <div class="info-hero-title"><p>${heroData.title}</p></div>
          <div class="info-hero-badge"><p>${heroData.badge}</p></div>
        </div>

        <div class="info-hero-meta"><ul>${meta}</ul></div>

        <div class="info-hero-description"><p>${heroData.description}</p></div>
      </div>
    </div>
  `;
}
