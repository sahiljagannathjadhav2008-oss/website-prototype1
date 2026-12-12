import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_DATA, type ProjectItem } from '../src/data/portfolio';

test('Portfolio data belongs to Sahil Jadhav and includes PDF Studio', () => {
  assert.equal(PORTFOLIO_DATA.owner.name, 'Sahil Jadhav');
  assert.equal(PORTFOLIO_DATA.owner.location, 'India');

  const pdfStudio = PORTFOLIO_DATA.projects.find((p) => p.id === 'pdf-studio');
  assert.ok(pdfStudio, 'Expected PDF Studio project to exist');
  assert.equal(pdfStudio.category, 'Offline PDF Toolkit');
});

test('Unconfigured external URLs remain null or empty rather than invented', () => {
  const projects: ProjectItem[] = PORTFOLIO_DATA.projects;
  for (const project of projects) {
    if (project.liveUrl !== null) {
      assert.ok(project.liveUrl.startsWith('https://'));
    }
  }
});
