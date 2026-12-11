'use strict';

function element(tag, value = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = className;
  return node;
}

function appendLink(node, entry, fallback) {
  try {
    const url = new URL(entry.url);
    if (!['https:', 'http:'].includes(url.protocol)) return;
    const link = element('a', entry.linkLabel || fallback);
    link.href = url.href;
    node.append(link);
  } catch {
    // Older entries may have no link.
  }
}

function renderResume({resumeProfile, resumeContact, resumeEntries, resumeSkills}) {
  if (!resumeProfile?.name) return;
  const header = element('header');
  const download = document.querySelector('.resume-download');
  const status = element('p', '', 'status');
  const dot = element('span', '', 'dot');
  dot.setAttribute('aria-hidden', 'true');
  status.append(dot, resumeProfile.status || '');
  const contacts = element('div', '', 'contact');
  for (const contact of resumeContact) {
    const row = element('div', '', 'crow');
    const value = element('span', '', 'cval');
    if (contact.url) appendLink(value, contact, contact.body);
    if (!value.firstChild) value.textContent = contact.body;
    row.append(element('span', contact.title, 'ckey'), value);
    contacts.append(row);
  }
  header.append(element('h1', resumeProfile.name), element('p', resumeProfile.intro, 'lede'));
  if (resumeProfile.status) header.append(status);
  if (contacts.childElementCount) header.append(contacts);
  if (download) header.append(download.cloneNode(true));

  const groups = new Map();
  for (const entry of resumeEntries) {
    const heading = entry.section || 'Other';
    if (!groups.has(heading)) {
      const section = element('section');
      const list = element('div', '', 'entries');
      section.append(element('h2', heading), list);
      groups.set(heading, {section, list});
    }
    const article = element('article', '', 'entry');
    const meta = element('p', entry.meta, 'emeta');
    if (entry.url) {
      if (entry.meta) meta.append(' ');
      appendLink(meta, entry, entry.url);
    }
    article.append(element('h3', entry.title, 'etitle'));
    if (meta.textContent) article.append(meta);
    if (entry.body) article.append(element('p', entry.body, 'ebody'));
    groups.get(heading).list.append(article);
  }

  const skills = element('section');
  const rows = element('div', '', 'skills');
  for (const group of resumeSkills) {
    const row = element('div', '', 'srow');
    const tags = element('div', '', 'stags');
    for (const skill of group.items.split(',').map(value => value.trim()).filter(Boolean)) {
      tags.append(element('span', skill, 'tag'));
    }
    row.append(element('span', group.title, 'slabel'), tags);
    rows.append(row);
  }
  skills.append(element('h2', resumeProfile.skillsHeading || 'Skills'), rows);
  const sections = [...groups.values()].map(group => group.section);
  if (rows.childElementCount) sections.push(skills);
  if (resumeProfile.footer) sections.push(element('footer', resumeProfile.footer));
  document.querySelector('.wrap').replaceChildren(header, ...sections);
  document.title = resumeProfile.title || resumeProfile.name;
  document.querySelector('meta[name="description"]').content = resumeProfile.description || resumeProfile.intro;
}

fetch('/Shaktiman-Choudhury-Portfolio-Website/resume-content.json', {cache: 'no-cache'})
  .then(response => response.ok ? response.json() : null)
  .then(data => { if (data) renderResume(data); })
  .catch(() => { /* Keep the static résumé available if the content feed is offline. */ });
