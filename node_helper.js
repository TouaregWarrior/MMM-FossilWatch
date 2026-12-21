const NodeHelper = require("node_helper");
const { createFossilStore } = require("./fossils_cache");

module.exports = NodeHelper.create({
  start() {
    this.store = createFossilStore();
  },

  async socketNotificationReceived(notification, payload) {
    if (notification !== "FW_FETCH" || !payload || typeof payload.id !== "string") return;
    try {
      this.sendSocketNotification("FW_RESULT", { id: payload.id, ...this.store.get(payload) });
      const refreshed = await this.store.refresh(payload);
      if (refreshed) {
        this.sendSocketNotification("FW_RESULT", { id: payload.id, ...refreshed });
      }
    } catch (error) {
      this.sendSocketNotification("FW_RESULT", { id: payload.id, error: error.message });
    }
  }
});
