// Set to the verified GA4 web stream measurement ID (G-...). Leave empty until approved.
window.HOLICON_GA4_ID = '';

// Shared site bootstrapping: independent of analytics consent. All assets are first-party.
(() => { const style=document.createElement('link');style.rel='stylesheet';style.href='/assets/site-extras.css?v=3';document.head.append(style);const config=document.createElement('script');config.src='/assets/site-settings.js?v=3';config.onload=()=>{const script=document.createElement('script');script.src='/assets/site-extras.js?v=3';document.head.append(script);};document.head.append(config);})();
