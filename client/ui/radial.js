(function () {
  var hexring = document.getElementById('hexring');
  var pageIndicator = document.getElementById('pageIndicator');

  var ICONS = {
    backpack: '<rect x="4" y="8" width="16" height="13" rx="2"></rect><path d="M8 8V6a4 4 0 0 1 8 0v2"></path><path d="M9 12h6"></path>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"></rect><path d="M11 18h2"></path>',
    emote: '<circle cx="12" cy="12" r="9"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><path d="M9 9h.01M15 9h.01"></path>',
    admin: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"></path>',
    personal: '<circle cx="12" cy="8" r="3.2"></circle><path d="M5 20c1.2-4 4-6 7-6s5.8 2 7 6"></path>',
    id: '<rect x="3" y="6" width="18" height="12" rx="2"></rect><circle cx="8" cy="12" r="2"></circle><path d="M13 10h5M13 14h5"></path>',
    more: '<circle cx="6" cy="12" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="18" cy="12" r="1.5"></circle>',
    close: '<path d="M6 6l12 12M18 6L6 18"></path>',
    back: '<path d="M15 18l-6-6 6-6"></path>',
    misc: '<circle cx="12" cy="12" r="9"></circle>',
  };

  function iconSvg(key) {
    var paths = ICONS[key] || ICONS.misc;
    return '<svg viewBox="0 0 24 24">' + paths + '</svg>';
  }

  var actions = [];
  var pendingActions = [];
  var page = 0;
  var pageSize = 6;
  var hoveredItem = null;
  var isSubmenu = false;

  function totalPages() {
    return Math.max(1, Math.ceil(actions.length / pageSize));
  }

  function currentPageActions() {
    var start = page * pageSize;
    var slice = actions.slice(start, start + pageSize);
    if (actions.length > pageSize && slice.length === pageSize) {
      slice = slice.slice(0, pageSize - 1);
      slice.push({ label: 'More', icon: 'more', more: true });
    }
    return slice;
  }

  function render() {
    hexring.innerHTML = '';
    hoveredItem = null;
    released = false;

    var center = document.createElement('div');
    center.className = 'hex center';
    center.style.transform = 'translate(-50%, -50%)';
    center.innerHTML = '<div class="hex-icon">' + iconSvg(isSubmenu ? 'back' : 'close') + '</div><div class="hex-label">' + (isSubmenu ? 'Back' : 'Close') + '</div>';
    center.addEventListener('click', function () {
      Events.Call('ivd_radial:back', []);
    });
    hexring.appendChild(center);

    var items = currentPageActions();
    var radius = 118;

    items.forEach(function (item, i) {
      var angle = (i * 60 - 90) * Math.PI / 180;
      var x = Math.cos(angle) * radius;
      var y = Math.sin(angle) * radius;

      var hex = document.createElement('div');
      hex.className = 'hex' + (item.hasChildren ? ' has-children' : '');
      hex.style.transform = 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px))';
      hex.innerHTML = '<div class="hex-icon">' + iconSvg(item.icon) + '</div><div class="hex-label">' + item.label + '</div>';

      hex.addEventListener('click', function () {
        if (item.more) {
          page = (page + 1) % totalPages();
          render();
        } else {
          Events.Call('ivd_radial:select', [item.index]);
        }
      });

      hex.addEventListener('mouseenter', function () {
        hoveredItem = item;
      });

      hex.addEventListener('mouseleave', function () {
        if (hoveredItem === item) {
          hoveredItem = null;
        }
      });

      hexring.appendChild(hex);
    });

    if (totalPages() > 1) {
      pageIndicator.textContent = 'Page ' + (page + 1) + ' / ' + totalPages();
      pageIndicator.classList.remove('hidden');
    } else {
      pageIndicator.classList.add('hidden');
    }
  }

  Events.Subscribe('actionsStart', function (submenu) {
    pendingActions = [];
    isSubmenu = !!submenu;
  });

  Events.Subscribe('actionAdd', function (index, label, icon, hasChildren) {
    pendingActions.push({ index: index, label: label, icon: icon, hasChildren: !!hasChildren });
  });

  Events.Subscribe('actionsDone', function () {
    actions = pendingActions;
    page = 0;
    render();
  });

  var released = false;

  function checkRelease() {
    if (released) {
      return;
    }
    released = true;

    if (hoveredItem && !hoveredItem.more) {
      Events.Call('ivd_radial:select', [hoveredItem.index]);
    } else {
      Events.Call('ivd_radial:back', []);
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      Events.Call('ivd_radial:close', []);
    }
  });

  document.addEventListener('keyup', function (e) {
    if (e.key === 'F3') {
      checkRelease();
    }
  });

  Events.Subscribe('releaseCheck', checkRelease);
})();
