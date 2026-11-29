/* Portfolio interactions: jQuery events, Bootstrap modals, and project details. */
'use strict';

$(function () {
  const storage = {
    get(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (_) { /* Theme switching still works for the current page. */ } }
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

  // Project details are sourced from the supplied coursework files and workflow screenshot.
  const projects = {
  "iris": {
    "key": "iris",
    "category": "ml",
    "category_name": "Machine learning",
    "title": "Iris species classification",
    "description": "A supervised machine learning project that predicts iris flower species from four measurements using a K-nearest neighbors classifier.",
    "tags": [
      "Python",
      "scikit-learn",
      "KNN",
      "Jupyter"
    ],
    "image": "iris-scatter.png",
    "alt": "Scatter matrix of the iris training data from the notebook",
    "cover": "iris",
    "chip": "97% test accuracy",
    "note": "Saved notebook result: 0.97 test accuracy (rounded). The notebook is downloadable; the model runs in Python, not in this website.",
    "metrics": [
      [
        "150",
        "Samples"
      ],
      [
        "4",
        "Features"
      ],
      [
        "97%",
        "Test accuracy"
      ]
    ],
    "detail": "The notebook loads the Iris dataset, explores feature distributions, splits the data into 112 training and 38 testing samples, trains a KNN model with one neighbor, and evaluates predictions with accuracy and a confusion matrix.",
    "features": [
      "Three species: setosa, versicolor and virginica",
      "Four sepal and petal measurements",
      "Training/test split with random_state=0",
      "KNN classification, example prediction and confusion matrix"
    ],
    "preview": "iris-confusion.png",
    "preview_alt": "Actual confusion matrix from the notebook",
    "preview_caption": "Saved evaluation plot from the original notebook.",
    "download": "iris-classification.ipynb",
    "download_label": "Download Jupyter notebook"
  },
  "whatsapp": {
    "key": "whatsapp",
    "category": "ai",
    "category_name": "AI & automation",
    "title": "AI WhatsApp customer assistant",
    "description": "An n8n workflow designed to route customer inquiries by intent and generate contextual WhatsApp responses with an AI agent.",
    "tags": [
      "n8n",
      "WhatsApp",
      "OpenAI",
      "Google Docs"
    ],
    "image": "whatsapp-workflow.png",
    "alt": "Uploaded n8n workflow screenshot showing WhatsApp triggers, intent routing and an AI agent",
    "cover": "whatsapp",
    "chip": "Workflow project",
    "note": "Workflow screenshot provided. Credentials and live execution have not been verified; this portfolio does not send WhatsApp messages.",
    "metrics": [
      [
        "3",
        "Intent routes"
      ],
      [
        "AI",
        "Response agent"
      ],
      [
        "n8n",
        "Workflow"
      ]
    ],
    "detail": "The workflow receives WhatsApp messages, parses message data, classifies intent and routes product inquiries, contact requests, or fallback messages. It builds a system prompt for an AI agent linked to an OpenAI chat model, conversation memory and a Google Docs product catalog, then formats the response for WhatsApp.",
    "features": [
      "WhatsApp message trigger and parsing",
      "Intent classification and three routing branches",
      "AI agent with conversation memory and product catalog tool",
      "Formatted response via WhatsApp template node"
    ],
    "preview": "whatsapp-workflow.png",
    "preview_alt": "Actual n8n workflow screenshot",
    "preview_caption": "Original workflow screenshot. Warning indicators are visible on some nodes.",
    "download": null
  },
  "school": {
    "key": "school",
    "category": "db",
    "category_name": "Databases",
    "title": "Future Smart School database",
    "description": "A relational school database for student records, teachers, subjects, schedules, grades, attendance and payments.",
    "tags": [
      "SQL Server",
      "T-SQL",
      "Relational DB",
      "Joins"
    ],
    "image": "school-schema.svg",
    "alt": "Illustrated inventory of the eight database tables",
    "cover": "school",
    "chip": "8 relational tables",
    "note": "Source: supplied SQL script. Only the schema is shared publicly; personal sample records and phone numbers are omitted.",
    "metrics": [
      [
        "8",
        "Tables"
      ],
      [
        "32",
        "Student rows"
      ],
      [
        "1",
        "Reporting view"
      ]
    ],
    "detail": "The SQL script defines primary and foreign keys and includes queries for class sizes, attendance, grade analysis, semester fees, teacher schedules and net salary. It also defines a School_Summary reporting view.",
    "features": [
      "Eight tables: Classes, Students, Teachers, Subjects, Schedule, Grades, Attendance and Payments",
      "Primary and foreign keys for related records",
      "JOIN, GROUP BY, HAVING, subqueries and CASE",
      "School_Summary view for student counts and collected fees"
    ],
    "preview": "school-schema.svg",
    "preview_alt": "Table inventory of the school database",
    "preview_caption": "Illustrated table inventory based on the supplied schema.",
    "download": "school-schema.sql",
    "download_label": "Download SQL schema (no personal records)"
  },
  "network": {
    "key": "network",
    "category": "network",
    "category_name": "Computer networks",
    "title": "Cisco Packet Tracer network",
    "description": "A computer networking coursework project submitted as a Cisco Packet Tracer simulation file.",
    "tags": [
      "Cisco Packet Tracer",
      "Networking",
      "Simulation"
    ],
    "image": "network-concept.svg",
    "alt": "Conceptual diagram of a network, not the actual topology",
    "cover": "network",
    "chip": "Network simulation",
    "note": "The original .pkt file was supplied, but its topology could not be verified here. The diagram is conceptual, not a screenshot of the project.",
    "metrics": [],
    "detail": "The project is provided in the native Cisco Packet Tracer .pkt format. Packet Tracer is used to build and test network topologies and device configurations in a simulation environment. The actual devices, IP addresses and connectivity require opening the file in Packet Tracer.",
    "features": [
      "Native Packet Tracer project file",
      "Network topology and simulation coursework",
      "Open in Cisco Packet Tracer for configuration inspection and testing"
    ],
    "preview": "network-concept.svg",
    "preview_alt": "Conceptual network diagram",
    "preview_caption": "Conceptual network illustration only; not the actual topology.",
    "download": null
  }
};
  const modalElement = document.getElementById('project-modal');
  const projectModal = new bootstrap.Modal(modalElement);
  let modalTrigger = null;
  $('[data-project]').on('click', function () {
    modalTrigger = this;
    const project = projects[this.dataset.project];
    if (!project) return;
    $('#modal-title').text(project.title);
    $('#modal-category').text(project.category_name);
    $('#modal-description').text(project.description);
    $('#demo-note').text(project.note);
    $('#modal-tech').empty();
    project.tags.forEach(tag => $('#modal-tech').append($('<span>', { text: tag })));
    const $demo = $('#modal-demo').empty();
    const $panel = $('<div>', { class: 'demo-panel project-detail-panel' });
    if (project.metrics.length) {
      const $metrics = $('<div>', { class: 'project-metrics' });
      project.metrics.forEach(([value, label]) => $metrics.append($('<div>').append($('<strong>', { text: value }), $('<span>', { text: label }))));
      $panel.append($metrics);
    }
    $panel.append($('<h3>', { text: 'Project overview' }), $('<p>', { text: project.detail }));
    const $features = $('<ul>', { class: 'project-feature-list' });
    project.features.forEach(feature => $features.append($('<li>', { text: feature })));
    $panel.append($('<h3>', { text: 'Key components' }), $features);
    const $figure = $('<figure>', { class: 'project-evidence' });
    const previewPath = 'assets/projects/' + project.preview;
    $figure.append($('<a>', { href: previewPath, target: '_blank', rel: 'noopener', 'aria-label': 'Open project visual in a new tab' }).append($('<img>', { src: previewPath, alt: project.preview_alt })), $('<figcaption>', { text: project.preview_caption }));
    $panel.append($figure);
    if (project.download) $panel.append($('<a>', { class: 'button button-secondary project-download', href: 'assets/projects/' + project.download, download: project.download, text: project.download_label }));
    $demo.append($panel);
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
