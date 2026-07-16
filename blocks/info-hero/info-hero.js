export default function decorate(block) {
  // 1. Authoring table se saari rows extract karein
  const rows = [...block.children];

  // Agar table load nahi hui toh execution yahi rok do
  if (rows.length === 0) return;

  // 2. Real Document Table se sara data dynamic extract karein
  const eyebrowText = rows[0]?.textContent?.trim() || '';
  const titleText = rows[1]?.textContent?.trim() || '';
  const badgeText = rows[2]?.textContent?.trim() || '';
  const descriptionText = rows[4]?.textContent?.trim() || '';
  
  // AEM Doc se directly true responsive picture structure uthana
  const authoredPicture = rows[5]?.querySelector('picture');

  // Block ke upar block container class lagana aur inner layout khali karna
  block.classList.add('dynamic-hero');
  block.textContent = '';

  // 3. Perfect Responsive Semantic Layout Rebuild
  block.innerHTML = `
    <div class="dynamic-hero-bg"></div>

    <div class="dynamic-hero-layout">
      <div class="dynamic-hero-text">
        <p class="dynamic-hero-eyebrow">${eyebrowText}</p>

        <h2 class="dynamic-hero-title">
          ${titleText}
          <span class="dynamic-hero-badge">${badgeText}</span>
        </h2>

        <ul class="dynamic-hero-meta">
          <li>
            <span class="hero-icon"><img src="/icons/cohort.svg" alt=""></span>
            <span>Cohort</span>
          </li>
          <li>
            <span class="hero-icon"><img src="/icons/people.svg" alt=""></span>
            <span>Professional</span>
          </li>
          <li>
            <span>4 Weeks</span>
          </li>
        </ul>

        <p class="dynamic-hero-description">${descriptionText}</p>
      </div>
    </div>
  `;

  // 4. Sabse Critical Step: Original responsive picture structure ko safely background frame mein push karna
  if (authoredPicture) {
    block.querySelector('.dynamic-hero-bg').append(authoredPicture.cloneNode(true));
  }
}