// Khalida — home page tweaks panel
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroVariant": "centered",
  "heroHeadline": "Your next home is waiting.",
  "heroEyebrow": "Real estate in Zimbabwe · Since 2016",
  "primaryColor": "#c81040",
  "showRecentSection": true
}/*EDITMODE-END*/;

function HomeTweaks() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Apply tweaks to the page
  React.useEffect(() => {
    const hero = document.getElementById('hero');
    if (hero) hero.setAttribute('data-variant', t.heroVariant);
    const h1 = document.querySelector('#hero h1');
    if (h1) {
      // Last word styled with the em accent
      const text = t.heroHeadline.trim().replace(/\.$/, '');
      const words = text.split(' ');
      const last = words.pop();
      h1.innerHTML = words.join(' ') + ' <em>' + last + '</em>.';
    }
    const eb = document.querySelector('#hero .hero-eyebrow');
    if (eb) eb.textContent = t.heroEyebrow;
    document.documentElement.style.setProperty('--color-primary', t.primaryColor);
    const recent = document.querySelector('.section:has(#recent-grid)') || document.getElementById('recent-grid')?.closest('.section');
    if (recent) recent.style.display = t.showRecentSection ? '' : 'none';
  }, [t]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Hero layout">
        <TweakRadio
          label="Variant"
          value={t.heroVariant}
          options={[
            { value: 'centered', label: 'Centered' },
            { value: 'left', label: 'Left' },
            { value: 'split', label: 'Split' },
          ]}
          onChange={(v) => setTweak('heroVariant', v)}
        />
      </TweakSection>

      <TweakSection label="Copy">
        <TweakText
          label="Eyebrow"
          value={t.heroEyebrow}
          onChange={(v) => setTweak('heroEyebrow', v)}
        />
        <TweakText
          label="Headline"
          value={t.heroHeadline}
          onChange={(v) => setTweak('heroHeadline', v)}
        />
      </TweakSection>

      <TweakSection label="Brand">
        <TweakColor
          label="Accent"
          value={t.primaryColor}
          options={['#c81040', '#0c2c52', '#1f8a5b', '#b35900']}
          onChange={(v) => setTweak('primaryColor', v)}
        />
      </TweakSection>

      <TweakSection label="Sections">
        <TweakToggle
          label="Show recent listings"
          value={t.showRecentSection}
          onChange={(v) => setTweak('showRecentSection', v)}
        />
      </TweakSection>
    </TweaksPanel>
  );
}

const _khrTweaksRoot = ReactDOM.createRoot(document.getElementById('tweaks-host'));
_khrTweaksRoot.render(<HomeTweaks />);
