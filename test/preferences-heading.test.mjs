import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../silktide-consent-manager.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../silktide-consent-manager.css', import.meta.url), 'utf8');
const context = vm.createContext({ window: {} });
vm.runInContext(source, context);
const SilktideConsentManager = vm.runInContext('SilktideConsentManager', context);

test('preferences modal does not render its title as an h1', () => {
  const instance = Object.create(SilktideConsentManager.prototype);
  instance.config = {
    consentTypes: [],
    text: { preferences: { title: 'Cookie preferences' } },
  };
  instance.getAcceptedConsents = () => ({});
  instance.hasConsented = () => false;

  const html = instance.getModalContent();

  assert.doesNotMatch(html, /<h1\b/i);
  assert.match(html, /<h2 id="stcm-modal-title">Cookie preferences<\/h2>/);
  assert.match(css, /#stcm-modal h2\s*\{/);
});
