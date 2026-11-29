/* Portfolio interactions: jQuery events, Bootstrap modals, and browser-local demos. */
'use strict';

$(function () {
  const storage = {
    get(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (_) { /* The demos still work in memory. */ } }
  };
  const $root = $(document.documentElement);
  const $themeButton = $('#theme-toggle');

  function syncThemeButton() {
    const dark = $root.attr('data-bs-theme') === 'dark';
    $themeButton.attr({ 'aria-label': dark ? 'Switch to light mode' : 'Switch to dark mode', 'aria-pressed': String(dark) });
    $('meta[name="theme-color"]').attr('content', dark ? '#101827' : '#f8faff');
  }
  syncThemeButton();
  $themeButton.on('click', function () {
    const theme = $root.attr('data-bs-theme') === 'dark' ? 'light' : 'dark';
    $root.attr('data-bs-theme', theme);
    storage.set('sultan-theme', theme);
    syncThemeButton();
  });

  const $menuButton = $('#menu-toggle');
  function closeMenu() {
    $('#nav-links').removeClass('open');
    $menuButton.attr({ 'aria-expanded': 'false', 'aria-label': 'Open navigation' });
  }
  $menuButton.on('click', function () {
    const expanded = $(this).attr('aria-expanded') !== 'true';
    $(this).attr({ 'aria-expanded': String(expanded), 'aria-label': expanded ? 'Close navigation' : 'Open navigation' });
    $('#nav-links').toggleClass('open', expanded);
  });
  $('.nav-links a').on('click', closeMenu);
  $(document).on('keydown', function (event) { if (event.key === 'Escape' && $('#nav-links').hasClass('open')) { closeMenu(); $menuButton.trigger('focus'); } });
  $(document).on('click', function (event) { if (!$(event.target).closest('.site-nav').length) closeMenu(); });
  matchMedia('(min-width: 768px)').addEventListener('change', closeMenu);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          $('.nav-item').removeClass('current').removeAttr('aria-current');
          $('.nav-item[href="#' + entry.target.id + '"]').addClass('current').attr('aria-current', 'location');
        }
      });
    }, { rootMargin: '-18% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }

  // Filtering uses the hidden attribute, keeping excluded projects out of keyboard navigation.
  $('.filter-button').on('click', function () {
    const category = $(this).data('filter');
    $('.filter-button').removeClass('active').attr('aria-pressed', 'false');
    $(this).addClass('active').attr('aria-pressed', 'true');
    let count = 0;
    $('.project-item').each(function () {
      const visible = category === 'all' || this.dataset.category === category;
      this.hidden = !visible;
      if (visible) count++;
    });
    $('#project-count').text('Showing ' + count + ' project' + (count === 1 ? '' : 's'));
  });

  const layerNodes = [
    [{ x: 65, y: 65 }, { x: 65, y: 145 }, { x: 65, y: 225 }],
    [{ x: 245, y: 35 }, { x: 245, y: 108 }, { x: 245, y: 182 }, { x: 245, y: 255 }],
    [{ x: 425, y: 102 }, { x: 425, y: 192 }]
  ];
  function networkMarkup(prefix) {
    let edges = '', nodes = '';
    layerNodes.forEach(function (layer, layerIndex) {
      layer.forEach(function (point, nodeIndex) {
        const id = layerIndex + '-' + nodeIndex;
        if (layerIndex < layerNodes.length - 1) {
          layerNodes[layerIndex + 1].forEach(function (target, targetIndex) {
            edges += '<line class="network-edge" data-from="' + id + '" data-to="' + (layerIndex + 1) + '-' + targetIndex + '" x1="' + point.x + '" y1="' + point.y + '" x2="' + target.x + '" y2="' + target.y + '"/>';
          });
        }
        const label = ['Input', 'Hidden', 'Output'][layerIndex] + ' node ' + (nodeIndex + 1);
        nodes += '<g class="network-node" tabindex="0" role="button" aria-label="Activate ' + label.toLowerCase() + '" aria-pressed="false" data-node="' + id + '"><title>' + label + '</title><circle class="node-halo" cx="' + point.x + '" cy="' + point.y + '" r="24"/><circle class="node-core" cx="' + point.x + '" cy="' + point.y + '" r="16"/><circle class="node-center" cx="' + point.x + '" cy="' + point.y + '" r="4"/></g>';
      });
    });
    return '<svg class="network-svg" viewBox="0 0 490 307" role="group" aria-labelledby="' + prefix + '-network-title"><title id="' + prefix + '-network-title">Interactive neural network illustration with three input nodes, four hidden nodes, and two output nodes</title>' + edges + nodes + '<g class="network-label" text-anchor="middle"><text x="65" y="300">Input layer</text><text x="245" y="300">Hidden layer</text><text x="425" y="300">Output layer</text></g></svg>';
  }
  function activateNode($network, node) {
    $network.find('.network-node').removeClass('active').attr('aria-pressed', 'false');
    $network.find('.network-node[data-node="' + node + '"]').addClass('active').attr('aria-pressed', 'true');
    $network.find('.network-edge').each(function () { $(this).toggleClass('active', this.dataset.from === node || this.dataset.to === node); });
    const parts = node.split('-');
    $network.find('.network-status').text(['Input', 'Hidden', 'Output'][Number(parts[0])] + ' node ' + (Number(parts[1]) + 1) + ' selected. Its direct connections are highlighted.');
  }
  $('#network-stage').html(networkMarkup('hero'));
  activateNode($('#hero-network'), '1-1');
  $(document).on('click keydown', '.network-node', function (event) {
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    activateNode($(this).closest('.neural-playground'), this.dataset.node);
  });
  $(document).on('click', '.activate-network', function () {
    const $network = $(this).closest('.neural-playground');
    const $nodes = $network.find('.network-node');
    const current = $nodes.index($nodes.filter('.active'));
    activateNode($network, $nodes.eq((current + 1) % $nodes.length).attr('data-node'));
  });

  const projects = {
    neural: {
      title: 'Neural playground', category: 'Artificial intelligence',
      description: 'Explore a small neural network diagram. Select an input, hidden, or output node to highlight the connections touching it. This is an educational illustration, with no trained model or predictions.',
      tech: ['JavaScript', 'SVG', 'Keyboard accessible'], note: 'A frontend portfolio demo. The connections are illustrative.'
    },
    planner: {
      title: 'Study planner', category: 'Web development',
      description: 'Add a task, mark it complete, or remove it when your plans change. Tasks are saved in this browser when local storage is available.',
      tech: ['HTML5', 'CSS3', 'jQuery', 'Local storage'], note: 'Tasks stay on this browser and device.'
    },
    data: {
      title: 'Data lens', category: 'Data analysis',
      description: 'Explore an illustrative seven-day study log. Switch between study time and completed tasks to compare the chart, totals, and averages.',
      tech: ['JavaScript', 'Descriptive statistics', 'Accessible table'], note: 'Sample data created for this demo; not personal activity records.'
    },
    portfolio: {
      title: 'My personal portfolio', category: 'Web development',
      description: 'This website brings a student profile and four interactive project examples together. The profile and contact information are based on the supplied CV. The demos were created for this portfolio.',
      tech: ['HTML5', 'CSS3', 'Bootstrap 5', 'JavaScript', 'jQuery'], note: 'A static website. Contact messages are sent using your email app.'
    }
  };
  const modalElement = document.getElementById('project-modal');
  const projectModal = new bootstrap.Modal(modalElement);
  let modalTrigger = null;
  let tasks;
  try { tasks = JSON.parse(storage.get('sultan-study-tasks', 'null')); } catch (_) { tasks = null; }
  if (!Array.isArray(tasks)) tasks = [{ id: 'sample-1', text: 'Review Python notes', done: true }, { id: 'sample-2', text: 'Build something useful', done: false }, { id: 'sample-3', text: 'Explore a new idea', done: false }];
  tasks = tasks.filter(t => t && typeof t.id === 'string' && typeof t.text === 'string' && t.text.trim()).slice(0, 100).map(t => ({ id: t.id, text: t.text.slice(0, 100), done: !!t.done }));
  function saveTasks() { storage.set('sultan-study-tasks', JSON.stringify(tasks)); }
  function renderTasks() {
    const $list = $('#planner-list').empty();
    tasks.forEach(function (task) {
      const $li = $('<li>').toggleClass('completed', task.done);
      const $label = $('<label>');
      const $checkbox = $('<input>', { type: 'checkbox', 'data-task': task.id }).prop('checked', task.done);
      $label.append($checkbox, $('<span>', { class: 'task-name', text: task.text }));
      $li.append($label, $('<button>', { type: 'button', class: 'delete-task', 'data-delete': task.id, 'aria-label': 'Delete task: ' + task.text, text: '×' }));
      $list.append($li);
    });
    $('#planner-progress').text(tasks.filter(t => t.done).length + ' of ' + tasks.length + ' completed');
    if (!tasks.length) $list.append($('<li>', { class: 'planner-empty', text: 'A fresh start. Add your first study task above.' }));
  }
  $(document).on('submit', '#planner-form', function (event) {
    event.preventDefault();
    const $input = $('#new-task');
    const text = $input.val().trim();
    if (!text) { $input[0].setCustomValidity('Enter a task before adding it.'); $input[0].reportValidity(); return; }
    if (tasks.length >= 100) { $('#planner-status').text('Your planner has 100 tasks. Remove a task before adding another.'); return; }
    tasks.push({ id: 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7), text: text.slice(0, 100), done: false });
    saveTasks(); renderTasks(); $input.val('').trigger('focus'); $('#planner-status').text('Task added: ' + text);
  });
  $(document).on('input', '#new-task', function () { this.setCustomValidity(''); });
  $(document).on('change', '[data-task]', function () {
    const task = tasks.find(t => t.id === this.dataset.task);
    if (task) {
      task.done = this.checked; saveTasks();
      $(this).closest('li').toggleClass('completed', task.done);
      $('#planner-progress').text(tasks.filter(t => t.done).length + ' of ' + tasks.length + ' completed');
      $('#planner-status').text(task.text + (task.done ? ' marked complete.' : ' marked incomplete.'));
    }
  });
  $(document).on('click', '[data-delete]', function () {
    const id = this.dataset.delete;
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return;
    const removed = tasks.splice(index, 1)[0]; saveTasks(); renderTasks();
    const $next = $('#planner-list [data-delete]').eq(Math.min(index, tasks.length - 1));
    ($next.length ? $next : $('#new-task')).trigger('focus'); $('#planner-status').text('Task deleted: ' + removed.text);
  });

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const datasets = { minutes: { label: 'Study time', unit: 'minutes', values: [45, 75, 60, 100, 70, 120, 90] }, tasks: { label: 'Completed tasks', unit: 'tasks', values: [2, 3, 2, 5, 3, 6, 4] } };
  function renderChart(key) {
    const dataset = datasets[key];
    const total = dataset.values.reduce((sum, value) => sum + value, 0);
    const max = Math.max(...dataset.values);
    const average = (total / dataset.values.length).toFixed(1);
    $('#data-stat').empty().append($('<strong>', { text: total }), document.createTextNode(' ' + dataset.unit + ' total · ' + average + ' per day'));
    const $chart = $('#data-chart').empty();
    dataset.values.forEach(function (value, index) {
      const $column = $('<div>', { class: 'chart-column' });
      $column.append($('<span>', { class: 'chart-value', text: value }), $('<span>', { class: 'chart-bar', title: days[index] + ': ' + value + ' ' + dataset.unit }).css('--bar', value / max * 78 + '%'));
      $chart.append($column);
    });
    $('#data-chart').attr('aria-label', dataset.label + ' for Monday through Sunday. Values are available in the table below.');
    $('#data-table-body').empty();
    days.forEach(function (day, index) { $('#data-table-body').append($('<tr>').append($('<th>', { scope: 'row', text: day }), $('<td>', { text: dataset.values[index] }))); });
    $('#data-table-value-heading').text(dataset.label + ' (' + dataset.unit + ')');
    $('[data-metric]').each(function () { $(this).toggleClass('active', this.dataset.metric === key).attr('aria-pressed', String(this.dataset.metric === key)); });
    $('#data-status').text(dataset.label + '. Total: ' + total + ' ' + dataset.unit + '. Daily average: ' + average + '.');
  }
  $(document).on('click', '[data-metric]', function () { renderChart(this.dataset.metric); });

  $('[data-project]').on('click', function () {
    modalTrigger = this;
    const key = this.dataset.project;
    const project = projects[key];
    $('#modal-title').text(project.title); $('#modal-category').text(project.category); $('#modal-description').text(project.description); $('#demo-note').text(project.note);
    $('#modal-tech').empty(); project.tech.forEach(tag => $('#modal-tech').append($('<span>', { text: tag })));
    const $demo = $('#modal-demo').empty();
    if (key === 'neural') {
      $demo.html('<div class="neural-playground modal-network"><div class="playground-top"><span>Follow a connection</span><span class="interactive-label">Interactive</span></div>' + networkMarkup('modal') + '<div class="playground-bottom"><p>Select a node or use the button.</p><button class="activate-network" type="button">Activate network <span aria-hidden="true">✦</span></button></div><span class="network-status visually-hidden" aria-live="polite"></span></div>');
      activateNode($demo.find('.neural-playground'), '0-0');
    } else if (key === 'planner') {
      $demo.html('<div class="demo-panel"><div class="planner-header"><h3>A little progress, every day.</h3><span class="planner-progress" id="planner-progress"></span></div><form id="planner-form" class="planner-add"><label class="visually-hidden" for="new-task">New study task</label><input class="form-control" id="new-task" maxlength="100" required placeholder="What will you work on?" autocomplete="off"><button class="button button-primary" type="submit">Add task</button></form><ul class="planner-list" id="planner-list"></ul><span class="visually-hidden" id="planner-status" role="status"></span></div>');
      renderTasks();
    } else if (key === 'data') {
      $demo.html('<div class="demo-panel"><div class="data-controls" role="group" aria-label="Choose a data metric"><button type="button" class="filter-button active" data-metric="minutes" aria-pressed="true">Study time</button><button type="button" class="filter-button" data-metric="tasks" aria-pressed="false">Completed tasks</button></div><p class="data-stat" id="data-stat"></p><div class="demo-chart" id="data-chart" role="img"></div><div class="demo-chart-labels" aria-hidden="true">' + days.map(day => '<span>' + day + '</span>').join('') + '</div><details><summary class="mt-4">View data table</summary><table class="table data-table"><caption>Illustrative seven-day study log</caption><thead><tr><th scope="col">Day</th><th scope="col" id="data-table-value-heading"></th></tr></thead><tbody id="data-table-body"></tbody></table></details><span class="visually-hidden" id="data-status" role="status"></span></div>');
      renderChart('minutes');
    } else {
      $demo.html('<div class="demo-panel"><h3>Small details. A complete experience.</h3><p>Try the project filters, switch the color theme, and explore the contact form. The interface responds to your input while remaining usable on a phone and with a keyboard.</p><div class="feature-checks">' + ['Responsive layout', 'Light & dark modes', 'Project filtering', 'Accessible modal windows', 'Real-time validation', 'Local, offline-ready assets'].map(text => '<span><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>' + text + '</span>').join('') + '</div></div>');
    }
    projectModal.show();
  });
  modalElement.addEventListener('hidden.bs.modal', function () { $('#modal-demo').empty(); if (modalTrigger && document.contains(modalTrigger)) modalTrigger.focus(); });

  // Validation messages are shown after a field is touched and updated on each input.
  const $form = $('#contact-form');
  const $fields = $form.find('input, textarea');
  function fieldError(field) {
    const value = field.value.trim();
    if (!value) return ({ 'full-name': 'Please enter your name.', email: 'Please enter your email address.', subject: 'Please enter a subject.', message: 'Please write a message.' })[field.id];
    if (field.id === 'full-name' && value.length < 2) return 'Please use at least 2 characters.';
    if (field.id === 'email' && (!field.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) return 'Enter a valid email, such as name@example.com.';
    if (field.id === 'subject' && value.length < 3) return 'Please use at least 3 characters.';
    if (field.id === 'message' && value.length < 20) return 'Please add a little detail (at least 20 characters).';
    return '';
  }
  function validateField(field) {
    const error = fieldError(field);
    $(field).toggleClass('is-invalid', !!error).toggleClass('is-valid', !error).attr('aria-invalid', String(!!error));
    $('#' + field.id + '-error').text(error);
    return !error;
  }
  $fields.on('blur', function () { this.dataset.touched = 'true'; validateField(this); });
  $fields.on('input', function () {
    if (this.dataset.touched === 'true' || this.value.length) { this.dataset.touched = 'true'; validateField(this); }
    $('#message-count').text($('#message').val().length + ' / 2000');
    $('#form-result').prop('hidden', true);
  });
  $form.on('submit', function (event) {
    event.preventDefault();
    let valid = true, firstInvalid = null;
    $fields.each(function () { this.dataset.touched = 'true'; if (!validateField(this)) { valid = false; if (!firstInvalid) firstInvalid = this; } });
    if (!valid) { firstInvalid.focus(); return; }
    const body = $('#message').val().trim() + '\n\nFrom: ' + $('#full-name').val().trim() + '\nReply to: ' + $('#email').val().trim();
    const href = 'mailto:sultanaljabriy733405721@gmail.com?subject=' + encodeURIComponent($('#subject').val().trim()) + '&body=' + encodeURIComponent(body);
    $('#email-draft-link').attr('href', href);
    $('#form-result').prop('hidden', false).trigger('focus');
  });
});
