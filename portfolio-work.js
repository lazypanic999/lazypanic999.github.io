const explorer = document.querySelector('#project-explorer');
const tabList = explorer.querySelector('.case-tabs');
const tabs = [...tabList.querySelectorAll('button')];
const panels = tabs.map(tab => document.getElementById(tab.dataset.case));

function selectProject(activeTab, focus = false) {
  tabs.forEach((tab, index) => {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
  });
  if (focus) activeTab.focus();
}

function showLinkedProject() {
  const tab = tabs.find(item => '#' + item.dataset.case === location.hash);
  if (tab) selectProject(tab);
}

tabList.setAttribute('role', 'tablist');
tabList.setAttribute('aria-label', 'Selected projects');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-selected') === 'true') return;
    selectProject(tab);
    Snd.play(tab.dataset.sound);
  });
});

tabList.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;

  const next = {
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (next === undefined) return;

  event.preventDefault();
  if (next === index) return;
  selectProject(tabs[next], true);
  Snd.play(tabs[next].dataset.sound);
});

selectProject(tabs[0]);
showLinkedProject();
window.addEventListener('hashchange', showLinkedProject);
tabList.hidden = false;
