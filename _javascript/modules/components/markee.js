import { createMarkee, createMarkeeSign } from '@markee_team/sdk';

const PLACEMENT = {
  kind: 'board',
  chainId: 8453,
  address: '0x982bd4757cEE92EdA2156F242aED22eeA50f429c'
};

const MODERATION = {
  version: 1,
  rules: {
    profanity: true,
    links: false,
    addresses: false,
    ens: false
  }
};

const SITE_URL = 'https://zanti-eth.github.io/';
const FONT_FAMILY = "'Source Sans Pro', 'Microsoft Yahei', sans-serif";

const LIGHT_COLORS = {
  background: '#ffffff',
  surface: '#f6f8fa',
  text: '#34343c',
  muted: '#757575',
  border: '#e9ecef',
  inputBackground: '#ffffff',
  inputText: '#34343c',
  primary: '#0056b2',
  primaryText: '#ffffff',
  accent: '#e1f5fe',
  accentText: '#0056b2',
  accentSurface: '#f6f8fa',
  accentSurfaceText: '#34343c',
  accentBorder: '#dee2e6',
  selected: '#e1f5fe',
  selectedText: '#0550ae',
  info: '#e1f5fe',
  infoText: '#0070cb',
  error: '#f8d7da',
  errorText: '#df3c30',
  warning: '#fff3cd',
  warningText: '#996500',
  warningBorder: '#ef9c03',
  success: '#d4f8da',
  successText: '#027a02',
  link: '#0056b2',
  focusRing: '#07a8f7',
  overlay: 'rgba(193, 195, 197, 0.55)'
};

const DARK_COLORS = {
  background: '#1b1b1e',
  surface: '#1e1e1e',
  text: '#afb0b1',
  muted: '#868686',
  border: '#2e2f31',
  inputBackground: '#242424',
  inputText: '#cccccc',
  primary: '#8ab4f8',
  primaryText: '#1b1b1e',
  accent: '#073b68',
  accentText: '#8ab4f8',
  accentSurface: '#252526',
  accentSurfaceText: '#cccccc',
  accentBorder: '#3b4f58',
  selected: '#2b383e',
  selectedText: '#8ab4f8',
  info: '#073b68',
  infoText: '#8ab4f8',
  error: '#561c08',
  errorText: '#f28b82',
  warning: '#5a4503',
  warningText: '#ffd580',
  warningBorder: '#ffa500',
  success: '#163c24',
  successText: '#6ee787',
  link: '#8ab4f8',
  focusRing: '#8ab4f8',
  overlay: 'rgba(0, 0, 0, 0.68)'
};

function getThemeMode() {
  if (typeof Theme !== 'undefined' && Theme.visualState) {
    return Theme.visualState === 'dark' ? 'dark' : 'light';
  }
  const attr = document.documentElement.getAttribute('data-mode');
  if (attr === 'dark' || attr === 'light') {
    return attr;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function buildMarkeeTheme() {
  const mode = getThemeMode();
  return {
    mode,
    fontFamily: FONT_FAMILY,
    radius: 10,
    cardRadius: 10,
    controlRadius: 6,
    colors: mode === 'dark' ? DARK_COLORS : LIGHT_COLORS
  };
}

export function initMarkee() {
  const container = document.getElementById('markee-sign-root');
  if (!container) {
    return;
  }

  let sign = null;

  const markee = createMarkee({
    moderation: MODERATION,
    siteUrl: SITE_URL,
    theme: buildMarkeeTheme(),
    onEvent: (event) => {
      if (event.type === 'confirmed' && sign) {
        sign.refresh();
      }
    }
  });

  sign = createMarkeeSign(container, {
    placement: PLACEMENT,
    moderation: MODERATION,
    theme: buildMarkeeTheme(),
    onOpen: () => {
      markee.open({ placement: PLACEMENT });
    }
  });

  const syncTheme = () => {
    const nextTheme = buildMarkeeTheme();
    sign.setTheme(nextTheme);
    markee.setTheme(nextTheme);
  };

  window.addEventListener('message', (event) => {
    if (event.data && event.data.id === 'theme-mode') {
      syncTheme();
    }
  });

  const observer = new MutationObserver(() => {
    syncTheme();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode']
  });

  window.addEventListener(
    'pagehide',
    () => {
      observer.disconnect();
      sign.destroy();
      if (typeof markee.destroy === 'function') {
        markee.destroy();
      } else {
        markee.close();
      }
    },
    { once: true }
  );
}
