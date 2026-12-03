import { LitElement, css, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { map } from 'lit/directives/map.js';
import { toast } from '@repo/ui-components';
import '@repo/ui-components';
import { PlatformRead, getCoresForPlatform, getDefaultEmulatorConfig } from '@repo/shared';

@customElement('app-settings-platforms')
export class AppSettingsPlatforms extends LitElement {
  static override styles = css`
    :host {
        display: block;
        max-width: 860px;
        margin: 0 auto;
        padding-bottom: var(--spacing-2xl, 40px);
    }

    .platforms-list {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-md);
    }
    .platform-card {
        background: var(--color-bg-secondary);
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius-lg);
        padding: var(--spacing-lg);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm);
    }
    .platform-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--spacing-sm);
        flex-wrap: wrap;
    }
    .platform-title {
        font-weight: var(--font-weight-bold);
        font-size: var(--font-size-lg);
        color: var(--color-accent-primary);
    }
    .emulation-section {
        margin-top: var(--spacing-sm);
        padding-top: var(--spacing-md);
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-md);
    }
    .emulation-toggle-label {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-sm);
        cursor: pointer;
        user-select: none;
        font-size: var(--font-size-sm);
        font-weight: 500;
        color: var(--color-text-primary);
    }
    .emulation-toggle-label.disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    .emulation-toggle-label input[type="checkbox"] {
        width: 16px;
        height: 16px;
        cursor: pointer;
        accent-color: var(--color-accent-primary, #f5c518);
    }
    .emulation-toggle-label input[type="checkbox"]:disabled {
        cursor: not-allowed;
    }
    .core-selector-group {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        flex-wrap: wrap;
    }
    .core-selector-group label {
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
    }
    .core-select {
        padding: 6px 10px;
        border: 1px solid var(--border-color);
        background: var(--color-bg-tertiary);
        color: var(--color-text-primary);
        border-radius: var(--border-radius-sm);
        font-size: var(--font-size-sm);
        min-width: 240px;
    }
    .core-select:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    .firmware-section {
        margin-top: var(--spacing-sm);
        padding-top: var(--spacing-md);
        border-top: 1px solid rgba(255, 255, 255, 0.05);
    }
    .firmware-list {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xs);
        margin-top: var(--spacing-sm);
    }
    .firmware-item-container {
        display: flex;
        flex-direction: column;
        background: var(--color-bg-tertiary);
        border-radius: var(--border-radius-sm);
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.1));
        overflow: hidden;
    }
    .firmware-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--spacing-sm) var(--spacing-md);
        font-family: monospace;
        font-size: var(--font-size-sm);
    }
    .firmware-child-files {
        border-top: 1px solid var(--border-color, rgba(255, 255, 255, 0.1));
        background: rgba(0, 0, 0, 0.15);
        padding: var(--spacing-xs) var(--spacing-md);
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-family: monospace;
        font-size: 0.8em;
    }
    .firmware-child-file {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--spacing-md);
        color: var(--color-text-secondary);
        padding: 2px 0;
    }
    .firmware-path {
        color: var(--color-text-secondary);
        font-size: 0.8em;
    }
    .drop-zone {
        border: 2px dashed var(--border-color, rgba(255, 255, 255, 0.2));
        border-radius: var(--border-radius-md);
        padding: var(--spacing-xl);
        text-align: center;
        cursor: pointer;
        transition: border-color 0.2s, background-color 0.2s;
        margin-bottom: var(--spacing-md);
        background: var(--color-bg-tertiary);
    }
    .drop-zone:hover, .drop-zone.dragover {
        border-color: var(--color-accent-primary, #f5c518);
        background: rgba(245, 197, 24, 0.05);
    }
    .selected-files-list {
        margin-top: var(--spacing-sm);
        max-height: 180px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xs);
    }
    .selected-file-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: var(--color-bg-secondary);
        padding: 4px 8px;
        border-radius: var(--border-radius-sm);
        font-size: 0.85em;
    }
    .actions {
        margin-top: var(--spacing-2xl);
    }
    .panel-card {
        background: var(--color-bg-secondary, #18181f);
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.08));
        border-radius: var(--border-radius-lg, 12px);
        padding: var(--spacing-xl, 24px);
        margin-bottom: var(--spacing-xl, 24px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    }
    .card-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: var(--spacing-lg, 18px);
        padding-bottom: var(--spacing-md, 14px);
        border-bottom: 1px solid var(--border-color, rgba(255, 255, 255, 0.06));
    }
    .card-icon {
        font-size: 1.3rem;
    }
    .card-title {
        font-size: 1.15rem;
        font-weight: 600;
        color: var(--color-text-primary, #fff);
        margin: 0;
    }
    .form-group {
        margin-bottom: var(--spacing-lg, 20px);
    }
    .form-group label {
        display: block;
        margin-bottom: 8px;
        font-weight: 600;
        font-size: 0.9rem;
        color: var(--color-text-primary, #ddd);
    }
    .input-row {
        display: flex;
        gap: var(--spacing-sm, 8px);
        align-items: stretch;
    }
    .dir-input {
        flex: 1;
        padding: 10px 14px;
        background: var(--color-bg-tertiary, #111116);
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.1));
        border-radius: var(--border-radius-sm, 6px);
        color: var(--color-text-primary, #fff);
        font-size: 0.95rem;
        font-family: monospace;
    }
    .dir-input:focus {
        outline: none;
        border-color: var(--color-accent-primary, #f5c518);
        box-shadow: 0 0 0 2px rgba(245, 197, 24, 0.2);
    }
    .browse-btn {
        background: var(--color-bg-tertiary, #262630);
        color: var(--color-text-primary, #fff);
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.14));
        border-radius: var(--border-radius-sm, 6px);
        padding: 0 16px;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        transition: all 0.15s ease;
    }
    .browse-btn:hover {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.3);
    }
    .help-text {
        font-size: 0.85rem;
        color: var(--color-text-secondary, #999);
        margin-top: 8px;
        line-height: 1.45;
    }
  `;

  @state() platforms: PlatformRead[] = [];
  get systems() { return this.platforms; }
  set systems(val: PlatformRead[]) { this.platforms = this.sortPlatforms(val); }

  @state() unmappedFiles: Array<{ id: string; path: string; filename: string; size: number }> = [];
  @state() loading: boolean = false;
  @state() biosDir: string = '';
  @state() savingBiosDir: boolean = false;
  @state() isBiosBrowserOpen: boolean = false;
  @state() activePlatformId: string | null = null;
  @state() isDialogOpen: boolean = false;
  
  @state() isAddPlatformDialogOpen: boolean = false;
  @state() newPlatformName: string = '';
  @state() newPlatformPath: string = '';
  @state() newPlatformEmulatable: boolean = false;
  @state() newPlatformCore: string = '';
  @state() newPlatformEmulatableTouched: boolean = false;

  @state() isUploadDialogOpen: boolean = false;
  @state() uploadPlatformId: string | null = null;
  @state() uploadPlatformName: string = '';
  @state() uploadCustomName: string = '';
  @state() uploadDescription: string = '';
  @state() selectedUploadFiles: File[] = [];
  @state() isUploading: boolean = false;
  @state() isDraggingOver: boolean = false;
  @state() expandedFirmwareIds: Set<string> = new Set();

  private sortPlatforms(list: PlatformRead[]): PlatformRead[] {
      return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }

  override connectedCallback() {
      super.connectedCallback();
      void this.fetchSettings();
      this.fetchPlatforms();
      this.fetchUnmapped();
      globalThis.addEventListener('platforms-updated', this.handlePlatformsUpdated);
      globalThis.addEventListener('systems-updated', this.handlePlatformsUpdated);
      globalThis.addEventListener('roms-updated', this.handlePlatformsUpdated);
  }

  override disconnectedCallback() {
      super.disconnectedCallback();
      globalThis.removeEventListener('platforms-updated', this.handlePlatformsUpdated);
      globalThis.removeEventListener('systems-updated', this.handlePlatformsUpdated);
      globalThis.removeEventListener('roms-updated', this.handlePlatformsUpdated);
  }

  handlePlatformsUpdated = () => {
      this.fetchPlatforms();
  };

  async updatePlatformEmulation(
      platform: PlatformRead,
      updates: { emulatable?: boolean; emulatorCore?: string | null }
  ) {
      try {
          const res = await fetch(`/api/platforms/${platform.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updates)
          });
          if (res.ok) {
              const updated = await res.json();
              this.platforms = this.sortPlatforms(
                  this.platforms.map(p => (p.id === platform.id ? { ...p, ...updated } : p))
              );
              toast(`Updated browser emulation for "${platform.name}"`, 'success');
              globalThis.dispatchEvent(new CustomEvent('platforms-updated'));
          } else {
              const body = await res.json().catch(() => ({}));
              toast(body.error || 'Failed to update platform emulation settings', 'error');
              await this.fetchPlatforms();
          }
      } catch (e) {
          console.error('Failed to update platform emulation settings', e);
          toast('Failed to update platform emulation settings', 'error');
      }
  }

  async removePlatform(platformId: string, platformName: string) {
      if (!confirm(`Are you sure you want to remove the platform "${platformName}"? This action cannot be undone.`)) return;
      
      try {
          const res = await fetch(`/api/platforms/${platformId}`, { method: 'DELETE' });
          if (res.ok) {
              toast(`Platform "${platformName}" removed`, 'success');
              await this.fetchPlatforms();
              globalThis.dispatchEvent(new CustomEvent('platforms-updated'));
              globalThis.dispatchEvent(new CustomEvent('systems-updated'));
          } else {
              const body = await res.json().catch(() => ({}));
              toast(body.error || 'Failed to remove platform', 'error');
          }
      } catch (e) {
          console.error("Failed to delete platform", e);
          toast('Failed to remove platform', 'error');
      }
  }

  // Alias for backward compatibility
  removeSystem(id: string, name: string) {
      return this.removePlatform(id, name);
  }

  async fetchUnmapped() {
      try {
          const res = await fetch('/api/unmapped');
          if (res.ok) {
              this.unmappedFiles = await res.json();
          }
      } catch (e) {
          console.error("Failed to fetch unmapped files", e);
      }
  }

  async fetchSettings() {
      try {
          const res = await fetch('/api/settings');
          if (res.ok) {
              const settings = await res.json();
              if (Array.isArray(settings)) {
                  const biosDirSetting = settings.find((s: { key: string; value: string }) => s.key === 'bios_dir');
                  if (biosDirSetting) {
                      this.biosDir = biosDirSetting.value;
                  }
              }
          }
      } catch (e) {
          console.error("Failed to fetch settings", e);
      }
  }

  async saveBiosDir(e?: Event) {
      if (e) e.preventDefault();
      const trimmed = this.biosDir.trim();
      if (!trimmed) {
          toast('Please enter a BIOS root directory path', 'error');
          return;
      }
      try {
          this.savingBiosDir = true;
          const res = await fetch('/api/settings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ key: 'bios_dir', value: trimmed }),
          });
          if (res.ok) {
              this.biosDir = trimmed;
              toast('BIOS root directory saved.', 'success');
          } else {
              const body = await res.json().catch(() => ({}));
              toast(body.error || 'Failed to save BIOS directory', 'error');
          }
      } catch (err) {
          console.error('Failed to save BIOS directory', err);
          toast('Failed to save BIOS directory', 'error');
      } finally {
          this.savingBiosDir = false;
      }
  }

  handleBiosFolderSelected = (e: CustomEvent<{ path: string }>) => {
      this.biosDir = e.detail.path;
      this.isBiosBrowserOpen = false;
      toast(`Selected BIOS directory: ${this.biosDir}`, 'info');
  };

  async fetchPlatforms() {
    const showLoadingSpinner = this.platforms.length === 0;
    try {
      if (showLoadingSpinner) {
        this.loading = true;
      }
      const res = await fetch('/api/platforms');
      if (res.ok) {
        const data: PlatformRead[] = await res.json();
        this.platforms = this.sortPlatforms(data);
      }
    } catch (e) {
      console.error('Error fetching platforms', e);
    } finally {
      if (showLoadingSpinner) {
        this.loading = false;
      }
    }
  }

  fetchSystems() {
    return this.fetchPlatforms();
  }

  async removeFirmware(firmwareId: string) {
      if (!confirm('Are you sure you want to unmap this firmware file?')) return;
      
      try {
          const res = await fetch(`/api/firmware/${firmwareId}`, { method: 'DELETE' });
          if (res.ok) {
              toast('Firmware removed', 'success');
              await this.fetchPlatforms();
          } else {
              toast('Failed to remove firmware', 'error');
          }
      } catch (e) {
          console.error("Failed to delete firmware mapper", e);
          toast('Failed to remove firmware', 'error');
      }
  }

  async assignFirmware(file: { id: string; path: string; filename: string; size: number }) {
      if (!this.activePlatformId) return;
      try {
          const payload = {
              systemId: this.activePlatformId,
              filename: file.filename,
              path: file.path
          };
          const res = await fetch('/api/firmware', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });
          
          if (res.ok) {
              this.isDialogOpen = false;
              this.activePlatformId = null;
              toast('Firmware assigned', 'success');
              await this.fetchPlatforms();
              await this.fetchUnmapped();
          } else {
              const body = await res.json();
              toast(`Error mapping firmware: ${body.error}`, 'error');
          }
      } catch (e) {
          console.error("Failed to map firmware", e);
          toast('Failed to map firmware', 'error');
      }
  }

  async handleIgnoreUnmapped(fileId: string) {
      if (!confirm('Are you sure you want to ignore this file? It will be hidden from all unmapped lists.')) return;
      try {
          const res = await fetch(`/api/unmapped/${fileId}/ignore`, { method: 'POST' });
          if (res.ok) {
              toast('File ignored', 'success');
              await this.fetchUnmapped();
              await this.fetchPlatforms();
          }
      } catch (e) {
          console.error("Error ignoring unmapped file:", e);
          toast('Failed to ignore file', 'error');
      }
  }

  private syncNewPlatformDefaults(name: string, path: string) {
      const availableCores = getCoresForPlatform(name, path || null);
      if (availableCores.length === 0) {
          this.newPlatformEmulatable = false;
          this.newPlatformCore = '';
          return;
      }
      if (!this.newPlatformEmulatableTouched) {
          const defaults = getDefaultEmulatorConfig(name, path || null);
          this.newPlatformEmulatable = defaults.emulatable;
          this.newPlatformCore = defaults.emulatorCore || availableCores[0].id;
      } else if (this.newPlatformCore && !availableCores.some(c => c.id === this.newPlatformCore)) {
          const defaults = getDefaultEmulatorConfig(name, path || null);
          this.newPlatformCore = defaults.emulatorCore || availableCores[0].id;
      }
  }

  handleNewPlatformNameInput(value: string) {
      this.newPlatformName = value;
      this.syncNewPlatformDefaults(value, this.newPlatformPath);
  }

  handleNewPlatformPathInput(value: string) {
      this.newPlatformPath = value;
      this.syncNewPlatformDefaults(this.newPlatformName, value);
  }

  async handleAddPlatform(e: Event) {
      e.preventDefault();
      if (!this.newPlatformName.trim() || this.loading) return;
      this.loading = true;

      try {
          const platformId = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
              ? crypto.randomUUID()
              : 'plat-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
          const slug = this.newPlatformName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
          const availableCores = getCoresForPlatform(slug || this.newPlatformName.trim(), this.newPlatformPath.trim() || null);
          const defaults = getDefaultEmulatorConfig(slug || this.newPlatformName.trim(), this.newPlatformPath.trim() || null);
          const hasCoreSupport = availableCores.length > 0;
          const emulatable = hasCoreSupport
              ? (this.newPlatformEmulatableTouched ? this.newPlatformEmulatable : defaults.emulatable)
              : false;
          const emulatorCore = hasCoreSupport
              ? (this.newPlatformEmulatableTouched
                  ? (this.newPlatformCore || defaults.emulatorCore || availableCores[0].id)
                  : (defaults.emulatorCore || availableCores[0].id))
              : null;

          const payload = {
              id: platformId,
              name: this.newPlatformName.trim(),
              slug,
              path: this.newPlatformPath.trim() || null,
              emulatable,
              emulatorCore,
          };

          const res = await fetch('/api/platforms', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });

          if (res.ok) {
              this.closeAddPlatformDialog();
              toast('Platform added', 'success');
              await this.fetchPlatforms();
              globalThis.dispatchEvent(new CustomEvent('platforms-updated'));
              globalThis.dispatchEvent(new CustomEvent('systems-updated'));
          } else {
              const body = await res.json();
              toast(`Error adding platform: ${body.error}`, 'error');
          }
      } catch (e) {
          console.error("Failed to add platform:", e);
          toast('Failed to add platform', 'error');
      } finally {
          this.loading = false;
      }
  }

  // Backward compatibility alias
  handleAddSystem(e: Event) {
      return this.handleAddPlatform(e);
  }
  
  openAddPlatformDialog() {
      this.isAddPlatformDialogOpen = true;
  }

  openAddSystemDialog() {
      this.openAddPlatformDialog();
  }

  closeAddPlatformDialog() {
      this.isAddPlatformDialogOpen = false;
      this.newPlatformName = '';
      this.newPlatformPath = '';
      this.newPlatformEmulatable = false;
      this.newPlatformCore = '';
      this.newPlatformEmulatableTouched = false;
  }

  closeAddSystemDialog() {
      this.closeAddPlatformDialog();
  }

  openMappingDialog(platformId: string) {
      this.activePlatformId = platformId;
      this.isDialogOpen = true;
  }

  closeDialog() {
      this.isDialogOpen = false;
      this.activePlatformId = null;
  }

  openUploadDialog(platform: PlatformRead) {
      this.uploadPlatformId = platform.id;
      this.uploadPlatformName = platform.name;
      this.uploadCustomName = '';
      this.uploadDescription = '';
      this.selectedUploadFiles = [];
      this.isUploading = false;
      this.isDraggingOver = false;
      this.isUploadDialogOpen = true;
  }

  closeUploadDialog() {
      this.isUploadDialogOpen = false;
      this.uploadPlatformId = null;
      this.uploadPlatformName = '';
      this.uploadCustomName = '';
      this.uploadDescription = '';
      this.selectedUploadFiles = [];
      this.isUploading = false;
      this.isDraggingOver = false;
  }

  toggleExpandFirmware(id: string) {
      const next = new Set(this.expandedFirmwareIds);
      if (next.has(id)) {
          next.delete(id);
      } else {
          next.add(id);
      }
      this.expandedFirmwareIds = next;
  }

  handleUploadFilesSelected(e: Event) {
      const input = e.target as HTMLInputElement;
      if (input.files && input.files.length > 0) {
          const files = Array.from(input.files);
          this.selectedUploadFiles = [...this.selectedUploadFiles, ...files];
          input.value = '';
      }
  }

  handleDragOver(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      this.isDraggingOver = true;
  }

  handleDragLeave(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      this.isDraggingOver = false;
  }

  handleUploadDrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      this.isDraggingOver = false;
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          const files = Array.from(e.dataTransfer.files);
          this.selectedUploadFiles = [...this.selectedUploadFiles, ...files];
      }
  }

  removeSelectedUploadFile(index: number) {
      this.selectedUploadFiles = this.selectedUploadFiles.filter((_, i) => i !== index);
  }

  formatBytes(bytes?: number | null): string {
      if (!bytes || bytes <= 0) return '0 B';
      const units = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(1024));
      return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  async submitFirmwareUpload(e: Event) {
      e.preventDefault();
      if (!this.uploadPlatformId || this.selectedUploadFiles.length === 0 || this.isUploading) return;

      this.isUploading = true;
      try {
          const formData = new FormData();
          formData.append('systemId', this.uploadPlatformId);
          if (this.uploadCustomName.trim()) {
              formData.append('name', this.uploadCustomName.trim());
          }
          if (this.uploadDescription.trim()) {
              formData.append('description', this.uploadDescription.trim());
          }
          for (const file of this.selectedUploadFiles) {
              formData.append('files', file);
          }

          const res = await fetch('/api/firmware/upload', {
              method: 'POST',
              body: formData,
          });

          if (res.ok) {
              toast('Firmware uploaded successfully', 'success');
              this.closeUploadDialog();
              await this.fetchPlatforms();
          } else {
              const body = await res.json().catch(() => ({}));
              toast(body.error || 'Failed to upload firmware', 'error');
          }
      } catch (err) {
          console.error('Failed to upload firmware:', err);
          toast('Failed to upload firmware', 'error');
      } finally {
          this.isUploading = false;
      }
  }

  _renderPlatform(platform: PlatformRead) {
      const romCount = platform.romCount ?? 0;
      const canDelete = romCount === 0;
      const availableCores = getCoresForPlatform(platform.slug || platform.name, platform.esFolder || platform.path);
      const hasCoreSupport = availableCores.length > 0;
      const defaults = getDefaultEmulatorConfig(platform.slug || platform.name, platform.esFolder || platform.path);
      const isEmulatable = hasCoreSupport && (platform.emulatable !== undefined ? Boolean(platform.emulatable) : defaults.emulatable);
      const selectedCore = hasCoreSupport ? (platform.emulatorCore ?? defaults.emulatorCore ?? '') : '';

      return html`
        <div class="platform-card">
            <div class="platform-header">
                <div style="display: flex; align-items: center; gap: var(--spacing-sm); flex-wrap: wrap;">
                    <span class="platform-title">${platform.name}</span>
                    <ui-badge variant="secondary">${platform.slug}</ui-badge>
                    ${canDelete ? html`
                        <ui-badge variant="secondary">0 ROMs</ui-badge>
                    ` : html`
                        <ui-badge variant="accent">🔒 ${romCount} ${romCount === 1 ? 'ROM' : 'ROMs'}</ui-badge>
                    `}
                    ${!hasCoreSupport ? html`
                        <ui-badge variant="secondary">No WASM Core Available</ui-badge>
                    ` : isEmulatable ? html`
                        <ui-badge variant="accent">▶ Browser: ${selectedCore || 'Auto'}</ui-badge>
                    ` : html`
                        <ui-badge variant="secondary">Browser Emulation Off</ui-badge>
                    `}
                </div>
                ${canDelete ? html`
                    <ui-button variant="error" size="sm" @click=${() => this.removePlatform(platform.id, platform.name)}>
                        Remove Platform
                    </ui-button>
                ` : ''}
            </div>

            <div class="emulation-section">
                <label
                    class="emulation-toggle-label ${!hasCoreSupport ? 'disabled' : ''}"
                    title=${!hasCoreSupport ? 'No compatible Libretro WASM core is available for this platform' : ''}
                >
                    <input
                        type="checkbox"
                        .checked=${isEmulatable}
                        ?disabled=${!hasCoreSupport}
                        @change=${(e: Event) => {
                            if (!hasCoreSupport) return;
                            const checked = (e.target as HTMLInputElement).checked;
                            const nextCore = checked && !platform.emulatorCore
                                ? (defaults.emulatorCore || availableCores[0]?.id || null)
                                : (platform.emulatorCore ?? defaults.emulatorCore ?? availableCores[0]?.id ?? null);
                            this.updatePlatformEmulation(platform, {
                                emulatable: checked,
                                emulatorCore: nextCore,
                            });
                        }}
                    />
                    Emulate in Browser (WASM Libretro)
                </label>

                <div class="core-selector-group">
                    <label>Libretro Core:</label>
                    <select
                        class="core-select"
                        .value=${selectedCore}
                        ?disabled=${!hasCoreSupport || !isEmulatable}
                        @change=${(e: Event) => {
                            if (!hasCoreSupport) return;
                            const val = (e.target as HTMLSelectElement).value || null;
                            this.updatePlatformEmulation(platform, {
                                emulatable: isEmulatable,
                                emulatorCore: val,
                            });
                        }}
                    >
                        ${!hasCoreSupport ? html`
                            <option value="" selected>No WASM core available</option>
                        ` : html`
                            <option value="" ?selected=${!selectedCore}>Auto-detect core</option>
                            ${map(availableCores, core => html`
                                <option value=${core.id} title=${core.systems} ?selected=${selectedCore === core.id}>
                                    ${core.name} (${core.id})
                                </option>
                            `)}
                        `}
                    </select>
                </div>
            </div>
            
            <div class="firmware-section">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-xs);">
                    <strong>Required Firmware</strong>
                    <div style="display: flex; gap: var(--spacing-xs);">
                        <ui-button variant="primary" size="sm" @click=${() => this.openUploadDialog(platform)}>Upload Firmware</ui-button>
                        <ui-button variant="secondary" size="sm" @click=${() => this.openMappingDialog(platform.id)}>Map File</ui-button>
                    </div>
                </div>
                ${!platform.firmware || platform.firmware.length === 0 ? html`
                    <p style="color: var(--color-text-secondary); font-size: var(--font-size-sm); margin-top: var(--spacing-sm);">
                        No firmware assigned to this platform.
                    </p>
                ` : html`
                    <div class="firmware-list">
                        ${map(platform.firmware!, fw => {
                            const isMulti = Boolean(fw.files && fw.files.length > 1);
                            const isExpanded = this.expandedFirmwareIds.has(fw.id);
                            return html`
                                <div class="firmware-item-container">
                                    <div class="firmware-item">
                                        <div style="display: flex; flex-direction: column; gap: 2px;">
                                            <div style="display: flex; align-items: center; gap: var(--spacing-xs); flex-wrap: wrap;">
                                                <span style="font-weight: bold;">${fw.name || fw.filename}</span>
                                                ${isMulti ? html`
                                                    <ui-badge variant="secondary">${fw.files!.length} files</ui-badge>
                                                ` : ''}
                                                ${fw.totalSize ? html`
                                                    <span style="color: var(--color-text-secondary); font-size: 0.85em;">(${this.formatBytes(fw.totalSize)})</span>
                                                ` : ''}
                                            </div>
                                            <div class="firmware-path">${fw.path}</div>
                                        </div>
                                        <div style="display: flex; gap: var(--spacing-xs); align-items: center;">
                                            ${isMulti ? html`
                                                <ui-button variant="secondary" size="sm" @click=${() => this.toggleExpandFirmware(fw.id)}>
                                                    ${isExpanded ? 'Hide Files' : 'View Files'}
                                                </ui-button>
                                            ` : ''}
                                            <ui-button variant="error" size="sm" @click=${() => this.removeFirmware(fw.id)}>Remove</ui-button>
                                        </div>
                                    </div>
                                    ${isMulti && isExpanded ? html`
                                        <div class="firmware-child-files">
                                            ${map(fw.files!, cf => html`
                                                <div class="firmware-child-file">
                                                    <span style="font-weight: 500;">${cf.relPath || cf.filename}</span>
                                                    <div style="display: flex; gap: var(--spacing-sm); align-items: center;">
                                                        <span>${this.formatBytes(cf.size)}</span>
                                                        <span style="font-size: 0.9em; opacity: 0.7;">${cf.path}</span>
                                                    </div>
                                                </div>
                                            `)}
                                        </div>
                                    ` : ''}
                                </div>
                            `;
                        })}
                    </div>
                `}
            </div>
        </div>
      `;
  }

  _renderSystem(system: PlatformRead) {
      return this._renderPlatform(system);
  }

  override render() {
    const newPlatformCores = getCoresForPlatform(this.newPlatformName, this.newPlatformPath || null);
    const canEmulateNewPlatform = newPlatformCores.length > 0;

    return html`
        <ui-page-header
            heading="Platforms & Firmware"
            subtitle="Configure supported emulation platforms, browser WASM cores, and required BIOS files."
            .breadcrumbs=${[
                { label: 'Settings', href: '/settings' },
                { label: 'Platforms & Firmware' }
            ]}
        >
            <div slot="actions">
                <ui-button variant="primary" @click=${this.openAddPlatformDialog} size="sm">Add Platform</ui-button>
                <ui-button variant="secondary" href="/settings" size="sm">Back to Settings</ui-button>
            </div>
        </ui-page-header>

        <div class="panel-card" data-testid="bios-root-card">
            <div class="card-header">
                <span class="card-icon">🧩</span>
                <h2 class="card-title">BIOS Root Directory</h2>
            </div>

            <form id="bios-dir-form" @submit=${(e: SubmitEvent) => this.saveBiosDir(e)}>
                <div class="form-group">
                    <label for="bios-dir">Server Filesystem Path</label>
                    <div class="input-row">
                        <input
                            type="text"
                            id="bios-dir"
                            class="dir-input"
                            .value=${this.biosDir}
                            @input=${(e: Event) => this.biosDir = (e.target as HTMLInputElement).value}
                            placeholder="/path/to/bios (defaults to <ROMS_DIR>/bios or ./bios)"
                        />
                        <button type="button" class="browse-btn" @click=${() => this.isBiosBrowserOpen = true}>
                            <span>📁</span> Browse...
                        </button>
                    </div>
                    <div class="help-text">
                        Absolute path on the host system where uploaded and managed firmware/BIOS files are stored.
                    </div>
                </div>

                <div>
                    <ui-button type="submit" variant="primary" ?disabled=${this.savingBiosDir || !this.biosDir.trim()}>
                        ${this.savingBiosDir ? 'Saving...' : 'Save BIOS Directory'}
                    </ui-button>
                </div>
            </form>
        </div>

        ${this.loading ? html`<p>Loading platforms...</p>` : html`
            <div class="platforms-list">
                ${this.platforms.length === 0 ? html`
                    <p style="color: var(--color-text-secondary);">No platforms configured. Click "Add Platform" to create one.</p>
                ` : map(this.platforms, plat => this._renderPlatform(plat))}
            </div>
        `}

        <ui-dialog 
            ?open=${this.isDialogOpen} 
            @ui-dialog-close=${this.closeDialog}
            heading="Map Firmware File">
            
            ${this.unmappedFiles.length === 0 ? html`
                <p>No unmapped files available. Scan your library first to populate unmapped files.</p>
            ` : html`
                <p style="margin-bottom: var(--spacing-md); color: var(--color-text-secondary);">Select an unmapped file to assign to this platform's firmware definitions:</p>
                <div style="max-height: 400px; overflow-y: auto; display: flex; flex-direction: column; gap: var(--spacing-xs);">
                    ${map(this.unmappedFiles, file => html`
                        <div class="firmware-item" style="cursor: pointer; display: flex; align-items: center;" @click=${() => this.assignFirmware(file)}>
                            <div style="flex:1;">
                                <div style="font-weight: bold;">${file.filename}</div>
                                <div class="firmware-path">${file.path}</div>
                            </div>
                            <div style="display: flex; gap: var(--spacing-xs);">
                                <ui-button variant="primary" size="sm" @click=${() => this.assignFirmware(file)}>Assign</ui-button>
                                <ui-button variant="secondary" size="sm" @click=${(e: Event) => { e.stopPropagation(); this.handleIgnoreUnmapped(file.id); }}>Ignore</ui-button>
                            </div>
                        </div>
                    `)}
                </div>
            `}
            
            <ui-button slot="actions" variant="secondary" @click=${this.closeDialog}>Close</ui-button>
        </ui-dialog>

        <ui-dialog 
            ?open=${this.isAddPlatformDialogOpen} 
            @ui-dialog-close=${this.closeAddPlatformDialog}
            heading="Add Platform">
            <form id="add-platform-form" @submit=${this.handleAddPlatform}>
                <div style="margin-bottom: var(--spacing-md);">
                    <label style="display: block; margin-bottom: var(--spacing-xs); font-weight: bold; color: var(--color-text-secondary);">Platform Name required</label>
                    <input type="text" 
                        .value=${this.newPlatformName} 
                        @input=${(e: Event) => this.handleNewPlatformNameInput((e.target as HTMLInputElement).value)}
                        placeholder="e.g. PlayStation 2"
                        required
                        style="width: 100%; padding: var(--spacing-sm); border: 1px solid var(--border-color); background: var(--color-bg-tertiary); color: var(--color-text-primary); border-radius: var(--border-radius-sm);" />
                </div>
                
                <div style="margin-bottom: var(--spacing-md);">
                    <label style="display: block; margin-bottom: var(--spacing-xs); font-weight: bold; color: var(--color-text-secondary);">Core Path optional</label>
                    <input type="text" 
                        .value=${this.newPlatformPath} 
                        @input=${(e: Event) => this.handleNewPlatformPathInput((e.target as HTMLInputElement).value)}
                        placeholder="e.g. ps2"
                        style="width: 100%; padding: var(--spacing-sm); border: 1px solid var(--border-color); background: var(--color-bg-tertiary); color: var(--color-text-primary); border-radius: var(--border-radius-sm);" />
                    <div style="font-size: 0.8em; color: var(--color-text-secondary); margin-top: 4px;">Path fragment targeting EmulationStation mappings.</div>
                </div>

                <div style="margin-bottom: var(--spacing-md);">
                    <label class="emulation-toggle-label ${!canEmulateNewPlatform ? 'disabled' : ''}">
                        <input
                            type="checkbox"
                            .checked=${canEmulateNewPlatform && this.newPlatformEmulatable}
                            ?disabled=${!canEmulateNewPlatform}
                            @change=${(e: Event) => {
                                if (!canEmulateNewPlatform) return;
                                this.newPlatformEmulatableTouched = true;
                                this.newPlatformEmulatable = (e.target as HTMLInputElement).checked;
                            }}
                        />
                        Allow Emulation in Browser (WASM Libretro)
                    </label>
                    ${this.newPlatformName.trim() && !canEmulateNewPlatform ? html`
                        <div style="font-size: 0.8em; color: var(--color-text-secondary); margin-top: 4px;">
                            No Libretro WASM core is available for this platform.
                        </div>
                    ` : ''}
                </div>

                ${canEmulateNewPlatform && this.newPlatformEmulatable ? html`
                    <div style="margin-bottom: var(--spacing-md);">
                        <label style="display: block; margin-bottom: var(--spacing-xs); font-weight: bold; color: var(--color-text-secondary);">Libretro WASM Core</label>
                        <select
                            class="core-select"
                            style="width: 100%;"
                            .value=${this.newPlatformCore}
                            @change=${(e: Event) => {
                                this.newPlatformEmulatableTouched = true;
                                this.newPlatformCore = (e.target as HTMLSelectElement).value;
                            }}
                        >
                            <option value="">Auto-detect core</option>
                            ${map(newPlatformCores, core => html`
                                <option value=${core.id} ?selected=${this.newPlatformCore === core.id}>
                                    ${core.name} (${core.id})
                                </option>
                            `)}
                        </select>
                    </div>
                ` : ''}
            </form>
            
            <div slot="actions">
                <ui-button variant="secondary" @click=${this.closeAddPlatformDialog}>Cancel</ui-button>
                <ui-button variant="primary" type="submit" form="add-platform-form" ?disabled=${!this.newPlatformName.trim()}>Add Platform</ui-button>
            </div>
        </ui-dialog>

        <ui-dialog 
            ?open=${this.isUploadDialogOpen} 
            @ui-dialog-close=${this.closeUploadDialog}
            heading="Upload Firmware - ${this.uploadPlatformName}">
            <form id="upload-firmware-form" @submit=${this.submitFirmwareUpload}>
                <div style="margin-bottom: var(--spacing-md);">
                    <label style="display: block; margin-bottom: var(--spacing-xs); font-weight: bold; color: var(--color-text-secondary);">Firmware Bundle Name (optional)</label>
                    <input type="text" 
                        .value=${this.uploadCustomName} 
                        @input=${(e: Event) => (this.uploadCustomName = (e.target as HTMLInputElement).value)}
                        placeholder="e.g. PlayStation 2 BIOS SCPH-39001"
                        style="width: 100%; padding: var(--spacing-sm); border: 1px solid var(--border-color); background: var(--color-bg-tertiary); color: var(--color-text-primary); border-radius: var(--border-radius-sm);" />
                </div>
                
                <div style="margin-bottom: var(--spacing-md);">
                    <label style="display: block; margin-bottom: var(--spacing-xs); font-weight: bold; color: var(--color-text-secondary);">Description (optional)</label>
                    <input type="text" 
                        .value=${this.uploadDescription} 
                        @input=${(e: Event) => (this.uploadDescription = (e.target as HTMLInputElement).value)}
                        placeholder="e.g. System BIOS files required for emulation"
                        style="width: 100%; padding: var(--spacing-sm); border: 1px solid var(--border-color); background: var(--color-bg-tertiary); color: var(--color-text-primary); border-radius: var(--border-radius-sm);" />
                </div>

                <div class="drop-zone ${this.isDraggingOver ? 'dragover' : ''}"
                    @dragover=${this.handleDragOver}
                    @dragleave=${this.handleDragLeave}
                    @drop=${this.handleUploadDrop}
                    @click=${() => this.shadowRoot?.querySelector<HTMLInputElement>('#firmware-file-input')?.click()}>
                    <input type="file" 
                        id="firmware-file-input" 
                        multiple 
                        style="display: none;" 
                        @change=${this.handleUploadFilesSelected} />
                    <div style="font-weight: bold; margin-bottom: var(--spacing-xs); color: var(--color-text-primary);">
                        Click to select or drag & drop files here
                    </div>
                    <div style="font-size: 0.85em; color: var(--color-text-secondary);">
                        Supports multiple files (.bin, .rom, .bios) or .zip archives (extracted automatically)
                    </div>
                </div>

                ${this.selectedUploadFiles.length > 0 ? html`
                    <div class="selected-files-list">
                        <div style="font-weight: bold; font-size: var(--font-size-sm); margin-bottom: var(--spacing-xs);">
                            Selected Files (${this.selectedUploadFiles.length}):
                        </div>
                        ${this.selectedUploadFiles.map((file, idx) => html`
                            <div class="selected-file-row">
                                <span style="font-weight: 500;">${file.name}</span>
                                <div style="display: flex; gap: var(--spacing-sm); align-items: center;">
                                    <span style="color: var(--color-text-secondary); font-size: 0.9em;">${this.formatBytes(file.size)}</span>
                                    <ui-button variant="error" size="sm" @click=${(e: Event) => { e.stopPropagation(); this.removeSelectedUploadFile(idx); }}>Remove</ui-button>
                                </div>
                            </div>
                        `)}
                    </div>
                ` : ''}
            </form>
            
            <div slot="actions">
                <ui-button variant="secondary" @click=${this.closeUploadDialog} ?disabled=${this.isUploading}>Cancel</ui-button>
                <ui-button variant="primary" type="submit" form="upload-firmware-form" ?disabled=${this.isUploading || this.selectedUploadFiles.length === 0}>
                    ${this.isUploading ? 'Uploading...' : 'Upload Firmware'}
                </ui-button>
            </div>
        </ui-dialog>

        <ui-folder-browser
            .open=${this.isBiosBrowserOpen}
            .initialPath=${this.biosDir}
            @folder-selected=${this.handleBiosFolderSelected}
            @ui-folder-browser-close=${() => this.isBiosBrowserOpen = false}
        ></ui-folder-browser>
      </div>
    `;
  }
}
