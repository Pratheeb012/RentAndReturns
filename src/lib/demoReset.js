import { resetUsersSeed } from './usersStore.js';
import { resetProductsSeed } from './productsStore.js';
import { resetRequestsSeed } from './requestsStore.js';
import { resetNotificationsSeed } from './notificationsStore.js';

/**
 * Explicitly resets all marketplace demonstration data back to initial seeds.
 * Should only be called after user confirmation.
 */
export function resetAllDemoMarketplaceData() {
  resetUsersSeed();
  resetProductsSeed();
  resetRequestsSeed();
  resetNotificationsSeed();
}

