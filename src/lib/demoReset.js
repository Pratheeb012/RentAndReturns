import { resetUsersSeed } from './usersStore';
import { resetProductsSeed } from './productsStore';
import { resetRequestsSeed } from './requestsStore';
import { resetNotificationsSeed } from './notificationsStore';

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

