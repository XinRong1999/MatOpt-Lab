
class ProjectManager {
  constructor() {
    this.projects = [];
    this.currentProject = null;
  }

  async refresh() {
    this.projects = await getAllProjects();
    return this.projects;
  }

  async createProject({ name, language }) {
    const project = createEmptyProject(normalizeName(name), { language });
    await saveProject(project);
    this.currentProject = project;
    await this.refresh();
    return project;
  }

  async createExample({ name, note, language }) {
    const project = createExampleProject(normalizeName(name), { note, language });
    await saveProject(project);
    this.currentProject = project;
    await this.refresh();
    return project;
  }

  async openProject(projectId) {
    const project = await getProject(projectId);
    if (!project) throw new Error("Project was not found.");
    this.currentProject = project;
    return project;
  }

  async getProject(projectId) {
    return getProject(projectId);
  }

  async saveCurrent(project) {
    if (!project) return;
    await saveProject(clone(project));
    this.currentProject = project;
    await this.refresh();
  }

  async renameProject(projectId, name) {
    const project = await getProject(projectId);
    if (!project) throw new Error("Project was not found.");
    project.projectName = normalizeName(name);
    project.updatedAt = nowIso();
    await saveProject(project);
    if (this.currentProject?.projectId === projectId) {
      this.currentProject = project;
    }
    await this.refresh();
    return project;
  }

  async duplicateProject(projectId) {
    const source = await getProject(projectId);
    if (!source) throw new Error("Project was not found.");
    const timestamp = nowIso();
    const project = clone(source);
    project.projectId = createId("project");
    project.projectName = `${source.projectName} Copy`;
    project.createdAt = timestamp;
    project.updatedAt = timestamp;
    delete project.templateId;
    delete project.template;
    project.rows = (project.rows || []).map((row) => ({
      ...row,
      id: createId("row"),
      createdAt: timestamp,
      updatedAt: timestamp
    }));
    await saveProject(project);
    await this.refresh();
    return project;
  }

  async deleteProject(projectId) {
    await deleteProject(projectId);
    if (this.currentProject?.projectId === projectId) {
      this.currentProject = null;
    }
    await this.refresh();
  }

  findByName(name) {
    const normalized = normalizeName(name).toLowerCase();
    return this.projects.find((project) => project.projectName.toLowerCase() === normalized);
  }

  async importProject(project, options = {}) {
    const timestamp = nowIso();
    const normalized = normalizeProject(project, {
      projectId: options.mode === "overwrite" && options.targetProjectId ? options.targetProjectId : createId("project"),
      projectName: options.projectName || project.projectName,
      createdAt: options.mode === "overwrite" && options.createdAt ? options.createdAt : timestamp,
      updatedAt: timestamp
    });
    await saveProject(normalized);
    this.currentProject = normalized;
    await this.refresh();
    return normalized;
  }
}
