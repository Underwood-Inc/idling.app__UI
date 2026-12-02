import { expect, test } from 'vitest';
import {
  resolveRadioPlayerAccountMenuPosition,
  type RadioPlayerAccountMenuRect,
  type RadioPlayerAccountMenuViewport,
} from './radioPlayerAccountMenuPosition';

const viewport: RadioPlayerAccountMenuViewport = { width: 1280, height: 800 };

const trigger: RadioPlayerAccountMenuRect = {
  top: 720,
  left: 1180,
  width: 28,
  height: 28,
  right: 1208,
  bottom: 748,
};

test('when the dock account trigger has room above, the menu aligns to its top-right corner', () => {
  const panel: RadioPlayerAccountMenuRect = {
    top: 0,
    left: 0,
    width: 200,
    height: 260,
    right: 200,
    bottom: 260,
  };

  const result = resolveRadioPlayerAccountMenuPosition({ trigger, panel, viewport });

  expect(result.placement).toBe('above');
  expect(result.top).toBe(trigger.top - panel.height - 7);
  expect(result.left).toBe(trigger.right - panel.width);
});

test('when the menu would clip the top edge, it opens below the trigger', () => {
  const lowTrigger: RadioPlayerAccountMenuRect = {
    top: 40,
    left: 1180,
    width: 28,
    height: 28,
    right: 1208,
    bottom: 68,
  };
  const panel: RadioPlayerAccountMenuRect = {
    top: 0,
    left: 0,
    width: 200,
    height: 260,
    right: 200,
    bottom: 260,
  };

  const result = resolveRadioPlayerAccountMenuPosition({
    trigger: lowTrigger,
    panel,
    viewport,
  });

  expect(result.placement).toBe('below');
  expect(result.top).toBe(lowTrigger.bottom + 7);
});

test('when right alignment would overflow the viewport, the menu shifts inward', () => {
  const edgeTrigger: RadioPlayerAccountMenuRect = {
    top: 720,
    left: 1260,
    width: 28,
    height: 28,
    right: 1288,
    bottom: 748,
  };
  const panel: RadioPlayerAccountMenuRect = {
    top: 0,
    left: 0,
    width: 200,
    height: 120,
    right: 200,
    bottom: 120,
  };

  const result = resolveRadioPlayerAccountMenuPosition({
    trigger: edgeTrigger,
    panel,
    viewport,
    margin: 16,
  });

  expect(result.left).toBe(viewport.width - panel.width - 16);
});