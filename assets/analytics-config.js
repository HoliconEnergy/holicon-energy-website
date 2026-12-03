// Set to the verified GA4 web stream measurement ID (G-...). Leave empty until approved.
window.HOLICON_GA4_ID = '';

// Shared site bootstrapping: independent of analytics consent. All assets are first-party.
(() => {const style=document.createElement('link');style.rel='stylesheet';style.href='/assets/site-extras.css?v=5';document.head.append(style);const loadExtras=()=>{const script=document.createElement('script');script.src='/assets/site-extras.js?v=5';document.head.append(script);};if(window.HOLICON_SITE_SETTINGS){loadExtras();}else{const config=document.createElement('script');config.src='/assets/site-settings.js?v=5';config.onload=loadExtras;document.head.append(config);}})();
