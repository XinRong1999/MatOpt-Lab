class AutoSaveController {
  constructor(saveCallback, statusCallback) {
    this.saveCallback = saveCallback;
    this.statusCallback = statusCallback;
    this.timer = null;
    this.delay = 550;
  }

  setStatus(status) {
    this.statusCallback(status);
  }

  markDirty(project) {
    if (!project) return;
    clearTimeout(this.timer);
    this.setStatus("Unsaved changes");
    this.timer = setTimeout(() => {
      this.flush(project);
    }, this.delay);
  }

  async flush(project) {
    if (!project) return;
    clearTimeout(this.timer);
    this.timer = null;
    this.setStatus("Saving...");
    try {
      await this.saveCallback(project);
      this.setStatus("Saved");
    } catch (error) {
      console.error(error);
      this.setStatus("Save failed");
    }
  }
}
