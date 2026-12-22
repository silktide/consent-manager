# Silktide Consent Manager v2.0

A free, lightweight and customizable consent manager for websites, designed to help you comply with GDPR and other privacy regulations.

[Learn more](https://silktide.com/consent-manager/) or [Configure it with our wizard](https://silktide.com/consent-manager/install/)

## Features

- **Customizable Design**: Easily customize the appearance to match your website's design
- **Multiple Positioning Options**: Choose from different positions for the prompt and icon
- **Granular Consent Control**: Allow users to accept or reject different types of consent (essential, analytics, marketing, etc.)
- **Automatic Script Injection**: Automatically load third-party scripts when consent is granted
- **Analytics Integration**: Built-in support for Google Tag Manager and Silktide Analytics
- **Event Callbacks**: Trigger custom JavaScript functions when users accept or reject consent
- **Accessibility**: Fully accessible with keyboard navigation, focus traps, and ARIA labels

## Installation

To use the Silktide Consent Manager, include the following files in your project:

1. **JavaScript File**: `silktide-consent-manager.js`
2. **CSS File**: `silktide-consent-manager.css`

You can either download these files and host them yourself, or use a CDN.

### Basic Example

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website</title>
  <link rel="stylesheet" href="path/to/silktide-consent-manager.css">
</head>
<body>
  <script src="path/to/silktide-consent-manager.js"></script>
  <script>
    // Initialize the consent manager
    window.silktideConsentManager.init({
      consentTypes: [
        {
          id: 'essential',
          label: 'Essential',
          description: 'These are necessary for the website to function and cannot be switched off.',
          required: true,
        },
        {
          id: 'analytics',
          label: 'Analytics',
          description: 'These help us understand how visitors interact with the website.',
          defaultValue: true,
          gtag: 'analytics_storage', // Automatic Google Tag Manager / Silktide Analytics integration
        },
        {
          id: 'marketing',
          label: 'Marketing',
          description: 'These are used to deliver personalized advertisements.',
          defaultValue: false,
          gtag: ['ad_storage', 'ad_user_data', 'ad_personalization'],
          onAccept: function() {
            console.log('Marketing accepted');
          },
          onReject: function() {
            console.log('Marketing rejected');
          },
        },
      ],
    });
  </script>
</body>
</html>
```

## Configuration Options

### Core Configuration

#### `consentTypes` (required)

An array of consent type objects. Each object may include:

- `id` (string, required): Unique identifier for the consent type
- `label` (string, required): Display name shown to users
- `description` (string, required): Description shown in the preferences modal
- `required` (boolean): Whether this consent is essential and cannot be rejected (default: false)
- `defaultValue` (boolean): Default state when user hasn't made a choice (default: false)
- `gtag` (string or array): Google Tag Manager consent parameter(s) to update automatically
- `scripts` (array): Scripts to inject when consent is granted (see Script Injection below)
- `onAccept` (function): Callback triggered when consent is granted
- `onReject` (function): Callback triggered when consent is rejected

#### `eventName`

If you're using Google Tag Manager, the consent manager fires a custom event to the dataLayer whenever consent changes. By default, this event is called `stcm_consent_update`, but you can override it:

```javascript
eventName: 'my_custom_consent_event'
```

If you're not using Google Tag Manager, you can ignore this option.

#### `text`

Customize all text displayed to users:

```javascript
text: {
  prompt: {
    accessibleLabel: 'Cookie consent', // Read out by screen readers as the name of the banner
    description: '<p>We use cookies to enhance your experience.</p>',
    acceptAllButtonText: 'Accept all',
    acceptAllButtonAccessibleLabel: 'Accept all cookies',
    rejectNonEssentialButtonText: 'Reject non-essential',
    rejectNonEssentialButtonAccessibleLabel: 'Reject all non-essential cookies',
    preferencesButtonText: 'Preferences',
    preferencesButtonAccessibleLabel: 'Manage cookie preferences',
  },
  preferences: {
    title: 'Customize your preferences',
    description: '<p>Choose which cookies you want to accept.</p>',
    saveButtonText: 'Save and close',
    saveButtonAccessibleLabel: 'Save your cookie preferences',
    creditLinkText: 'Get this consent manager for free',
    creditLinkAccessibleLabel: 'Visit Silktide Consent Manager',
  },
}
```

#### `prompt`

Configure the initial consent prompt:

```javascript
prompt: {
  position: 'bottomRight' // Options: 'center', 'bottomLeft', 'bottomCenter', 'bottomRight'
}
```

#### `icon`

Configure the cookie icon that appears after initial consent:

```javascript
icon: {
  position: 'bottomLeft' // Options: 'bottomLeft', 'bottomRight'
}
```

#### `backdrop`

Configure the backdrop shown behind the prompt/modal:

```javascript
backdrop: {
  show: true // Show a backdrop behind the consent prompt (default: false)
}
```

With a backdrop, the consent prompt is a modal dialog: the rest of the page is `inert` (it can't be clicked, focused or read by assistive technology) until the visitor makes a choice. Without one, the page behind the prompt can still be clicked and scrolled. The preferences modal is always a modal dialog.

#### Other Options

- `autoShow` (boolean): Whether to automatically show the prompt on first visit (default: true)
- `namespace` (string): Namespace for localStorage keys to support multiple consent managers on one domain
- `debug` (boolean): Enable console logging for GTM events and consent updates (default: false)
- `onAcceptAll` (function): Callback when user accepts all consent types
- `onRejectAll` (function): Callback when user rejects all non-essential consent types
- `onPromptOpen` (function): Callback when consent prompt is shown
- `onPromptClose` (function): Callback when consent prompt is closed
- `onPreferencesOpen` (function): Callback when preferences modal is opened
- `onPreferencesClose` (function): Callback when preferences modal is closed
- `onBackdropOpen` (function): Callback when backdrop is shown
- `onBackdropClose` (function): Callback when backdrop is hidden

## Script Injection

Automatically load third-party scripts when consent is granted:

```javascript
{
  id: 'analytics',
  label: 'Analytics',
  description: 'Google Analytics tracking',
  scripts: [
    {
      url: 'https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID',
      load: 'async', // Options: 'async', 'defer', or omit for default
      type: 'text/javascript',
      crossorigin: 'anonymous',
      integrity: 'sha384-...' // Optional SRI hash
    }
  ],
  onAccept: function() {
    // Initialize analytics
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_MEASUREMENT_ID');
  }
}
```

Scripts will only be injected once when consent is granted. If consent is later revoked, the page will automatically reload to remove the scripts.

## Google Tag Manager Integration

The consent manager automatically integrates with Google Tag Manager in two ways:

### 1. Consent Mode Updates

When consent changes, the manager automatically calls `gtag('consent', 'update', {...})`:

```javascript
{
  id: 'analytics',
  label: 'Analytics',
  description: 'Analytics tracking',
  gtag: 'analytics_storage', // Single parameter
},
{
  id: 'marketing',
  label: 'Marketing',
  description: 'Advertising and marketing',
  gtag: ['ad_storage', 'ad_user_data', 'ad_personalization'], // Multiple parameters
}
```

### 2. Custom Event for Tag Triggers

The consent manager fires a single custom event to GTM's dataLayer whenever consent changes:

```javascript
window.dataLayer.push({ 'event': 'stcm_consent_update' });
```

This event fires when:
- User accepts or rejects consent from the innitial prompt
- User changes and saves preferences in the modal
- Page loads with existing granted consents

**Setting up GTM tags:**

1. In Google Tag Manager, create a Custom Event trigger
2. Set event name to `stcm_consent_update` (or your custom `eventName`)
3. Configure your tags (GA4, Google Ads, etc.) to fire on this trigger

You can customize the event name:

```javascript
window.silktideConsentManager.init({
  eventName: 'my_custom_consent_event',
  consentTypes: [/* ... */]
});
```

## API Methods

### `init(config)`

Initialize the consent manager with a configuration object:

```javascript
window.silktideConsentManager.init({
  consentTypes: [/* ... */],
  // ... other options
});
```

### `update(partialConfig)`

Update the configuration by merging with existing config:

```javascript
window.silktideConsentManager.update({
  text: {
    prompt: {
      description: '<p>New description</p>'
    }
  }
});
```

### `resetConsent()`

Clear all consent choices and show the prompt again:

```javascript
window.silktideConsentManager.resetConsent();
```

### `getInstance()`

Get the current consent manager instance for advanced usage:

```javascript
const manager = window.silktideConsentManager.getInstance();

// Access consent choices
const analyticsConsent = manager.getConsentChoice('analytics'); // true, false, or null

// Get all accepted consents
const accepted = manager.getAcceptedConsents(); // { essential: true, analytics: true, ... }
```

## Styling

The consent manager uses CSS variables for easy customization. Override these in your own stylesheet:

```css
#stcm-wrapper {
  --fontFamily: 'Your Font', sans-serif;
  --primaryColor: #533BE2;
  --backgroundColor: #FFFFFF;
  --textColor: #253B48;
  --boxShadow: -5px 5px 10px 0px #00000012, 0px 0px 50px 0px #0000001a;
  --backdropBackgroundColor: #00000077;
  --backdropBackgroundBlur: 5px;
  --iconColor: #533BE2;
  --iconBackgroundColor: #FFFFFF;
}
```

All CSS classes and IDs use the `stcm-` prefix to avoid conflicts with your site's styles.

## License

This project is licensed under the [MIT License](./LICENSE).

## Contributing

Contributions are welcome! If you have suggestions, bug reports, or feature requests, please open an issue or submit a pull request.

Created with love by Silktide.
