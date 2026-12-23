// place files you want to import through the `#lib` alias in this folder.
export function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}


export function isSafeReturnUrl(value: string | null): value is string {
	return !!value &&
		value.startsWith('/') &&
		!value.startsWith('//') &&
		!value.includes('\\');
}


export type DeviceInfo = {
  type: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  name: string;
  os: string;
  browser: string;
};

export function parseUserAgent(ua?: string | null): DeviceInfo {
  if (!ua) {
    return {
      type: 'unknown',
      name: 'Unknown device',
      os: 'Unknown OS',
      browser: 'Unknown browser'
    };
  }

  // Browser detection: order matters!
  let browser = 'Unknown browser';

  const browsers = [
    ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
    ['Opera', /OPR\/([\d.]+)/],
    ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
    ['Safari', /Version\/([\d.]+).*Safari/]
  ] as const;

  for (const [name, regex] of browsers) {
    const match = ua.match(regex);
    if (match) {
      browser = `${name} ${match[1]}`;
      break;
    }
  }

  // OS detection
  let os = 'Unknown OS';

  if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
  else if (/Windows NT 6\.3/.test(ua)) os = 'Windows 8.1';
  else if (/Windows NT 6\.1/.test(ua)) os = 'Windows 7';
  else if (/Android/.test(ua)) {
    os = `Android ${ua.match(/Android ([\d.]+)/)?.[1] ?? ''}`.trim();
  }
  else if (/iPhone|iPad|iPod/.test(ua)) {
    os = `iOS ${ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, '.') ?? ''}`.trim();
  }
  else if (/Mac OS X/.test(ua)) {
    os = `macOS ${ua.match(/Mac OS X ([\d_]+)/)?.[1]?.replace(/_/g, '.') ?? ''}`.trim();
  }
  else if (/Linux/.test(ua)) os = 'Linux';

  // Device detection
  let type: DeviceInfo['type'] = 'unknown';
  let name = 'Unknown device';

  if (/iPad|Tablet/.test(ua)) {
    type = 'tablet';
    name = /iPad/.test(ua) ? 'iPad' : 'Tablet';
  }
  else if (/iPhone|iPod|Android.*Mobile|Mobile/.test(ua)) {
    type = 'mobile';
    name = /iPhone/.test(ua) ? 'iPhone' :
      /iPod/.test(ua) ? 'iPod' :
      /Android/.test(ua) ? 'Android Phone' : 'Mobile Device';
  }
  else if (/Windows|Macintosh|Linux|X11/.test(ua)) {
    type = 'desktop';
    name = 'Desktop';
  }

  return { type, name, os, browser };
}

