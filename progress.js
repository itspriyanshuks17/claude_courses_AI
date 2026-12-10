(function () {
  'use strict';

  var activeKey = 'learning-profile';
  var container = document.getElementById('learner-profile');
  var current = '';

  container.innerHTML = '<div class="learner"><details><summary></summary>' +
    '<p>Profiles are stored only in this browser. Names are not passwords; anyone using this browser can switch profiles. Clearing browser data removes progress.</p>' +
    '<form><label>Username<input name="username" maxlength="40" autocomplete="off" placeholder="Choose a username"></label>' +
    '<button type="submit">Use profile</button></form>' +
    '<div class="learner-actions"><button type="button" data-action="guest">Use guest progress</button>' +
    '<button type="button" data-action="import">Import guest progress</button></div></details>' +
    '<p class="learner-status" role="status" aria-live="polite"></p></div>';

  var summary = container.querySelector('summary');
  var form = container.querySelector('form');
  var input = container.querySelector('input');
  var status = container.querySelector('.learner-status');
  var guestButton = container.querySelector('[data-action="guest"]');
  var importButton = container.querySelector('[data-action="import"]');

  function report(message) { status.textContent = message; }
  function keyFor(base, profile) {
    return profile ? 'learning:' + encodeURIComponent(profile.toLowerCase()) + ':' + base : base;
  }
  function read(base, profile) {
    try {
      var raw = localStorage.getItem(keyFor(base, profile === undefined ? current : profile));
      if (raw === null) return {};
      var value = JSON.parse(raw);
      if (!value || typeof value !== 'object' || Array.isArray(value) ||
          Object.keys(value).some(function (item) {
            return value[item] !== true && value[item] !== false && value[item] !== 1 && value[item] !== 0;
          })) {
        report('Saved progress has an invalid format. It was not changed.');
        return null;
      }
      if (base === 'afn2-seen') {
        var legacyPages = {
          framework: ['lesson-1', 'lesson-2', 'lesson-3'],
          genai: ['lesson-4', 'lesson-5'],
          delegation: ['lesson-6', 'lesson-7'],
          description: ['lesson-8', 'lesson-9'],
          discernment: ['lesson-10', 'lesson-11'],
          diligence: ['lesson-12', 'lesson-13'],
          practice: ['lesson-14']
        };
        var migrated = false;
        Object.keys(legacyPages).forEach(function (legacyPage) {
          if (value[legacyPage] !== true && value[legacyPage] !== 1) return;
          legacyPages[legacyPage].forEach(function (lessonPage) {
            if (value[lessonPage] === true || value[lessonPage] === 1) return;
            value[lessonPage] = 1;
            migrated = true;
          });
        });
        if (migrated) {
          try {
            localStorage.setItem(keyFor(base, profile === undefined ? current : profile), JSON.stringify(value));
          } catch (error) {
            report('Could not update saved AI Fluency progress. Check browser storage settings or available space.');
          }
        }
      }
      return value;
    } catch (error) {
      report('Could not read saved progress. Check browser storage settings.');
      return null;
    }
  }
  function write(base, value) {
    try {
      localStorage.setItem(keyFor(base, current), JSON.stringify(value));
      window.dispatchEvent(new Event('learning-progress-change'));
      return true;
    } catch (error) {
      report('Could not save progress. Check browser storage settings or available space.');
      return false;
    }
  }
  function render() {
    summary.textContent = 'Learning progress · ' + (current || 'Guest');
    input.value = current;
    guestButton.hidden = !current;
    importButton.hidden = !current;
  }
  function restoreActive() {
    try {
      current = localStorage.getItem(activeKey) || '';
      render();
      return true;
    } catch (error) {
      report('Browser storage is unavailable. Progress and profiles cannot be saved.');
      return false;
    }
  }
  function selectProfile(name) {
    try {
      if (name) localStorage.setItem(activeKey, name);
      else localStorage.removeItem(activeKey);
      current = name;
      render();
      report(name ? 'Using ' + name + ' on this browser.' : 'Using guest progress on this browser.');
      window.dispatchEvent(new Event('learner-change'));
    } catch (error) {
      report('Could not switch profiles. Check browser storage settings or available space.');
    }
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var name = input.value.trim().normalize('NFKC');
    if (!name || name.length > 40 || /[\u0000-\u001f\u007f]/.test(name)) {
      report('Enter a username of 1–40 characters without control characters.');
      return;
    }
    selectProfile(name);
  });
  guestButton.addEventListener('click', function () { selectProfile(''); });
  importButton.addEventListener('click', function () {
    var keys = ['cc101-done', 'afn2-seen', 'c101-done', 'cp101b-seen'];
    var allowed = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
      ['home', 'lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5', 'lesson-6', 'lesson-7', 'lesson-8', 'lesson-9', 'lesson-10', 'lesson-11', 'lesson-12', 'lesson-13', 'lesson-14', 'workflow', 'framework', 'genai', 'delegation', 'description', 'discernment', 'diligence', 'practice'],
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'],
      ['home', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10', 'l11', 'l12', 'l13', 'cheat']
    ];
    var targets = [];
    var imported = false;
    for (var i = 0; i < keys.length; i++) {
      var guest = read(keys[i], '');
      var target = read(keys[i]);
      if (guest === null || target === null) return;
      allowed[i].forEach(function (item) {
        if ((guest[item] === true || guest[item] === 1) && !target[item]) {
          target[item] = guest[item];
          imported = true;
        }
      });
      targets.push(target);
    }
    if (!imported) {
      report('No new guest progress to import.');
      return;
    }
    for (var j = 0; j < keys.length; j++) {
      if (!write(keys[j], targets[j])) {
        report('Import stopped. Some progress may have been imported; check browser storage.');
        return;
      }
    }
    report('Guest progress imported without deleting it.');
    window.dispatchEvent(new Event('learner-change'));
  });
  window.addEventListener('storage', function (event) {
    if (event.key === activeKey || event.key === null) {
      if (!restoreActive()) return;
      window.dispatchEvent(new Event('learner-change'));
    } else if (event.key.indexOf('learning:') === 0 || ['cc101-done', 'afn2-seen', 'c101-done', 'cp101b-seen'].indexOf(event.key) !== -1) {
      window.dispatchEvent(new Event('learning-progress-change'));
    }
  });
  window.LearningProfiles = { read: read, write: write };
  restoreActive();
}());
