/**
 * 共通メニューコンポーネント
 * Electronアプリで使用する3点リーダメニュー
 */
class Menu {
  constructor(options = {}) {
    this.containerId = options.containerId || 'menuContainer';
    this.menuId = options.menuId || 'dropdownMenu';
    this.menuBtnId = options.menuBtnId || 'menuBtn';
    this.handlers = options.handlers || {};
    this.menuItems = options.menuItems || [];
    
    this.container = null;
    this.menu = null;
    this.menuBtn = null;
    this.isOpen = false;
  }

  /**
   * メニューを初期化
   */
  init() {
    this.createMenu();
    this.attachEvents();
  }

  /**
   * メニューのHTMLを生成
   */
  createMenu() {
    // コンテナが存在しない場合は作成
    if (!document.getElementById(this.containerId)) {
      const container = document.createElement('div');
      container.id = this.containerId;
      container.className = 'header-buttons';
      document.body.appendChild(container);
    }

    const container = document.getElementById(this.containerId);
    
    // メニューボタン
    if (!document.getElementById(this.menuBtnId)) {
      const menuBtn = document.createElement('button');
      menuBtn.id = this.menuBtnId;
      menuBtn.className = 'menu-btn';
      menuBtn.innerHTML = '<span class="material-icons">more_vert</span>';
      menuBtn.title = 'メニュー';
      container.appendChild(menuBtn);
    }

    // ドロップダウンメニュー
    if (!document.getElementById(this.menuId)) {
      const menu = document.createElement('div');
      menu.id = this.menuId;
      menu.className = 'dropdown-menu hidden';
      
      // メニュー項目を生成
      this.menuItems.forEach(item => {
        if (item.type === 'divider') {
          const divider = document.createElement('div');
          divider.className = 'menu-divider';
          menu.appendChild(divider);
        } else if (item.type === 'toggle') {
          const toggleItem = this.createToggleItem(item);
          menu.appendChild(toggleItem);
        } else if (item.type === 'slider') {
          const sliderItem = this.createSliderItem(item);
          menu.appendChild(sliderItem);
        } else {
          const menuItem = this.createMenuItem(item);
          menu.appendChild(menuItem);
        }
      });
      
      container.appendChild(menu);
    }

    this.container = container;
    this.menu = document.getElementById(this.menuId);
    this.menuBtn = document.getElementById(this.menuBtnId);
  }

  /**
   * 通常のメニュー項目を作成
   */
  createMenuItem(item) {
    const menuItem = document.createElement('div');
    menuItem.className = 'menu-item';
    menuItem.dataset.action = item.action || '';
    
    if (item.icon) {
      const icon = document.createElement('span');
      icon.className = 'material-icons';
      icon.textContent = item.icon;
      menuItem.appendChild(icon);
    }
    
    const label = document.createElement('span');
    label.textContent = item.label || '';
    menuItem.appendChild(label);
    
    if (item.handler || this.handlers[item.action]) {
      menuItem.addEventListener('click', () => {
        const handler = item.handler || this.handlers[item.action];
        if (handler) {
          handler();
        }
        this.close();
      });
    }
    
    return menuItem;
  }

  /**
   * トグル項目を作成
   */
  createToggleItem(item) {
    const toggleItem = document.createElement('div');
    toggleItem.className = 'menu-item-toggle';
    
    const label = document.createElement('div');
    label.className = 'menu-toggle-label';
    
    if (item.icon) {
      const icon = document.createElement('span');
      icon.className = 'material-icons';
      icon.textContent = item.icon;
      label.appendChild(icon);
    }
    
    const labelText = document.createElement('span');
    labelText.textContent = item.label || '';
    label.appendChild(labelText);
    toggleItem.appendChild(label);
    
    const toggleSwitch = document.createElement('label');
    toggleSwitch.className = 'toggle-switch-small';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = item.id || `toggle-${Date.now()}`;
    checkbox.checked = item.checked || false;
    
    const slider = document.createElement('span');
    slider.className = 'toggle-slider-small';
    
    toggleSwitch.appendChild(checkbox);
    toggleSwitch.appendChild(slider);
    toggleItem.appendChild(toggleSwitch);
    
    if (item.handler) {
      checkbox.addEventListener('change', (e) => {
        item.handler(e.target.checked);
      });
    }
    
    return toggleItem;
  }

  /**
   * スライダー項目を作成
   */
  createSliderItem(item) {
    const sliderItem = document.createElement('div');
    sliderItem.className = 'menu-item-slider';
    
    const header = document.createElement('div');
    header.className = 'slider-header';
    
    if (item.icon) {
      const icon = document.createElement('span');
      icon.className = 'material-icons';
      icon.textContent = item.icon;
      header.appendChild(icon);
    }
    
    const label = document.createElement('span');
    label.textContent = item.label || '';
    header.appendChild(label);
    
    const value = document.createElement('span');
    value.className = 'opacity-value';
    value.id = item.valueId || `opacityValue-${Date.now()}`;
    value.textContent = item.valueFormatter ? item.valueFormatter(item.value || item.min || 0) : `${item.value || item.min || 0}%`;
    header.appendChild(value);
    
    sliderItem.appendChild(header);
    
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'opacity-slider';
    slider.id = item.id || `slider-${Date.now()}`;
    slider.min = item.min || 0;
    slider.max = item.max || 100;
    slider.value = item.value || item.min || 0;
    
    if (item.handler) {
      slider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        if (item.valueFormatter) {
          value.textContent = item.valueFormatter(val);
        } else {
          value.textContent = `${val}%`;
        }
        item.handler(val);
      });
    }
    
    sliderItem.appendChild(slider);
    
    return sliderItem;
  }

  /**
   * イベントをアタッチ
   */
  attachEvents() {
    // メニューボタンのクリック
    this.menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });

    // メニュー外をクリックしたら閉じる
    document.addEventListener('click', (e) => {
      if (!this.menu.contains(e.target) && e.target !== this.menuBtn) {
        this.close();
      }
    });

    // Escキーでメニューを閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  /**
   * メニューを開く/閉じる
   */
  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * メニューを開く
   */
  open() {
    if (this.menu) {
      this.menu.classList.remove('hidden');
      this.isOpen = true;
    }
  }

  /**
   * メニューを閉じる
   */
  close() {
    if (this.menu) {
      this.menu.classList.add('hidden');
      this.isOpen = false;
    }
  }

  /**
   * ハンドラーを設定
   */
  setHandlers(handlers) {
    this.handlers = { ...this.handlers, ...handlers };
  }

  /**
   * メニュー項目を追加
   */
  addMenuItem(item) {
    this.menuItems.push(item);
    if (this.menu) {
      if (item.type === 'divider') {
        const divider = document.createElement('div');
        divider.className = 'menu-divider';
        this.menu.appendChild(divider);
      } else {
        const menuItem = this.createMenuItem(item);
        this.menu.appendChild(menuItem);
      }
    }
  }
}

module.exports = Menu;

