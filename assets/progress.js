(function () {
  const PREFIX = 'doctorpsy_v1_';

  function keyFor(moduleSlug) {
    return PREFIX + moduleSlug;
  }

  function load(moduleSlug) {
    try {
      const raw = localStorage.getItem(keyFor(moduleSlug));
      return raw ? JSON.parse(raw) : { solved: [], exams: [], notes: '' };
    } catch {
      return { solved: [], exams: [], notes: '' };
    }
  }

  function save(moduleSlug, data) {
    const payload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      solved: Array.isArray(data.solved) ? data.solved : [],
      exams: Array.isArray(data.exams) ? data.exams : [],
      notes: typeof data.notes === 'string' ? data.notes : ''
    };
    localStorage.setItem(keyFor(moduleSlug), JSON.stringify(payload));
    return payload;
  }

  function markSolved(moduleSlug, taskId) {
    const state = load(moduleSlug);
    if (!state.solved.includes(taskId)) {
      state.solved.push(taskId);
      save(moduleSlug, state);
    }
    return state;
  }

  function exportAll() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) {
        dump[k] = JSON.parse(localStorage.getItem(k));
      }
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'doctorpsy-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function importFile(file, onDone) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const dump = JSON.parse(reader.result);
        Object.entries(dump).forEach(([k, val]) => {
          if (k.startsWith(PREFIX)) {
            localStorage.setItem(k, JSON.stringify(val));
          }
        });
        if (onDone) onDone(true);
      } catch {
        if (onDone) onDone(false);
      }
    };
    reader.readAsText(file);
  }

  window.DoctorPsyProgress = { load, save, markSolved, exportAll, importFile };
})();
